import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { NoAccess } from '@/components/ui/Layout'
import { requireUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { dateTimeVN } from '@/lib/format'
import { getContent, getContentMeta } from '@/services/content'
import { contentPreview } from '../../content-preview'
import { PolicySectionForm } from '../PolicyForm'
import { toPolicyValue } from '../policyValue'

export const metadata: Metadata = { title: 'Sửa mục chính sách' }

/** Sửa 1 mục chính sách (REQUIREMENTS F10, F14d): khung xem trước hiện trang /chinh-sach-ban-hang/<mã mục> của web */
export default async function PolicySectionPage({ params }: PageProps<'/admin/chinh-sach/[muc]'>) {
  const user = await requireUser()
  if (!can(user, 'content.policy-page')) return <NoAccess />
  const { muc } = await params
  const [d, meta] = await Promise.all([getContent('policy-page'), getContentMeta('policy-page')])
  const initial = toPolicyValue(d)
  const index = initial.sections.findIndex((s) => s.anchor === muc)
  if (index < 0) notFound()
  return (
    <PolicySectionForm
      key={`${muc}-${meta?.updatedAt.toISOString() ?? ''}`}
      header={{
        // Tiêu đề + "Trang trên web" do form ghép theo mục đang mở (đổi mục tại chỗ không tải lại trang)
        title: '',
        description: meta ? `Sửa lần cuối ${dateTimeVN(meta.updatedAt)}${meta.updatedBy ? ` bởi ${meta.updatedBy}` : ''}.` : undefined,
        back: { href: '/admin/chinh-sach', label: 'Chính sách bán hàng' },
      }}
      {...contentPreview('policy-page', !!meta, `i=${index}`)}
      initial={initial}
      index={index}
    />
  )
}
