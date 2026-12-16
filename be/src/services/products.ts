import { ObjectId, type Filter } from 'mongodb'
import { collections } from '@/lib/db'
import { AppError, isDuplicateKey, notFound } from '@/lib/errors'
import { assertCan, type Actor } from '@/lib/auth/permissions'
import { revalidateFe } from '@/lib/revalidate'
import { giftPackageFor, isGiftProduct, slugify, type GiftPackageSlug } from '@/lib/shared'
import type { ProductDoc } from '@/lib/types'
import { productSchema } from '@/schemas/catalog'
import { parse } from '@/schemas/parse'
import { assertMediaExist, toObjectId } from './media'
import { viRegex } from '@/lib/search'
import { uniqueSlug } from './taxonomy'

export type ProductFilters = {
  q?: string
  category?: string
  /** Nhóm con (nhóm chính hoặc nhóm phụ alsoIn); gồm cả các nhóm con nằm dưới nhóm con này */
  sub?: string
  occasion?: string
  status?: 'active' | 'hidden'
  needsPhoto?: boolean
  page?: number
  perPage?: number
}

export async function listProducts(f: ProductFilters = {}) {
  const { products, subcategories } = await collections()
  const filter: Filter<ProductDoc> = {}
  const re = viRegex(f.q)
  if (re) {
    filter.$or = [{ name: re }, { slug: re }, { short: re }]
  }
  const and: Filter<ProductDoc>[] = []
  if (f.category) and.push({ $or: [{ category: f.category }, { 'alsoIn.category': f.category }] })
  if (f.sub) {
    const children = await subcategories.find({ parent: f.sub }, { projection: { slug: 1 } }).toArray()
    const subs = [f.sub, ...children.map((c) => c.slug)]
    and.push({ $or: [{ sub: { $in: subs } }, { 'alsoIn.sub': { $in: subs } }] })
  }
  if (and.length) filter.$and = and
  if (f.occasion) filter.occasions = f.occasion
  if (f.status === 'active') filter.active = true
  if (f.status === 'hidden') filter.active = false
  if (f.needsPhoto) filter.needsRealPhoto = true
  const page = Math.max(1, f.page ?? 1)
  const perPage = f.perPage ?? 30
  const [items, total] = await Promise.all([
    products.find(filter).sort({ sortOrder: 1, name: 1 }).skip((page - 1) * perPage).limit(perPage).toArray(),
    products.countDocuments(filter),
  ])
  return { items, total, page, pages: Math.max(1, Math.ceil(total / perPage)) }
}

export async function getProduct(id: string) {
  const { products } = await collections()
  const doc = await products.findOne({ _id: toObjectId(id) })
  if (!doc) throw notFound('Sản phẩm')
  return doc
}

/** Quy tắc nghiệp vụ của sản phẩm (AGENTS §3) – dùng chung cho tạo, sửa, seed */
async function validate(data: ReturnType<typeof parseProduct>) {
  const { categories, subcategories, occasions } = await collections()
  const [cats, subs, occs] = await Promise.all([
    categories.find({}, { projection: { slug: 1 } }).toArray(),
    subcategories.find({}, { projection: { slug: 1, category: 1 } }).toArray(),
    occasions.find({}, { projection: { slug: 1 } }).toArray(),
  ])
  const catSet = new Set(cats.map((c) => c.slug))
  const subCat = new Map(subs.map((s) => [s.slug, s.category]))
  const occSet = new Set(occs.map((o) => o.slug))
  const errors: Record<string, string> = {}

  if (!catSet.has(data.category)) errors.category = 'Nhóm không tồn tại'
  if (data.sub && subCat.get(data.sub) !== data.category) errors.sub = 'Nhóm con không thuộc nhóm đã chọn'
  data.alsoIn.forEach((m, i) => {
    if (!catSet.has(m.category)) errors[`alsoIn.${i}.category`] = 'Nhóm không tồn tại'
    else if (m.category === data.category && !m.sub) errors[`alsoIn.${i}.category`] = 'Trùng nhóm chính'
    if (m.sub && subCat.get(m.sub) !== m.category) errors[`alsoIn.${i}.sub`] = 'Nhóm con không thuộc nhóm này'
  })
  if (data.occasions.some((o) => !occSet.has(o))) errors.occasions = 'Có dịp không tồn tại'

  // Chứng nhận: chỉ nhóm thực dưỡng; trái cây chỉ được nhãn "Đặc sản vùng miền"
  if (data.certs.length) {
    if (data.category === 'trai-cay-tuoi') {
      if (data.certs.some((c) => c !== 'dac-san-vung-mien'))
        errors.certs = 'Nhóm Trái cây tươi chỉ được gắn nhãn "Đặc sản vùng miền"'
    } else if (data.category !== 'thuc-duong') {
      errors.certs = 'Chỉ nhóm Sản phẩm thực dưỡng được gắn chứng nhận'
    } else if (data.certs.includes('dac-san-vung-mien')) {
      errors.certs = 'Nhãn "Đặc sản vùng miền" chỉ dành cho nhóm Trái cây tươi'
    }
  }
  if (Object.keys(errors).length) throw new AppError('Vui lòng kiểm tra lại các ô được đánh dấu.', 400, errors)
  await assertMediaExist(data.images, 'images')
}

/**
 * Nhóm Quà tặng (REQUIREMENTS mục 5 + 14.13): gói (`goi`) tự tính theo giá khi sản phẩm thuộc Quà tặng
 * (nhóm chính hoặc alsoIn), chưa có giá thì bỏ gói; người nhận (`recipients`) chỉ giữ cho sản phẩm Quà tặng.
 * Không đụng tới nhóm con (loại quà do quản trị chọn).
 */
export function applyGiftPackage<T extends { category: string; price: number | null; alsoIn: { category: string }[]; recipients?: string[] }>(
  data: T,
): T & { goi?: GiftPackageSlug } {
  const gift = isGiftProduct(data)
  return { ...data, goi: gift ? giftPackageFor(data.price) : undefined, recipients: gift ? data.recipients : [] }
}

const parseProduct = (input: unknown) => applyGiftPackage(parse(productSchema, input))

const toDoc = (data: ReturnType<typeof parseProduct>) => {
  const { slug: _slug, ...rest } = data
  return {
    ...rest,
    certs: [...new Set(rest.certs)],
    occasions: [...new Set(rest.occasions)],
    recipients: rest.recipients.length ? rest.recipients : undefined,
    alsoIn: rest.alsoIn.map((m) => (m.sub ? { category: m.category, sub: m.sub } : { category: m.category })),
  }
}

/** Trường tùy chọn để trống → $unset (không lưu null/undefined) */
const OPTIONAL = ['sub', 'imageFocus', 'imageZoom', 'origin', 'originNote', 'goi', 'recipients'] as const
const splitUnset = (doc: Record<string, unknown>) => {
  const set: Record<string, unknown> = {}
  const unset: Record<string, ''> = {}
  for (const [k, v] of Object.entries(doc)) {
    if (v === undefined && (OPTIONAL as readonly string[]).includes(k)) unset[k] = ''
    else if (v !== undefined) set[k] = v
  }
  return { set, unset }
}

export async function createProduct(actor: Actor, input: unknown) {
  assertCan(actor, 'product.write')
  const data = parseProduct(input)
  await validate(data)
  const { products } = await collections()
  const slug = data.slug ?? (await uniqueSlug('products', slugify(data.name)))
  const now = new Date()
  const { set } = splitUnset(toDoc(data))
  const doc = { _id: new ObjectId(), slug, ...set, createdAt: now, updatedAt: now } as ProductDoc
  try {
    await products.insertOne(doc)
  } catch (err) {
    if (isDuplicateKey(err)) throw new AppError('Slug đã được dùng cho sản phẩm khác.', 409, { slug: 'Slug đã được dùng' })
    throw err
  }
  await revalidateFe('catalog')
  return doc._id.toHexString()
}

export async function updateProduct(actor: Actor, id: string, input: unknown) {
  assertCan(actor, 'product.write')
  const data = parseProduct(input)
  await validate(data)
  const { products } = await collections()
  const { set, unset } = splitUnset(toDoc(data))
  if (data.slug) set.slug = data.slug
  try {
    const r = await products.updateOne(
      { _id: toObjectId(id) },
      { $set: { ...set, updatedAt: new Date() }, ...(Object.keys(unset).length ? { $unset: unset } : {}) },
    )
    if (!r.matchedCount) throw notFound('Sản phẩm')
  } catch (err) {
    if (isDuplicateKey(err)) throw new AppError('Slug đã được dùng cho sản phẩm khác.', 409, { slug: 'Slug đã được dùng' })
    throw err
  }
  await revalidateFe('catalog')
}

export async function setProductActive(actor: Actor, id: string, active: boolean) {
  assertCan(actor, 'product.write')
  const { products } = await collections()
  const r = await products.updateOne({ _id: toObjectId(id) }, { $set: { active, updatedAt: new Date() } })
  if (!r.matchedCount) throw notFound('Sản phẩm')
  await revalidateFe('catalog')
}

export async function deleteProduct(actor: Actor, id: string) {
  assertCan(actor, 'product.delete')
  const { products } = await collections()
  const r = await products.deleteOne({ _id: toObjectId(id) })
  if (!r.deletedCount) throw notFound('Sản phẩm')
  await revalidateFe('catalog')
}

/** Seed: upsert theo slug, bỏ qua kiểm tra quyền (chạy từ dòng lệnh) nhưng vẫn qua đủ validate */
export async function upsertProductBySlug(input: unknown) {
  const data = parseProduct(input)
  if (!data.slug) throw new Error('Seed: sản phẩm thiếu slug')
  await validate(data)
  const { products } = await collections()
  const now = new Date()
  const { set, unset } = splitUnset(toDoc(data))
  await products.updateOne(
    { slug: data.slug },
    { $set: { ...set, updatedAt: now }, $setOnInsert: { createdAt: now }, ...(Object.keys(unset).length ? { $unset: unset } : {}) },
    { upsert: true },
  )
}

export async function productStats() {
  const { products } = await collections()
  // 1 lượt hỏi DB thay vì 3
  const [r] = await products
    .aggregate<{ total: number; hidden: number; needsPhoto: number }>([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          hidden: { $sum: { $cond: [{ $eq: ['$active', false] }, 1, 0] } },
          needsPhoto: { $sum: { $cond: [{ $eq: ['$needsRealPhoto', true] }, 1, 0] } },
        },
      },
    ])
    .toArray()
  return { total: r?.total ?? 0, hidden: r?.hidden ?? 0, needsPhoto: r?.needsPhoto ?? 0 }
}
