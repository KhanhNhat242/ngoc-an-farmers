import type { Metadata } from 'next'
import { NoAccess } from '@/components/ui/Layout'
import { requireUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { dateTimeVN } from '@/lib/format'
import { getContent, getContentMeta } from '@/services/content'
import { contentPreview } from '../content-preview'
import { listCategories, listSubcategories } from '@/services/taxonomy'
import { HeroForm } from './HeroForm'

export const metadata: Metadata = { title: 'Banner trang chủ' }

export default async function BannerPage() {
  const user = await requireUser()
  if (!can(user, 'content.home-hero')) return <NoAccess />
  const [data, meta, cats, subs] = await Promise.all([getContent('home-hero'), getContentMeta('home-hero'), listCategories(), listSubcategories()])
  const slides = (data?.slides ?? []).map((s) => ({
    category: s.category,
    sub: s.sub ?? '',
    tab: s.tab,
    titleLine1: s.titleLine1,
    titleLine2: s.titleLine2 ?? '',
    subtitle: s.subtitle,
    description: s.description,
    cta: s.cta,
    image: s.image ?? '',
    focus: s.focus ?? '',
    creditText: s.creditText ?? '',
    creditHref: s.creditHref ?? '',
  }))
  return (
    <>
      <HeroForm header={{ title: 'Banner trang chủ', description: meta ? `Sửa lần cuối ${dateTimeVN(meta.updatedAt)}${meta.updatedBy ? ` bởi ${meta.updatedBy}` : ''}.` : 'Chưa có nội dung trong CMS – website đang dùng nội dung mặc định.' }} {...contentPreview('home-hero', !!meta)}
        initial={slides}
        categories={cats.map((c) => ({ value: c.slug, label: c.name }))}
        subcategories={subs.map((s) => ({ value: s.slug, label: s.name, category: s.category }))}
      />
    </>
  )
}
