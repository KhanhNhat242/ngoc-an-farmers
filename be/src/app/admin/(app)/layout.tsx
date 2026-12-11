import { Shell } from '@/components/admin/Sidebar'
import { NAV } from '@/components/admin/nav'
import { ConfirmProvider } from '@/components/ui/Confirm'
import { ToastProvider } from '@/components/ui/Toast'
import { requireUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'

/** Khung trang quản trị. Mỗi page vẫn tự gọi requireUser()/kiểm tra quyền (layout không bảo vệ page). */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser()
  const nav = NAV.map((g) => ({ ...g, items: g.items.filter((i) => !i.perm || can(user, i.perm)) })).filter((g) => g.items.length)
  return (
    <ToastProvider>
      <ConfirmProvider>
        <Shell user={user} nav={nav}>
          {children}
        </Shell>
      </ConfirmProvider>
    </ToastProvider>
  )
}
