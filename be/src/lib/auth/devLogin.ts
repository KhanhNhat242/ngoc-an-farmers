/**
 * Đăng nhập nhanh: bật khi đã đặt DEV_LOGIN_EMAIL + DEV_LOGIN_PASSWORD và
 * - chạy `next dev` (NODE_ENV khác production), hoặc
 * - bản build (Vercel) có thêm QUICK_LOGIN_IN_PRODUCTION=1 (khách yêu cầu 12/12/2026, dùng khi demo;
 *   ai mở trang đăng nhập cũng bấm được → tắt trước khi chạy thật).
 * Mật khẩu chỉ đọc ở server, không gửi xuống trình duyệt.
 */
export const quickLoginInProduction = () =>
  process.env.NODE_ENV === 'production' && process.env.QUICK_LOGIN_IN_PRODUCTION?.trim() === '1'

export function devQuickLogin(): { email: string; password: string } | null {
  if (process.env.NODE_ENV === 'production' && !quickLoginInProduction()) return null
  const email = process.env.DEV_LOGIN_EMAIL?.trim()
  const password = process.env.DEV_LOGIN_PASSWORD
  return email && password ? { email, password } : null
}
