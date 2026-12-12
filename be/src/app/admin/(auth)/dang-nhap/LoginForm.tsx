'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { AuthInput, FormError, SubmitButton } from '@/components/admin/AuthForm'
import { loginAction, quickLoginAction } from '../actions'

/** quickEmail: có khi đã đặt DEV_LOGIN_* (dev, hoặc bản build có QUICK_LOGIN_IN_PRODUCTION=1) → hiện nút đăng nhập nhanh */
export function LoginForm({ next, quickEmail }: { next?: string; quickEmail?: string }) {
  const [state, action, pending] = useActionState(loginAction, undefined)
  const [quickState, quickAction, quickPending] = useActionState(quickLoginAction, undefined)
  const busy = pending || quickPending
  return (
    <form action={action} className="flex flex-col gap-5">
      <FormError message={state?.error ?? quickState?.error} />
      <input type="hidden" name="next" value={next ?? ''} />
      <AuthInput name="email" label="Email" type="email" autoComplete="username" defaultValue={state?.email} error={state?.fieldErrors?.email} />
      <AuthInput name="password" label="Mật khẩu" type="password" autoComplete="current-password" error={state?.fieldErrors?.password} />
      <div className="-mt-2 flex flex-wrap items-center justify-between gap-x-4">
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-medium text-earth-deep">
          <input type="checkbox" name="remember" defaultChecked className="size-[1.125rem] shrink-0 accent-earth" />
          Ghi nhớ đăng nhập
        </label>
        <Link href="/admin/quen-mat-khau" className="inline-flex min-h-11 items-center text-sm font-medium text-terracotta-deep hover:underline">
          Quên mật khẩu?
        </Link>
      </div>
      <SubmitButton pending={pending}>Đăng nhập</SubmitButton>
      {quickEmail && (
        <div className="-mt-1 flex flex-col gap-1.5 border-t border-dashed border-line-strong pt-4">
          <button
            type="submit"
            formAction={quickAction}
            formNoValidate
            disabled={busy}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-[10px] border border-earth px-4 text-sm font-semibold text-earth-deep transition-colors hover:bg-cream disabled:opacity-60"
          >
            {quickPending ? 'Đang đăng nhập…' : 'Đăng nhập nhanh'}
          </button>
          <p className="text-center text-xs text-muted">Tài khoản: {quickEmail}</p>
        </div>
      )}
    </form>
  )
}
