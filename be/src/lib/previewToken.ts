import { createHmac, randomBytes, timingSafeEqual } from 'crypto'
import type { ContentSlug } from './types'

/**
 * Vé xem bản nháp (trình sửa trên giao diện): trang /xem-truoc của fe gửi lại vé này khi đọc
 * GET /api/public/content/<slug>?preview=<vé>. Vé ký HMAC, gắn với 1 trang, hết hạn sau 4 giờ.
 * Khóa ký: REVALIDATE_SECRET; chưa đặt thì dùng khóa ngẫu nhiên theo tiến trình (đủ cho chạy thử trên máy).
 */
const TTL_MS = 4 * 60 * 60 * 1000
let fallbackKey: string | undefined
const key = () => process.env.REVALIDATE_SECRET || (fallbackKey ??= randomBytes(32).toString('hex'))
const sign = (slug: string, exp: number) => createHmac('sha256', key()).update(`preview:${slug}:${exp}`).digest('base64url')

export function createPreviewToken(slug: ContentSlug, now = Date.now()) {
  const exp = now + TTL_MS
  return `${exp}.${sign(slug, exp)}`
}

export function verifyPreviewToken(slug: string, token: string | null | undefined, now = Date.now()) {
  if (!token) return false
  const [expStr, sig] = token.split('.')
  const exp = Number(expStr)
  if (!Number.isFinite(exp) || exp < now || !sig) return false
  const a = Buffer.from(sig)
  const b = Buffer.from(sign(slug, exp))
  return a.length === b.length && timingSafeEqual(a, b)
}
