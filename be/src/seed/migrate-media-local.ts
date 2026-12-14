/**
 * Chuyển ảnh từ Cloudinary về lưu trên hosting (REQUIREMENTS mục 13, 14/12/2026 – khách muốn ảnh nằm trên hosting).
 * Sản phẩm/nhóm/nội dung chỉ lưu MÃ ảnh; địa chỉ ảnh nằm trong collection `media` → chỉ cần đổi các bản ghi media.
 *
 *   npm run migrate:anh-ve-hosting -- --out <thư mục>            tải mọi ảnh Cloudinary về <thư mục> (không sửa CSDL)
 *   npm run migrate:anh-ve-hosting -- --out <thư mục> --apply    tải xong thì đổi bản ghi media sang ảnh cục bộ
 *
 * Sau --apply: CMS phải để trống CLOUDINARY_* và đặt MEDIA_DIR trỏ tới thư mục chứa các file này (docs/DEPLOY_CPANEL.md).
 * Chạy lại được: file đã có thì bỏ qua, bản ghi đã là "local" thì không đụng. Ảnh gốc trên Cloudinary không bị xóa.
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { closeDb, collections } from '@/lib/db'

const args = process.argv.slice(2)
const outArg = args[args.indexOf('--out') + 1]
const apply = args.includes('--apply')
const log = (m: string) => console.info(`[anh-ve-hosting] ${m}`)

/** Tên file hợp lệ với route /media/[file]: chữ thường, số, gạch ngang + đuôi ảnh */
const fileNameFor = (url: string, key: string, used: Set<string>) => {
  const ext = (path.extname(new URL(url).pathname).slice(1).toLowerCase() || 'jpg').replace('jpeg', 'jpg')
  const base =
    path
      .basename(key)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'anh'
  let name = `${base}.${['webp', 'jpg', 'png', 'gif', 'avif'].includes(ext) ? ext : 'jpg'}`
  for (let i = 2; used.has(name); i++) name = name.replace(/(-\d+)?\.(\w+)$/, `-${i}.$2`)
  used.add(name)
  return name
}

try {
  if (!outArg || outArg.startsWith('--')) throw new Error('Thiếu --out <thư mục lưu ảnh>')
  const outDir = path.resolve(outArg)
  await fs.mkdir(outDir, { recursive: true })

  const { media } = await collections()
  const docs = await media.find({ storage: 'cloudinary' }).toArray()
  log(`${docs.length} ảnh đang ở Cloudinary → tải về ${outDir}`)

  const used = new Set(await fs.readdir(outDir))
  const plan = docs.map((d) => ({ d, file: fileNameFor(d.url, d.key, used) }))
  let done = 0
  let failed = 0
  // Tải song song 6 ảnh một lúc
  const queue = [...plan]
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      for (let job = queue.shift(); job; job = queue.shift()) {
        const dest = path.join(outDir, job.file)
        try {
          const exists = await fs.stat(dest).then((s) => s.size > 0, () => false)
          if (!exists) {
            const res = await fetch(job.d.url, { signal: AbortSignal.timeout(60_000) })
            if (!res.ok) throw new Error(`HTTP ${res.status}`)
            await fs.writeFile(dest, new Uint8Array(await res.arrayBuffer()))
          }
          done++
        } catch (err) {
          failed++
          log(`Lỗi tải ${job.d.url}: ${(err as Error).message}`)
        }
      }
    }),
  )
  log(`Đã có ${done}/${plan.length} file, lỗi ${failed}`)

  if (!apply) {
    log('Chưa sửa CSDL (thêm --apply để đổi bản ghi media sang ảnh cục bộ).')
  } else if (failed) {
    throw new Error('Còn ảnh tải lỗi – chạy lại trước khi --apply')
  } else {
    const ops = plan.map(({ d, file }) => ({
      updateOne: {
        filter: { _id: d._id, storage: 'cloudinary' as const },
        update: { $set: { url: `/media/${file}`, storage: 'local' as const, key: file } },
      },
    }))
    const r = ops.length ? await media.bulkWrite(ops) : { modifiedCount: 0 }
    log(`Đã đổi ${r.modifiedCount} bản ghi media sang ảnh cục bộ.`)
  }
} catch (err) {
  console.error('[anh-ve-hosting] Lỗi:', err)
  process.exitCode = 1
} finally {
  await closeDb()
}
