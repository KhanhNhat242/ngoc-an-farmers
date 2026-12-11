import type { Metadata } from 'next'
import { AuthCard } from '@/components/admin/AuthForm'
import { ResetForm } from './ResetForm'

export const metadata: Metadata = { title: 'Đặt lại mật khẩu' }

export default async function ResetPage({ searchParams }: PageProps<'/admin/dat-lai-mat-khau'>) {
  const { token } = await searchParams
  return (
    <AuthCard title="Đặt mật khẩu mới">
      <ResetForm token={typeof token === 'string' ? token : ''} />
    </AuthCard>
  )
}
