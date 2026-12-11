import type { Metadata } from 'next'
import { NoAccess } from '@/components/ui/Layout'
import { requireUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { dateTimeVN } from '@/lib/format'
import { getContent, getContentMeta } from '@/services/content'
import { contentPreview } from '../content-preview'
import { PolicyOverviewForm } from './PolicyForm'
import { toPolicyValue } from './policyValue'

export const metadata: Metadata = { title: 'Trang Chính sách' }

export default async function PolicyPage() {
  const user = await requireUser()
  if (!can(user, 'content.policy-page')) return <NoAccess />
  const [d, meta] = await Promise.all([getContent('policy-page'), getContentMeta('policy-page')])
  const initial = toPolicyValue(d)
  return (
    <>
      <PolicyOverviewForm header={{ title: 'Trang Chính sách bán hàng', description: meta ? `Sửa lần cuối ${dateTimeVN(meta.updatedAt)}${meta.updatedBy ? ` bởi ${meta.updatedBy}` : ''}.` : 'Chưa có nội dung trong CMS – website đang dùng nội dung mặc định.' }} {...contentPreview('policy-page', !!meta, 'i=0')} initial={initial} />
    </>
  )
}
