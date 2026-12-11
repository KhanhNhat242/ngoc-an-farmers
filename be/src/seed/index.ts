/**
 * Nhập liệu ban đầu (REQUIREMENTS F14e) từ seed/data.json (xuất bằng fe/scripts/export-seed.ts).
 * Chạy: npm run seed   (đọc be/.env; ảnh lấy từ ../fe/public, tải lên Cloudinary nếu đã cấu hình)
 * Upsert theo slug → chạy lại không tạo bản trùng; ảnh đã tải (theo đường dẫn gốc) không tải lại.
 */
import path from 'path'
import { fileURLToPath } from 'url'
import { closeDb } from '@/lib/db'
import { runSeed } from './seed'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

try {
  const r = await runSeed({
    dataFile: path.join(root, 'seed/data.json'),
    publicDir: path.resolve(root, '../fe/public'),
    log: (m) => console.info(`[seed] ${m}`),
  })
  console.info(`[seed] Xong: ${r.products} sản phẩm, ${r.media} ảnh.`)
  if (r.products !== 81) console.warn(`[seed] TODO(xac-nhan): hợp đồng ghi 81 sản phẩm, dữ liệu có ${r.products}.`)
} catch (err) {
  console.error('[seed] Lỗi:', err)
  process.exitCode = 1
} finally {
  await closeDb()
}
