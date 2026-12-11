import { createHash, timingSafeEqual } from 'node:crypto'

/** Key ngắn hơn mức này coi như chưa cấu hình (tránh key dễ đoán) */
export const MIN_API_KEY_LENGTH = 20

const digest = (s: string) => createHash('sha256').update(s).digest()

/**
 * API key cho website (fe) gọi POST /api/public/orders, chỉ có quyền tạo đơn.
 * Đặt `CMS_API_KEY` trong be/.env, cùng giá trị với `CMS_API_KEY` ở fe/.env.local (không còn tạo key trong admin).
 * Thiếu hoặc ngắn hơn 20 ký tự → mọi yêu cầu tạo đơn bị từ chối. So sánh bản băm bằng timingSafeEqual.
 */
export function verifyApiKey(key: string | null | undefined, expected = process.env.CMS_API_KEY) {
  if (!expected || expected.length < MIN_API_KEY_LENGTH) return false
  if (!key || key.length > 200) return false
  return timingSafeEqual(digest(key), digest(expected))
}
