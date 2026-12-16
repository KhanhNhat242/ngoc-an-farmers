import type { Metadata } from 'next'
import { NoAccess } from '@/components/ui/Layout'
import { requireUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { dateTimeVN } from '@/lib/format'
import { getContent, getContentMeta } from '@/services/content'
import { contentPreview } from '../content-preview'
import { PolicyForm } from './PolicyForm'
import { toPolicyValue } from './policyValue'

export const metadata: Metadata = { title: 'Trang Chính sách' }

/** Sửa trang Chính sách bán hàng (REQUIREMENTS F10, F14d): web là 1 trang gồm mọi mục → admin cũng 1 trang sửa */
export default async function PolicyPage() {
  const user = await requireUser()
  if (!can(user, 'content.policy-page')) return <NoAccess />
  const [d, meta] = await Promise.all([getContent('policy-page'), getContentMeta('policy-page')])
  return (
    <PolicyForm
      header={{
        title: 'Trang Chính sách bán hàng',
        description: meta ? `Trang trên web: /chinh-sach-ban-hang. Sửa lần cuối ${dateTimeVN(meta.updatedAt)}${meta.updatedBy ? ` bởi ${meta.updatedBy}` : ''}.` : 'Chưa có nội dung trong CMS – website đang dùng nội dung mặc định.',
      }}
      {...contentPreview('policy-page', !!meta)}
      initial={toPolicyValue(d)}
    />
  )
}
