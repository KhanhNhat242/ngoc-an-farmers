#!/usr/bin/env node
/**
 * Đóng gói web (fe) hoặc CMS (be) để chạy trên hosting cPanel ("Setup Node.js App" / Passenger).
 * Hướng dẫn đầy đủ: docs/DEPLOY_CPANEL.md
 *
 *   node deploy/pack-cpanel.mjs be      (hoặc trong be/: npm run pack:cpanel)
 *   node deploy/pack-cpanel.mjs fe      (hoặc trong fe/: npm run pack:cpanel)
 *
 * Kết quả: deploy/out/<be|fe>.zip – giải nén thẳng vào thư mục ứng dụng trên hosting, KHÔNG cần "Run NPM Install".
 * Các bước:
 *  1. Kiểm tra <app>/.env.production.local có đủ biến dùng lúc build (tên miền thật). Không in giá trị biến.
 *  2. next build với NEXT_OUTPUT=standalone (gói chạy độc lập, chỉ gồm phần node_modules thật sự cần).
 *  3. Chép public/ và .next/static/ vào gói (server.js tự phục vụ). Riêng public/images (ảnh, ~200 MB, ít đổi) tách ra
 *     <app>-images.zip: chỉ tải lên lần đầu hoặc khi thêm/sửa ảnh; các lần cập nhật code chỉ tải <app>.zip.
 *  4. Gỡ mọi file .env* khỏi gói: bí mật đặt trong mục Environment variables của cPanel, không nằm trong file nén.
 *  5. Thêm thư viện xử lý ảnh sharp bản Linux x64 (máy build Windows chỉ có bản Windows).
 *  6. Tạo app.cjs – file khởi động cho Passenger (chạy được cả server.js dạng ESM của be).
 *  7. Nén thành deploy/out/<app>.zip (PACK_SKIP_ARCHIVE=1: không nén, dùng thẳng <app>/.next/standalone – deploy tự động).
 */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const app = process.argv[2]

/** Biến được "đóng băng" vào bản build (next.config, NEXT_PUBLIC_*) → phải đúng tên miền thật ngay lúc build */
const BUILD_VARS = {
  be: ['FE_URL', 'CMS_PUBLIC_URL'],
  fe: ['CMS_URL', 'NEXT_PUBLIC_SITE_URL'],
}

/** tar có sẵn của Windows 10+ (bsdtar: giải nén .tgz, tạo .zip). Không dùng tar của Git Bash (hiểu "C:" là máy từ xa). */
const TAR = process.platform === 'win32' ? path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe') : 'tar'

const fail = (msg) => {
  console.error(`\n✖ ${msg}\n`)
  process.exit(1)
}
const step = (msg) => console.log(`\n▶ ${msg}`)

if (!BUILD_VARS[app]) fail('Cách dùng: node deploy/pack-cpanel.mjs <be|fe>')
const dir = path.join(ROOT, app)

/* 1. Biến build */
const envFile = path.join(dir, '.env.production.local')
if (!fs.existsSync(envFile)) {
  fail(
    `Chưa có ${app}/.env.production.local. Tạo file này với các dòng:\n` +
      BUILD_VARS[app].map((k) => `  ${k}=https://…`).join('\n') +
      '\n(xem docs/DEPLOY_CPANEL.md, mục 2)',
  )
}
const env = Object.fromEntries(
  fs
    .readFileSync(envFile, 'utf8')
    .split(/\r?\n/)
    .map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/))
    .filter(Boolean)
    .map((m) => [m[1], m[2].replace(/^["']|["']$/g, '')]),
)
for (const k of BUILD_VARS[app]) {
  const v = env[k]
  if (!v) fail(`${app}/.env.production.local thiếu ${k}`)
  // PACK_ALLOW_LOCAL=1: chỉ để thử gói trên máy (CMS chạy localhost), không dùng khi tải lên hosting
  if (process.env.PACK_ALLOW_LOCAL === '1') continue
  if (!/^https:\/\//.test(v) || /localhost|127\.0\.0\.1/.test(v)) fail(`${k} phải là tên miền thật bắt đầu bằng https:// (không dùng localhost)`)
}

/* 2. Build */
step(`Build ${app} (standalone)…`)
fs.rmSync(path.join(dir, '.next', 'standalone'), { recursive: true, force: true })
const nextBin = path.join(dir, 'node_modules', 'next', 'dist', 'bin', 'next')
if (!fs.existsSync(nextBin)) fail(`Chưa cài thư viện: chạy "npm install" trong ${app}/ trước`)
const build = spawnSync(process.execPath, [nextBin, 'build'], {
  cwd: dir,
  stdio: 'inherit',
  env: { ...process.env, NEXT_OUTPUT: 'standalone', NODE_ENV: 'production' },
})
if (build.status !== 0) fail('Build lỗi – xem log phía trên')

/* Tìm server.js (thường ở gốc .next/standalone; nằm sâu hơn nếu Next lấy thư mục cha làm gốc) */
const standalone = path.join(dir, '.next', 'standalone')
const findServer = (d, depth = 0) => {
  if (fs.existsSync(path.join(d, 'server.js'))) return d
  if (depth > 2) return null
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.isDirectory() && e.name !== 'node_modules' && !e.name.startsWith('.')) {
      const hit = findServer(path.join(d, e.name), depth + 1)
      if (hit) return hit
    }
  }
  return null
}
const appRoot = findServer(standalone)
if (!appRoot) fail('Không thấy .next/standalone/server.js – kiểm tra next.config có bật output standalone khi NEXT_OUTPUT=standalone')

/* 3. File tĩnh */
step('Chép public/ và .next/static/…')
const IMAGES = path.join(dir, 'public', 'images')
const hasImages = fs.existsSync(IMAGES)
if (fs.existsSync(path.join(dir, 'public'))) {
  fs.cpSync(path.join(dir, 'public'), path.join(appRoot, 'public'), { recursive: true, filter: (src) => !hasImages || !src.startsWith(IMAGES) })
}
fs.cpSync(path.join(dir, '.next', 'static'), path.join(appRoot, '.next', 'static'), { recursive: true })

/* 4. Gỡ .env* (bí mật máy dev không được nằm trong gói) */
for (const d of new Set([standalone, appRoot])) {
  for (const f of fs.readdirSync(d)) if (/^\.env/.test(f)) fs.rmSync(path.join(d, f), { force: true })
}

/* 5. sharp bản Linux x64 (glibc – hosting cPanel/CloudLinux) */
const sharpDir = path.join(standalone, 'node_modules', 'sharp')
if (fs.existsSync(sharpDir)) {
  step('Thêm sharp bản Linux…')
  const sharpPkg = JSON.parse(fs.readFileSync(path.join(sharpDir, 'package.json'), 'utf8'))
  const opt = sharpPkg.optionalDependencies ?? {}
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-sharp-'))
  for (const name of ['@img/sharp-linux-x64', '@img/sharp-libvips-linux-x64']) {
    const ver = opt[name]
    if (!ver) fail(`Không thấy phiên bản ${name} trong sharp/package.json`)
    const packed = spawnSync('npm', ['pack', `${name}@${ver}`, '--pack-destination', tmp, '--silent'], {
      cwd: tmp,
      encoding: 'utf8',
      shell: process.platform === 'win32',
    })
    if (packed.status !== 0) fail(`Tải ${name}@${ver} lỗi (cần mạng):\n${packed.stderr}`)
    const tgz = path.join(tmp, packed.stdout.trim().split(/\r?\n/).pop())
    const dest = path.join(standalone, 'node_modules', ...name.split('/'))
    fs.rmSync(dest, { recursive: true, force: true })
    fs.mkdirSync(dest, { recursive: true })
    const x = spawnSync(TAR, ['-xzf', tgz, '-C', dest, '--strip-components=1'], { stdio: 'inherit' })
    if (x.status !== 0) fail(`Giải nén ${name} lỗi`)
  }
  fs.rmSync(tmp, { recursive: true, force: true })
}

/* 6. File khởi động cho Passenger */
const rel = path.relative(standalone, appRoot).split(path.sep).join('/')
fs.writeFileSync(
  path.join(standalone, 'app.cjs'),
  `// File khởi động cho cPanel "Setup Node.js App" (Application startup file: app.cjs). Tạo bởi deploy/pack-cpanel.mjs.
// server.js của Next có thể là ESM (CMS) → nạp bằng import() để chạy được trên mọi bản Node ≥ 20.9.
const path = require('node:path')
const { pathToFileURL } = require('node:url')
import(pathToFileURL(path.join(__dirname, ${JSON.stringify(rel || '.')}, 'server.js')).href).catch((err) => {
  console.error(err)
  process.exit(1)
})
`,
)

/*
 * Liên kết tượng trưng: Turbopack tạo .next/node_modules/<gói>-<hash> trỏ tới node_modules/<gói> (serverExternalPackages)
 * bằng đường dẫn tuyệt đối của máy build → lên hosting sẽ hỏng. Thay mỗi liên kết bằng bản sao thật của thư mục đích.
 */
const links = []
const walk = (d) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name)
    if (e.isSymbolicLink()) links.push(p)
    else if (e.isDirectory()) walk(p)
  }
}
walk(standalone)
if (links.length) step(`Thay ${links.length} liên kết tượng trưng bằng bản sao…`)
for (const p of links) {
  const target = fs.realpathSync(p)
  const isDir = fs.statSync(target).isDirectory()
  // Gỡ riêng liên kết (không đụng thư mục đích): Windows dùng rmdir cho liên kết thư mục/junction
  try {
    fs.unlinkSync(p)
  } catch {
    fs.rmdirSync(p)
  }
  fs.cpSync(target, p, { recursive: isDir, dereference: true })
}

/* 7. Nén (bỏ qua khi PACK_SKIP_ARCHIVE=1: GitHub Actions gửi thẳng thư mục bằng rsync – .github/workflows/deploy-cpanel.yml) */
if (process.env.PACK_SKIP_ARCHIVE === '1') {
  console.log(`\n✔ Xong (không nén): ${path.relative(ROOT, standalone)}`)
  process.exit(0)
}
step('Nén…')
const outDir = path.join(ROOT, 'deploy', 'out')
fs.mkdirSync(outDir, { recursive: true })
let out = path.join(outDir, `${app}.zip`)
fs.rmSync(out, { force: true })
let z
if (process.platform === 'win32') {
  // tar của Windows 10+ tạo được file .zip (-a: chọn định dạng theo đuôi file)
  z = spawnSync(TAR, ['-a', '-c', '-f', out, '-C', standalone, '.'], { stdio: 'inherit' })
} else {
  z = spawnSync('zip', ['-qr', out, '.'], { cwd: standalone, stdio: 'inherit' })
  if (z.status !== 0) {
    out = path.join(outDir, `${app}.tar.gz`)
    z = spawnSync(TAR, ['-czf', out, '-C', standalone, '.'], { stdio: 'inherit' })
  }
}
if (z.status !== 0) fail('Nén lỗi')
const size = (f) => `${(fs.statSync(f).size / 1024 / 1024).toFixed(1)} MB`
console.log(`\n✔ Xong: ${path.relative(ROOT, out)} (${size(out)})`)

/* Gói ảnh riêng (giải nén ở cùng thư mục ứng dụng → vào đúng public/images/) */
if (hasImages) {
  const imgOut = path.join(outDir, `${app}-images${process.platform === 'win32' ? '.zip' : '.tar.gz'}`)
  fs.rmSync(imgOut, { force: true })
  const zi = spawnSync(TAR, [process.platform === 'win32' ? '-a' : '-z', '-c', '-f', imgOut, '-C', dir, 'public/images'], { stdio: 'inherit' })
  if (zi.status !== 0) fail('Nén ảnh lỗi')
  console.log(`✔ Ảnh: ${path.relative(ROOT, imgOut)} (${size(imgOut)}) – chỉ cần tải lên lần đầu hoặc khi ảnh trong public/images thay đổi`)
}
console.log(`  Tải lên thư mục ứng dụng ${app === 'be' ? 'CMS' : 'web'} trên cPanel, giải nén, rồi bấm Restart (docs/DEPLOY_CPANEL.md).`)
