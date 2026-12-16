/**
 * Chuyển nhóm Quà tặng sang loại quà (nhóm con) + gói theo giá (`goi`) + dành tặng (`recipients`) – xem giftTypes.ts.
 * Chạy thử (mặc định, không ghi gì):  npm run migrate:loai-qua
 * Ghi thật:                           npm run migrate:loai-qua -- --apply
 * Báo cáo CSV:                        --report <đường dẫn>  (mặc định migrate-gift-types-report.csv ở thư mục hiện tại)
 * Đọc be/.env (DATABASE_URL). Chạy lại nhiều lần vẫn an toàn.
 */
import fs from 'fs'
import path from 'path'
import { closeDb } from '@/lib/db'
import { giftTypesCsv, migrateGiftTypes } from './giftTypes'

const args = process.argv.slice(2)
const apply = args.includes('--apply')
const reportArg = args.indexOf('--report')
const report = path.resolve(reportArg >= 0 && args[reportArg + 1] ? args[reportArg + 1] : 'migrate-gift-types-report.csv')

try {
  if (!apply) console.info('[loai-qua] Chạy thử (--dry): không ghi gì vào CSDL. Thêm --apply để ghi thật.')
  const r = await migrateGiftTypes({ apply, log: (m) => console.info(`[loai-qua] ${m}`) })
  fs.writeFileSync(report, giftTypesCsv(r.rows), 'utf8')
  const bySub = new Map<string, number>()
  for (const row of r.rows) bySub.set(row.newSub || '(không)', (bySub.get(row.newSub || '(không)') ?? 0) + 1)
  console.info(`[loai-qua] Theo nhóm con mới: ${[...bySub].map(([k, n]) => `${k}: ${n}`).join(' · ')}`)
  console.info(`[loai-qua] Có gói: ${r.rows.filter((x) => x.goi).length} · có người nhận: ${r.rows.filter((x) => x.recipients).length}`)
  console.info(`[loai-qua] Báo cáo: ${report}`)
} catch (err) {
  console.error('[loai-qua] Lỗi:', err)
  process.exitCode = 1
} finally {
  await closeDb()
}
