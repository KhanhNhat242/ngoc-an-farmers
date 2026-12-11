import type { Metadata } from 'next'
import { NoAccess } from '@/components/ui/Layout'
import { requireUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { dateTimeVN } from '@/lib/format'
import { listUsers } from '@/services/users'
import { UserManager } from './UserManager'

export const metadata: Metadata = { title: 'Tài khoản' }

export default async function UsersPage() {
  const me = await requireUser()
  if (!can(me, 'user.manage')) return <NoAccess />
  const users = await listUsers(me)
  return (
    <>
      {/* Ẩn tiêu đề theo yêu cầu (11/12), giữ h1 cho trình đọc màn hình */}
      <h1 className="sr-only">Tài khoản</h1>
      <UserManager
        users={users.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, access: u.access, disabled: u.disabled, lastLogin: u.lastLoginAt ? dateTimeVN(u.lastLoginAt) : 'chưa', isMe: u.id === me.id }))}
      />
    </>
  )
}
