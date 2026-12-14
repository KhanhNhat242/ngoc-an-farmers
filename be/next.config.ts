import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * Multi-Zones: admin mở được ở `<tên miền web>/admin` – fe (fe/next.config.ts) chuyển tiếp /admin, /api/admin,
 * /cms-static, /media sang CMS. Mọi file riêng của CMS nằm dưới /cms-static để không đụng file của web:
 * JS/CSS (`assetPrefix`), ảnh tối ưu (`images.path`) và ảnh tĩnh (public/cms-static/). Địa chỉ riêng của CMS vẫn chạy bình thường.
 */
const ASSET_PREFIX = '/cms-static'

/** Host được gọi Server Action: tên miền của web (admin chạy qua web) và của chính CMS */
const hostOf = (u?: string) => {
  try {
    return u ? new URL(u).host : undefined
  } catch {
    return undefined
  }
}
const allowedOrigins = [...new Set([hostOf(process.env.FE_URL), hostOf(process.env.CMS_PUBLIC_URL)].filter((h): h is string => !!h))]

/** Build ngay trên hosting chia sẻ (gói giới hạn ~100 tiến trình + luồng): deploy/server-deploy.sh đặt NEXT_LOW_RESOURCES=1
 *  → 1 worker dựng trang tĩnh, plugin Turbopack (Tailwind) chạy bằng luồng thay vì mở thêm tiến trình Node. */
const lowResources = process.env.NEXT_LOW_RESOURCES === '1'

const nextConfig: NextConfig = {
  // Hosting cPanel (Passenger): gói chạy độc lập, không cần node_modules trên hosting – deploy/pack-cpanel.mjs đặt NEXT_OUTPUT=standalone. Vercel không đổi.
  ...(process.env.NEXT_OUTPUT === 'standalone' ? { output: 'standalone' as const } : {}),
  assetPrefix: ASSET_PREFIX,
  experimental: {
    ...(lowResources ? { cpus: 1, turbopackPluginRuntimeStrategy: 'workerThreads' as const } : {}),
    serverActions: { allowedOrigins },
  },
  // Ảnh lưu cục bộ (chưa cấu hình Cloudinary) phục vụ qua /media/…; Cloudinary trả URL tuyệt đối
  images: {
    path: `${ASSET_PREFIX}/_next/image`,
    localPatterns: [{ pathname: '/media/**' }, { pathname: `${ASSET_PREFIX}/**` }],
    remotePatterns: [{ protocol: 'https', hostname: 'res.cloudinary.com' }],
  },
  // mongodb, sharp, cloudinary chỉ chạy ở server, không bundle
  serverExternalPackages: ['mongodb', 'sharp', 'cloudinary', 'nodemailer'],
  turbopack: {
    root: path.resolve(dirname),
    rules: {
      '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' },
    },
  },
}

export default nextConfig
