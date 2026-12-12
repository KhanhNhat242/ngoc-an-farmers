/**
 * Đăng nhập nhanh khi phát triển: chỉ bật khi chạy `next dev` (NODE_ENV khác production)
 * và đã đặt DEV_LOGIN_EMAIL + DEV_LOGIN_PASSWORD trong be/.env. Bản build (Vercel, kể cả preview)
 * luôn có NODE_ENV=production nên không bao giờ bật. Mật khẩu chỉ đọc ở server, không gửi xuống trình duyệt.
 */
export function devQuickLogin(): { email: string; password: string } | null {
  if (process.env.NODE_ENV === 'production') return null
  const email = process.env.DEV_LOGIN_EMAIL?.trim()
  const password = process.env.DEV_LOGIN_PASSWORD
  return email && password ? { email, password } : null
}
