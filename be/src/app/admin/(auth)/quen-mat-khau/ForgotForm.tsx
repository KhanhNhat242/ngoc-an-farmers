'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { AuthInput, FormError, SubmitButton } from '@/components/admin/AuthForm'
import { forgotAction } from '../actions'

export function ForgotForm() {
  const [state, action, pending] = useActionState(forgotAction, undefined)
  if (state?.done)
    return (
      <div className="flex flex-col gap-5">
        <p className="rounded-xl border border-sand bg-sand-soft px-4 py-3 text-sm text-earth-deep">
          Nếu email có tài khoản, link đặt lại mật khẩu đã được gửi (hết hạn sau 60 phút). Hãy kiểm tra cả thư mục Spam. Không nhận được email thì nhờ quản trị viên đặt lại mật khẩu cho bạn.
        </p>
        <Link href="/admin/dang-nhap" className="text-sm font-medium text-terracotta-deep hover:underline">
          ← Quay lại đăng nhập
        </Link>
      </div>
    )
  return (
    <form action={action} className="flex flex-col gap-5">
      <FormError message={state?.error} />
      <AuthInput name="email" label="Email" type="email" autoComplete="username" error={state?.fieldErrors?.email} />
      <SubmitButton pending={pending}>Gửi link đặt lại mật khẩu</SubmitButton>
      <Link href="/admin/dang-nhap" className="text-center text-sm font-medium text-terracotta-deep hover:underline">
        Quay lại đăng nhập
      </Link>
    </form>
  )
}
