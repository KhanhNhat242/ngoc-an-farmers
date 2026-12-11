import type { Metadata } from 'next'
import { NoAccess } from '@/components/ui/Layout'
import { requireUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { dateTimeVN } from '@/lib/format'
import { getContent, getContentMeta } from '@/services/content'
import { contentPreview } from '../content-preview'
import { ABOUT_TEXTS, type AboutTexts } from '@/lib/aboutTexts'
import { AboutForm, EMPTY_ABOUT, type AboutValue } from './AboutForm'

export const metadata: Metadata = { title: 'Trang Giới thiệu' }

export default async function AboutPage() {
  const user = await requireUser()
  if (!can(user, 'content.about-page')) return <NoAccess />
  const [d, meta] = await Promise.all([getContent('about-page'), getContentMeta('about-page')])
  const initial: AboutValue = d
    ? {
        hero: { ...d.hero, highlight: d.hero.highlight ?? '' },
        usp: { ...d.usp, lead: d.usp.lead ?? '' },
        gallery: d.gallery,
        trust: d.trust,
        // Ô trống / dữ liệu cũ chưa có → điền chữ mặc định để sửa được trên giao diện
        texts: Object.fromEntries(
          Object.entries(ABOUT_TEXTS).map(([k, def]) => {
            const cur = d.texts?.[k as keyof AboutTexts]
            return [k, (Array.isArray(cur) ? cur.length : cur) ? cur : def]
          }),
        ) as AboutTexts,
      }
    : EMPTY_ABOUT
  return (
    <>
      <AboutForm header={{ title: 'Trang Giới thiệu', description: meta ? `Sửa lần cuối ${dateTimeVN(meta.updatedAt)}${meta.updatedBy ? ` bởi ${meta.updatedBy}` : ''}.` : 'Chưa có nội dung trong CMS – website đang dùng nội dung mặc định.' }} {...contentPreview('about-page', !!meta)} initial={initial} />
    </>
  )
}
