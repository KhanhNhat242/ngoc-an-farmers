import fs from 'fs/promises'
import path from 'path'
import { randomBytes } from 'crypto'
import sharp, { type Metadata } from 'sharp'
import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary'
import { AppError } from './errors'
import { slugify } from './shared'

/**
 * Lưu ảnh tải lên: Cloudinary khi có đủ CLOUDINARY_*; nếu không thì thư mục be/media (MEDIA_DIR),
 * phục vụ qua /media/<tên file> (src/app/media/[file]/route.ts).
 * Ảnh được xoay theo EXIF, thu về tối đa 2400px, đổi sang WebP (ảnh WebP sẵn nhỏ hơn thì giữ nguyên).
 */
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024
const MAX_WIDTH = 2400
const ACCEPTED = ['jpeg', 'png', 'webp', 'avif', 'gif', 'tiff']

export const cloudinaryEnabled = () =>
  !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET)

// turbopackIgnore: thư mục ảnh xác định lúc chạy – không để Next gom cả dự án (src, seed, media…) vào gói standalone
export const mediaDir = () => path.resolve(/* turbopackIgnore: true */ process.env.MEDIA_DIR || 'media')

export type StoredImage = {
  url: string
  storage: 'cloudinary' | 'local'
  key: string
  width: number
  height: number
  size: number
}

async function prepare(buf: Buffer) {
  if (buf.length > MAX_UPLOAD_BYTES) throw new AppError('Ảnh quá lớn (tối đa 10 MB).', 413)
  let meta: Metadata
  try {
    meta = await sharp(buf).metadata()
  } catch {
    throw new AppError('File không phải ảnh hợp lệ.', 415)
  }
  if (!meta.format || !ACCEPTED.includes(meta.format))
    throw new AppError('Chỉ nhận ảnh JPG, PNG, WebP, AVIF hoặc GIF.', 415)
  const keep = meta.format === 'webp' && (meta.width ?? 0) <= MAX_WIDTH && !meta.orientation
  if (keep) return { data: buf, width: meta.width ?? 0, height: meta.height ?? 0 }
  const { data, info } = await sharp(buf)
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true })
  return { data, width: info.width, height: info.height }
}

const configureCloudinary = () =>
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  })

export async function storeImage(buf: Buffer, originalName: string): Promise<StoredImage> {
  const { data, width, height } = await prepare(buf)
  const base = slugify(path.parse(originalName).name).slice(0, 60) || 'anh'
  const name = `${base}-${randomBytes(4).toString('hex')}`

  if (cloudinaryEnabled()) {
    configureCloudinary()
    const folder = `${process.env.CLOUDINARY_FOLDER || 'ngoc-an'}/media`
    const res = await new Promise<UploadApiResponse>((resolve, reject) =>
      cloudinary.uploader
        .upload_stream({ folder, public_id: name, resource_type: 'image', overwrite: false }, (err, r) =>
          err || !r ? reject(err ?? new Error('Cloudinary không phản hồi')) : resolve(r),
        )
        .end(data),
    )
    return { url: res.secure_url, storage: 'cloudinary', key: res.public_id, width, height, size: data.length }
  }

  const file = `${name}.webp`
  await fs.mkdir(mediaDir(), { recursive: true })
  await fs.writeFile(path.join(/* turbopackIgnore: true */ mediaDir(), file), data)
  return { url: `/media/${file}`, storage: 'local', key: file, width, height, size: data.length }
}

export async function removeImage(img: { storage: 'cloudinary' | 'local'; key: string }) {
  if (img.storage === 'cloudinary') {
    configureCloudinary()
    await cloudinary.uploader.destroy(img.key, { resource_type: 'image', invalidate: true })
    return
  }
  await fs.rm(path.join(/* turbopackIgnore: true */ mediaDir(), path.basename(img.key)), { force: true })
}
