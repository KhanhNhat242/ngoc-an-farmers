import type { Metadata } from 'next'
import { AuthCard } from '@/components/admin/AuthForm'
import { ForgotForm } from './ForgotForm'

export const metadata: Metadata = { title: 'Quên mật khẩu' }

export default function ForgotPage() {
  return (
    <AuthCard title="Quên mật khẩu" lead="Nhập email đăng nhập, Ngọc An Quản trị sẽ gửi link đặt mật khẩu mới.">
      <ForgotForm />
    </AuthCard>
  )
}
