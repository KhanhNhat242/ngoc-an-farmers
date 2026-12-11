import type { Metadata } from 'next'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getPolicyContent } from '@/lib/cms'
import { policySectionHref } from '@/config/policy'
import { PolicySectionView } from '@/components/policy/PolicyView'

export async function generateStaticParams() {
  const { sections } = await getPolicyContent()
  return sections.map((s) => ({ muc: s.id }))
}

export async function generateMetadata({ params }: PageProps<'/chinh-sach-ban-hang/[muc]'>): Promise<Metadata> {
  const { muc } = await params
  const { title, lead, sections } = await getPolicyContent()
  const s = sections.find((x) => x.id === muc)
  return s ? { title: `${s.title} – ${title}`, description: s.intro || lead } : { title }
}

/**
 * F10 – 1 mục chính sách (REQUIREMENTS mục 14). Mã mục do CMS đặt; mã không còn (đổi/xóa trong CMS) → về mục đầu tiên.
 * Đọc `params` trong <Suspense> (cacheComponents).
 */
export default function PolicySectionPage({ params }: PageProps<'/chinh-sach-ban-hang/[muc]'>) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-ivory" aria-busy="true" />}>
      <SectionPage params={params} />
    </Suspense>
  )
}

async function SectionPage({ params }: Pick<PageProps<'/chinh-sach-ban-hang/[muc]'>, 'params'>) {
  const { muc } = await params
  const content = await getPolicyContent()
  const index = content.sections.findIndex((s) => s.id === muc)
  if (index < 0) redirect(content.sections[0] ? policySectionHref(content.sections[0].id) : '/')
  return <PolicySectionView content={content} index={index} />
}
