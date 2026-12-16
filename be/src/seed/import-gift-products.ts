/**
 * Nhập sản phẩm Quà tặng từ seed/gift-products.json (ảnh + giá khách gom từ các shop khác, 12/12/2026 – REQUIREMENTS mục 13).
 * Chạy: npm run import:qua-tang   (đọc be/.env; ảnh lấy từ ../fe/public, tải lên Cloudinary nếu đã cấu hình)
 * Upsert theo slug → chạy lại không tạo bản trùng; ảnh đã tải (theo đường dẫn gốc) không tải lại.
 * Loại quà (nhóm con) + người nhận theo gợi ý lib/giftClassify.ts; gói quà (`goi`) tự tính theo giá trong services/products.ts.
 * TODO(xac-nhan): ảnh của shop khác, chưa có giấy phép; giá là giá shop nguồn – thay bằng ảnh, giá thật của Ngọc An.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { closeDb } from '@/lib/db'
import { revalidateFe } from '@/lib/revalidate'
import type { Actor } from '@/lib/auth/permissions'
import { uploadMedia } from '@/services/media'
import { upsertProductBySlug } from '@/services/products'
import { classifyGiftType, suggestRecipients } from '@/lib/giftClassify'

type GiftItem = {
  slug: string
  name: string
  unit: string
  price: number
  occasions: string[]
  short: string
  description: string
  origin: 'viet' | 'nhap-khau'
  image: { src: string; alt: string }
}

const ACTOR: Actor = { id: 'seed', name: 'Nhập liệu ban đầu', email: '', role: 'admin', access: [] }
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const publicDir = path.resolve(root, '../fe/public')

try {
  const items = JSON.parse(fs.readFileSync(path.join(root, 'seed/gift-products.json'), 'utf8')) as GiftItem[]
  let done = 0
  for (const it of items) {
    const buf = fs.readFileSync(path.join(publicDir, it.image.src))
    const m = await uploadMedia(ACTOR, { data: buf, name: path.basename(it.image.src) }, it.image.alt, `fe:${it.image.src}`)
    await upsertProductBySlug({
      slug: it.slug,
      name: it.name,
      category: 'qua-tang',
      sub: classifyGiftType(it).sub,
      recipients: suggestRecipients(it),
      occasions: it.occasions,
      price: it.price,
      unit: it.unit,
      images: [m.id],
      origin: it.origin,
      short: it.short,
      description: it.description,
      active: true,
      // Ảnh tham khảo shop khác → đánh dấu "cần ảnh thật" để quản trị thay dần
      needsRealPhoto: true,
    })
    done++
    if (done % 20 === 0) console.info(`[qua-tang] ${done}/${items.length}`)
  }
  await revalidateFe('catalog')
  console.info(`[qua-tang] Xong: ${done} sản phẩm Quà tặng.`)
} catch (err) {
  console.error('[qua-tang] Lỗi:', err)
  process.exitCode = 1
} finally {
  await closeDb()
}
