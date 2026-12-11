/**
 * Chuyển dữ liệu đang có trong CSDL sang 4 gói Quà tặng (REQUIREMENTS mục 5 + 14.13).
 * Chạy: npm run migrate:goi-qua   (đọc be/.env)
 */
import { closeDb } from '@/lib/db'
import { migrateGiftPackages } from './giftPackages'

try {
  await migrateGiftPackages((m) => console.info(`[goi-qua] ${m}`))
} catch (err) {
  console.error('[goi-qua] Lỗi:', err)
  process.exitCode = 1
} finally {
  await closeDb()
}
