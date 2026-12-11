'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { AuthInput, FormError, SubmitButton } from '@/components/admin/AuthForm'
import { resetAction } from '../actions'

export function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetAction, undefined)
  if (state?.done)
    return (
      <div className="flex flex-col gap-5">
        <p className="rounded-xl border border-sand bg-sand-soft px-4 py-3 text-sm text-earth-deep">Đã đổi mật khẩu. Các phiên đăng nhập cũ đã bị đăng xuất.</p>
        <Link href="/admin/dang-nhap" className="text-sm font-semibold text-terracotta-deep hover:underline">
          Đăng nhập bằng mật khẩu mới →
        </Link>
      </div>
    )
  return (
    <form action={action} className="flex flex-col gap-5">
      <FormError message={state?.error ?? (!token ? 'Link không hợp lệ. Vui lòng yêu cầu link mới.' : undefined)} />
      <input type="hidden" name="token" value={token} />
      <AuthInput name="password" label="Mật khẩu mới" type="password" autoComplete="new-password" hint="Tối thiểu 10 ký tự." error={state?.fieldErrors?.password} />
      <AuthInput name="confirm" label="Nhập lại mật khẩu" type="password" autoComplete="new-password" error={state?.fieldErrors?.confirm} />
      <SubmitButton pending={pending}>Lưu mật khẩu mới</SubmitButton>
    </form>
  )
}
