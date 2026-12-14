/**
 * Chép dữ liệu sang database MỚI của khách (REQUIREMENTS mục 13, 14/12/2026 – Atlas riêng của khách).
 * Nguồn = DATABASE_URL (be/.env), đích = TARGET_DATABASE_URL (thêm tạm vào be/.env, xóa sau khi chép).
 *
 *   npm run copy:db              xem sẽ chép gì (không ghi)
 *   npm run copy:db -- --apply   chép thật
 *
 * Chép: sản phẩm, nhóm, nhóm con, dịp, nội dung (banner/Giới thiệu/Chính sách), thư viện ảnh (ảnh vẫn ở Cloudinary).
 * Không chép: đơn hàng (đơn thử), bộ đếm mã đơn, tài khoản, phiên đăng nhập, mã quên mật khẩu
 * → khách tạo tài khoản quản trị đầu tiên ở /admin/khoi-tao.
 * Chỉ chép vào database đích còn trống (không ghi đè dữ liệu của khách).
 */
import { MongoClient } from 'mongodb'
import { closeDb, getDb } from '@/lib/db'

const COPY = ['categories', 'subcategories', 'occasions', 'products', 'content', 'media'] as const
const SKIP = ['orders', 'counters', 'users', 'sessions', 'passwordResets']

const apply = process.argv.includes('--apply')
const log = (m: string) => console.info(`[copy-db] ${m}`)

const sourceUri = process.env.DATABASE_URL
const targetUri = process.env.TARGET_DATABASE_URL
if (!sourceUri) throw new Error('Thiếu DATABASE_URL (database nguồn) trong be/.env')
if (!targetUri) throw new Error('Thiếu TARGET_DATABASE_URL (database mới của khách) – thêm tạm vào be/.env')

/** Tên database trong chuỗi kết nối (…mongodb.net/<tên>?…) */
const dbNameOf = (uri: string) => uri.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/)?.[1]
const hostOf = (uri: string) => uri.match(/^mongodb(?:\+srv)?:\/\/(?:[^@/]*@)?([^/?]+)/)?.[1] ?? '?'
if (!dbNameOf(targetUri)) throw new Error('TARGET_DATABASE_URL thiếu tên database sau ".mongodb.net/" (vd. …mongodb.net/ngoc-an?retryWrites=true)')

const source = await MongoClient.connect(sourceUri, { serverSelectionTimeoutMS: 15_000 })
try {
  const src = source.db(process.env.MONGODB_DB || dbNameOf(sourceUri) || 'ngoc-an')
  // Đích dùng getDb() của CMS → tạo đủ index như khi CMS chạy
  process.env.DATABASE_URL = targetUri
  const dst = await getDb()
  if (hostOf(sourceUri) === hostOf(targetUri) && src.databaseName === dst.databaseName) {
    throw new Error('Database đích trùng database nguồn')
  }
  log(`Nguồn: ${hostOf(sourceUri)}/${src.databaseName}`)
  log(`Đích:  ${hostOf(targetUri)}/${dst.databaseName}`)

  const counts: Record<string, number> = {}
  for (const name of COPY) counts[name] = await src.collection(name).countDocuments()
  log(`Sẽ chép: ${COPY.map((n) => `${n} ${counts[n]}`).join(', ')}`)
  log(`Không chép: ${SKIP.join(', ')}`)

  const busy: string[] = []
  for (const name of [...COPY, 'users']) if ((await dst.collection(name).countDocuments({}, { limit: 1 })) > 0) busy.push(name)
  if (busy.length) throw new Error(`Database đích đã có dữ liệu (${busy.join(', ')}) – chỉ chép vào database trống`)

  if (!apply) {
    log('Chưa ghi gì. Chép thật: npm run copy:db -- --apply')
  } else {
    for (const name of COPY) {
      const docs = await src.collection(name).find().toArray()
      if (docs.length) await dst.collection(name).insertMany(docs, { ordered: false })
      const n = await dst.collection(name).countDocuments()
      if (n !== counts[name]) throw new Error(`${name}: chép được ${n}/${counts[name]}`)
      log(`✔ ${name}: ${n}`)
    }
    log('Xong. Tiếp theo: đặt DATABASE_URL của CMS (hosting ~/.ngocan/cms.env) = chuỗi database mới, restart CMS, mở /admin/khoi-tao tạo tài khoản quản trị.')
    log('Nhớ xóa dòng TARGET_DATABASE_URL khỏi be/.env.')
  }
} finally {
  await source.close()
  await closeDb()
}
