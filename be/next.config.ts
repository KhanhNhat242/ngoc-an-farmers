import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))

const nextConfig: NextConfig = {
  // Ảnh lưu cục bộ (chưa cấu hình Cloudinary) phục vụ qua /media/…; Cloudinary trả URL tuyệt đối
  images: {
    localPatterns: [{ pathname: '/media/**' }, { pathname: '/brand/**' }],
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
