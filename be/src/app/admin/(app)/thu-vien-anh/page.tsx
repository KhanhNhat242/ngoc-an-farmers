import type { Metadata } from 'next'
import { NoAccess, PageHeader } from '@/components/ui/Layout'
import { requireUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { MediaLibrary } from './MediaLibrary'

export const metadata: Metadata = { title: 'Thư viện ảnh' }

export default async function MediaPage() {
  const user = await requireUser()
  if (!can(user, 'media.library')) return <NoAccess />
  return (
    <>
      <PageHeader title="Thư viện ảnh" description="Ảnh dùng cho sản phẩm, nhóm hàng, banner và trang nội dung. Chỉ dùng ảnh có quyền sử dụng; không dùng ảnh có logo hoặc watermark của shop khác." />
      <MediaLibrary canDelete={can(user, 'media.delete')} />
    </>
  )
}
