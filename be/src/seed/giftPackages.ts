import { ObjectId } from 'mongodb'
import { collections } from '@/lib/db'
import { revalidateFe } from '@/lib/revalidate'
import { GIFT_CATEGORY, GIFT_PACKAGE_TIERS, giftPackageFor } from '@/lib/shared'

/**
 * Chuyển nhóm Quà tặng sang 4 gói theo giá (REQUIREMENTS mục 5 + 14.13, 11/12/2026). Chạy lại nhiều lần vẫn an toàn.
 * 1. Tạo/cập nhật 4 nhóm con gói.
 * 2. Xếp lại gói cho mọi sản phẩm thuộc Quà tặng (nhóm chính hoặc nhóm phụ). Món chưa có giá: bỏ nhóm con cũ (quản trị tự chọn gói).
 * 3. Xóa các nhóm con cũ của Quà tặng.
 */
export async function migrateGiftPackages(log: (m: string) => void = () => {}) {
  const { subcategories, products } = await collections()
  const now = new Date()
  const keep = new Set<string>(GIFT_PACKAGE_TIERS.map((t) => t.slug))

  for (const [i, t] of GIFT_PACKAGE_TIERS.entries()) {
    await subcategories.updateOne(
      { slug: t.slug },
      { $set: { name: t.name, category: GIFT_CATEGORY, order: i + 1, updatedAt: now }, $setOnInsert: { _id: new ObjectId() } },
      { upsert: true },
    )
  }

  const list = await products.find({ $or: [{ category: GIFT_CATEGORY }, { 'alsoIn.category': GIFT_CATEGORY }] }).toArray()
  let changed = 0
  for (const p of list) {
    const pkg = giftPackageFor(p.price)
    const fix = (sub?: string) => pkg ?? (sub && keep.has(sub) ? sub : undefined)
    const sub = p.category === GIFT_CATEGORY ? fix(p.sub) : p.sub
    const alsoIn = (p.alsoIn ?? []).map((m) => {
      if (m.category !== GIFT_CATEGORY) return m
      const s = fix(m.sub)
      return s ? { category: m.category, sub: s } : { category: m.category }
    })
    if (sub === p.sub && JSON.stringify(alsoIn) === JSON.stringify(p.alsoIn ?? [])) continue
    await products.updateOne(
      { _id: p._id },
      sub ? { $set: { sub, alsoIn, updatedAt: now } } : { $set: { alsoIn, updatedAt: now }, $unset: { sub: '' } },
    )
    changed++
  }

  const removed = await subcategories.deleteMany({ category: GIFT_CATEGORY, slug: { $nin: [...keep] } })
  log(`Quà tặng: 4 gói, xếp lại ${changed}/${list.length} sản phẩm, xóa ${removed.deletedCount} nhóm con cũ`)
  await revalidateFe('catalog')
  return { products: list.length, changed, removed: removed.deletedCount }
}
