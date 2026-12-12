import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { SESSION_COOKIE, userFromSession } from '@/services/auth'
import { can, type Actor, type Permission } from './permissions'
import { forbidden } from '@/lib/errors'

/**
 * Lấy người dùng đang đăng nhập từ cookie phiên. Gọi ở MỌI page và Server Action của /admin
 * (layout không đủ: page và action chạy độc lập với layout).
 */
export const getCurrentUser = cache(async (): Promise<Actor | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  return token ? userFromSession(token) : null
})

/** Trang: chưa đăng nhập → chuyển về trang đăng nhập */
export async function requireUser(): Promise<Actor> {
  const user = await getCurrentUser()
  if (!user) redirect('/admin/dang-nhap')
  return user
}

/** Server Action: chưa đăng nhập hoặc thiếu quyền → lỗi (action không redirect giữa chừng) */
export async function requireActor(perm?: Permission): Promise<Actor> {
  const user = await getCurrentUser()
  if (!user) redirect('/admin/dang-nhap')
  if (perm && !can(user, perm)) throw forbidden()
  return user
}

/** expiresAt: có → cookie lưu tới hạn đó (ghi nhớ đăng nhập); không → cookie hết khi đóng trình duyệt */
export async function setSessionCookie(token: string, expiresAt?: Date) {
  ;(await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    // Cookie Secure khi CMS chạy https (chạy thử bằng http trên máy vẫn đăng nhập được)
    secure: (process.env.CMS_PUBLIC_URL ?? '').startsWith('https:'),
    path: '/',
    ...(expiresAt ? { expires: expiresAt } : {}),
  })
}

export async function clearSessionCookie() {
  ;(await cookies()).delete(SESSION_COOKIE)
}
