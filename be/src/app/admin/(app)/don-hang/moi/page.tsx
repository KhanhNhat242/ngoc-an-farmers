import type { Metadata } from 'next'
import { NoAccess, PageHeader } from '@/components/ui/Layout'
import { requireUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { listCategories, listSubcategories } from '@/services/taxonomy'
import { ManualOrderForm } from './ManualOrderForm'

export const metadata: Metadata = { title: 'Tạo đơn' }

export default async function NewOrderPage() {
  const user = await requireUser()
  if (!can(user, 'order.write')) return <NoAccess />
  const [cats, subs] = await Promise.all([listCategories(), listSubcategories()])
  const groups = cats.map((c) => ({
    slug: c.slug,
    name: c.name,
    subs: subs.filter((s) => s.category === c.slug).sort((a, b) => a.order - b.order).map((s) => ({ slug: s.slug, name: s.name })),
  }))
  return (
    <>
      <PageHeader back={{ href: '/admin/don-hang', label: 'Đơn hàng' }} title="Tạo đơn" description="Nhập đơn khách đặt qua điện thoại, Zalo hoặc tại cửa hàng. Giá lấy theo giá hiện tại của sản phẩm." />
      <ManualOrderForm groups={groups} />
    </>
  )
}
