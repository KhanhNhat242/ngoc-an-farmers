'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { AuthInput, FormError, SubmitButton } from '@/components/admin/AuthForm'
import { loginAction } from '../actions'

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(loginAction, undefined)
  return (
    <form action={action} className="flex flex-col gap-5">
      <FormError message={state?.error} />
      <input type="hidden" name="next" value={next ?? ''} />
      <AuthInput name="email" label="Email" type="email" autoComplete="username" defaultValue={state?.email} error={state?.fieldErrors?.email} />
      <AuthInput name="password" label="Mật khẩu" type="password" autoComplete="current-password" error={state?.fieldErrors?.password} />
      <div className="-mt-2 text-right">
        <Link href="/admin/quen-mat-khau" className="text-sm font-medium text-terracotta-deep hover:underline">
          Quên mật khẩu?
        </Link>
      </div>
      <SubmitButton pending={pending}>Đăng nhập</SubmitButton>
    </form>
  )
}
