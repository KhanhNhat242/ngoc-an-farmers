/**
 * Bỏ Cây xanh / Cây phong thủy khỏi nhóm Quà tặng (REQUIREMENTS mục 13, 12/12/2026). Chạy lại vẫn an toàn.
 * Chạy: npx tsx --env-file-if-exists=.env src/seed/remove-gift-plants.ts   (đọc be/.env)
 */
import { closeDb, collections } from '@/lib/db'
import { revalidateFe } from '@/lib/revalidate'

const OLD_SUBS = ['qua-cay-xanh', 'qua-cay-phong-thuy']

try {
  const { subcategories, products } = await collections()
  const stuck = await products.countDocuments({ category: 'qua-tang', sub: { $in: OLD_SUBS } })
  if (stuck) throw new Error(`${stuck} sản phẩm có nhóm chính Quà tặng đang dùng nhóm con cây – sửa tay trước`)
  const pulled = await products.updateMany(
    { alsoIn: { $elemMatch: { category: 'qua-tang', sub: { $in: OLD_SUBS } } } },
    { $pull: { alsoIn: { category: 'qua-tang', sub: { $in: OLD_SUBS } } } as never, $set: { updatedAt: new Date() } },
  )
  const removed = await subcategories.deleteMany({ category: 'qua-tang', slug: { $in: OLD_SUBS } })
  console.info(`[bo-cay-qua-tang] gỡ Quà tặng khỏi ${pulled.modifiedCount} sản phẩm, xóa ${removed.deletedCount} nhóm con`)
  await revalidateFe('catalog')
} catch (err) {
  console.error('[bo-cay-qua-tang] Lỗi:', err)
  process.exitCode = 1
} finally {
  await closeDb()
}
