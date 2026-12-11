import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { AuthCard } from '@/components/admin/AuthForm'
import { getCurrentUser } from '@/lib/auth/current'
import { needsSetup } from '@/services/auth'
import { LoginForm } from './LoginForm'

export const metadata: Metadata = { title: 'Đăng nhập' }

export default async function LoginPage({ searchParams }: PageProps<'/admin/dang-nhap'>) {
  await connection() // luôn kiểm tra DB lúc chạy, không prerender
  if (await needsSetup()) redirect('/admin/khoi-tao')
  if (await getCurrentUser()) redirect('/admin')
  const { next } = await searchParams
  return (
    <AuthCard title="Đăng nhập" lead="Dành cho quản trị viên và nhân viên Ngọc An.">
      <LoginForm next={typeof next === 'string' ? next : undefined} />
    </AuthCard>
  )
}
