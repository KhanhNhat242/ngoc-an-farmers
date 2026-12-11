'use client'

import { useActionState } from 'react'
import { AuthInput, FormError, SubmitButton } from '@/components/admin/AuthForm'
import { setupAction } from '../actions'

export function SetupForm() {
  const [state, action, pending] = useActionState(setupAction, undefined)
  const fe = state?.fieldErrors
  return (
    <form action={action} className="flex flex-col gap-5">
      <FormError message={state?.error} />
      <AuthInput name="name" label="Họ tên" autoComplete="name" error={fe?.name} />
      <AuthInput name="email" label="Email đăng nhập" type="email" autoComplete="username" defaultValue={state?.email} error={fe?.email} />
      <AuthInput name="password" label="Mật khẩu" type="password" autoComplete="new-password" hint="Tối thiểu 10 ký tự." error={fe?.password} />
      <AuthInput name="confirm" label="Nhập lại mật khẩu" type="password" autoComplete="new-password" error={fe?.confirm} />
      <SubmitButton pending={pending}>Tạo tài khoản và vào trang quản trị</SubmitButton>
    </form>
  )
}
