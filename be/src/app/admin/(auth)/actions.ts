'use server'

import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { clearSessionCookie, setSessionCookie } from '@/lib/auth/current'
import { devQuickLogin } from '@/lib/auth/devLogin'
import { AppError } from '@/lib/errors'
import { cmsPublicUrl } from '@/lib/revalidate'
import { login, logout, requestPasswordReset, resetPassword, SESSION_COOKIE, setupFirstAdmin } from '@/services/auth'

export type AuthState = { error?: string; fieldErrors?: Record<string, string>; done?: boolean; email?: string } | undefined

const fail = (err: unknown, email?: string): AuthState => {
  if (err instanceof AppError) return { error: err.message, fieldErrors: err.fieldErrors, email }
  console.error('[auth]', err)
  return { error: 'Có lỗi hệ thống, vui lòng thử lại.', email }
}

/** Chỉ chuyển hướng về đường dẫn nội bộ trong /admin (chặn open redirect) */
const safeNext = (v: FormDataEntryValue | null) => (typeof v === 'string' && /^\/admin(\/|$)/.test(v) && !v.startsWith('//') ? v : '/admin')

export async function loginAction(_prev: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get('email') ?? '')
  try {
    const s = await login({ email, password: form.get('password'), remember: form.get('remember') === 'on' })
    await setSessionCookie(s.token, s.remember ? s.expiresAt : undefined)
  } catch (err) {
    return fail(err, email)
  }
  redirect(safeNext(form.get('next')))
}

/** Đăng nhập nhanh (chỉ khi chạy dev): lấy tài khoản từ be/.env, vẫn kiểm tra mật khẩu như thường */
export async function quickLoginAction(_prev: AuthState, form: FormData): Promise<AuthState> {
  const dev = devQuickLogin()
  if (!dev) return { error: 'Đăng nhập nhanh chỉ dùng khi chạy dev và đã đặt DEV_LOGIN_EMAIL, DEV_LOGIN_PASSWORD trong be/.env.' }
  try {
    const s = await login({ ...dev, remember: form.get('remember') === 'on' })
    await setSessionCookie(s.token, s.remember ? s.expiresAt : undefined)
  } catch (err) {
    return fail(err)
  }
  redirect(safeNext(form.get('next')))
}

export async function setupAction(_prev: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get('email') ?? '')
  if (form.get('password') !== form.get('confirm')) return { fieldErrors: { confirm: 'Mật khẩu nhập lại không khớp' }, email }
  try {
    const { token } = await setupFirstAdmin({ name: form.get('name'), email, password: form.get('password') })
    await setSessionCookie(token)
  } catch (err) {
    return fail(err, email)
  }
  redirect('/admin')
}

export async function forgotAction(_prev: AuthState, form: FormData): Promise<AuthState> {
  try {
    // Link trong email: ưu tiên CMS_PUBLIC_URL; chạy thử trên máy thì lấy theo host đang truy cập
    const h = await headers()
    const base = process.env.CMS_PUBLIC_URL ? cmsPublicUrl() : `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`
    await requestPasswordReset({ email: form.get('email') }, base)
  } catch (err) {
    if (err instanceof AppError) return fail(err)
    // Lỗi gửi mail: vẫn trả như thành công để không lộ email có tồn tại hay không, nhưng ghi log
    console.error('[auth] gửi email đặt lại mật khẩu lỗi', err)
  }
  return { done: true }
}

export async function resetAction(_prev: AuthState, form: FormData): Promise<AuthState> {
  if (form.get('password') !== form.get('confirm')) return { fieldErrors: { confirm: 'Mật khẩu nhập lại không khớp' } }
  try {
    await resetPassword({ token: form.get('token'), password: form.get('password') })
  } catch (err) {
    return fail(err)
  }
  return { done: true }
}

export async function logoutAction() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (token) await logout(token)
  await clearSessionCookie()
  redirect('/admin/dang-nhap')
}
