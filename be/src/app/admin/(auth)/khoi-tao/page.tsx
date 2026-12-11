import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { AuthCard } from '@/components/admin/AuthForm'
import { needsSetup } from '@/services/auth'
import { SetupForm } from './SetupForm'

export const metadata: Metadata = { title: 'Khởi tạo' }

/** Chỉ mở khi hệ thống chưa có tài khoản nào: tạo quản trị viên đầu tiên */
export default async function SetupPage() {
  await connection() // luôn kiểm tra DB lúc chạy, không prerender
  if (!(await needsSetup())) redirect('/admin/dang-nhap')
  return (
    <AuthCard title="Tạo tài khoản quản trị" lead="Hệ thống chưa có tài khoản. Tài khoản đầu tiên là Quản trị viên, có toàn quyền.">
      <SetupForm />
    </AuthCard>
  )
}
