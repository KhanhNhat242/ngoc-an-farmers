import { viRegex } from '@/lib/search'
import { ObjectId, type Filter } from 'mongodb'
import { collections } from '@/lib/db'
import { AppError, notFound } from '@/lib/errors'
import { assertCan, type Actor } from '@/lib/auth/permissions'
import { removeImage, storeImage } from '@/lib/storage'
import { revalidateFe, FE_TAGS } from '@/lib/revalidate'
import type { MediaDoc } from '@/lib/types'
import { requiredText } from '@/schemas/common'
import { parse } from '@/schemas/parse'

export type MediaView = { id: string; url: string; alt: string; width: number; height: number; size: number; createdAt: Date }
export const mediaView = (m: MediaDoc): MediaView => ({
  id: m._id.toHexString(),
  url: m.url,
  alt: m.alt,
  width: m.width,
  height: m.height,
  size: m.size,
  createdAt: m.createdAt,
})

const altSchema = requiredText(200, 'Vui lòng nhập mô tả ảnh (alt) tiếng Việt')

export const toObjectId = (id: string) => {
  if (!ObjectId.isValid(id) || id.length !== 24) throw notFound()
  return new ObjectId(id)
}

export async function listMedia({ q, page = 1, perPage = 48 }: { q?: string; page?: number; perPage?: number } = {}) {
  const { media } = await collections()
  const re = viRegex(q)
  const filter: Filter<MediaDoc> = re ? { alt: re } : {}
  const [docs, total] = await Promise.all([
    media.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * perPage).limit(perPage).toArray(),
    media.countDocuments(filter),
  ])
  return { items: docs.map(mediaView), total, page, pages: Math.max(1, Math.ceil(total / perPage)) }
}

export async function getMediaMap(ids: string[]) {
  const valid = [...new Set(ids)].filter((id) => ObjectId.isValid(id) && id.length === 24)
  if (!valid.length) return new Map<string, MediaView>()
  const { media } = await collections()
  const docs = await media.find({ _id: { $in: valid.map((id) => new ObjectId(id)) } }).toArray()
  return new Map(docs.map((d) => [d._id.toHexString(), mediaView(d)]))
}

export async function uploadMedia(actor: Actor, file: { data: Buffer; name: string }, alt: unknown, sourceKey?: string) {
  assertCan(actor, 'media.write')
  const altText = parse(altSchema, alt)
  const { media } = await collections()
  if (sourceKey) {
    const existing = await media.findOne({ sourceKey })
    if (existing) return mediaView(existing)
  }
  const stored = await storeImage(file.data, file.name)
  const doc: MediaDoc = { _id: new ObjectId(), ...stored, alt: altText, createdAt: new Date(), ...(sourceKey ? { sourceKey } : {}) }
  await media.insertOne(doc)
  return mediaView(doc)
}

export async function updateMediaAlt(actor: Actor, id: string, alt: unknown) {
  assertCan(actor, 'media.library')
  const altText = parse(altSchema, alt)
  const { media } = await collections()
  const r = await media.updateOne({ _id: toObjectId(id) }, { $set: { alt: altText } })
  if (!r.matchedCount) throw notFound('Ảnh')
  await revalidateFe(...FE_TAGS)
}

/** Nơi đang dùng ảnh (để hiện trong thư viện và chặn xóa) */
export async function mediaUsage(id: string) {
  const { products, categories, content } = await collections()
  const [prods, cats, pages] = await Promise.all([
    products.find({ images: id }, { projection: { name: 1 } }).limit(20).toArray(),
    categories.find({ image: id }, { projection: { name: 1, slug: 1 } }).toArray(),
    content.find({}).toArray(),
  ])
  const PAGE_LABEL = { 'home-hero': 'Banner trang chủ', 'about-page': 'Trang Giới thiệu', 'policy-page': 'Trang Chính sách' }
  const PAGE_HREF = { 'home-hero': '/admin/banner', 'about-page': '/admin/gioi-thieu', 'policy-page': '/admin/chinh-sach' }
  return [
    ...prods.map((p) => ({ label: `Sản phẩm: ${p.name}`, href: `/admin/san-pham/${p._id.toHexString()}` })),
    ...cats.map((c) => ({ label: `Nhóm hàng: ${c.name}`, href: `/admin/nhom-hang/${c.slug}` })),
    ...pages.filter((p) => JSON.stringify(p.data).includes(`"${id}"`)).map((p) => ({ label: PAGE_LABEL[p._id], href: PAGE_HREF[p._id] })),
  ]
}

export async function deleteMedia(actor: Actor, id: string) {
  assertCan(actor, 'media.delete')
  const { media } = await collections()
  const doc = await media.findOne({ _id: toObjectId(id) })
  if (!doc) throw notFound('Ảnh')
  const usage = await mediaUsage(id)
  if (usage.length) throw new AppError(`Ảnh đang được dùng ở: ${usage.slice(0, 3).map((u) => u.label).join('; ')}. Gỡ ảnh khỏi các nơi đó trước khi xóa.`, 409)
  await media.deleteOne({ _id: doc._id })
  await removeImage(doc).catch((err) => console.warn(`[media] không xóa được file ${doc.key}: ${(err as Error).message}`))
}

/** Kiểm tra danh sách id ảnh đều tồn tại */
export async function assertMediaExist(ids: string[], field: string) {
  const found = await getMediaMap(ids)
  const missing = ids.filter((id) => !found.has(id))
  if (missing.length) throw new AppError('Có ảnh không còn trong thư viện, vui lòng chọn lại.', 400, { [field]: 'Ảnh không tồn tại' })
}

export const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
