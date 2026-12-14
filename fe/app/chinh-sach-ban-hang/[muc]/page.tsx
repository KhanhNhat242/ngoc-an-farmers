import type { Metadata } from 'next'
import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { getPolicyContent } from '@/lib/cms'
import { policySectionHref } from '@/config/policy'
import { metaDescription, pageTitle } from '@/lib/seo'
import { PolicySectionView } from '@/components/policy/PolicyView'
import type { PolicySection } from '@/config/policyContent'
import JsonLd from '@/components/seo/JsonLd'
import { breadcrumbLd } from '@/lib/jsonLd'

/** Mô tả meta riêng cho từng mục (cắt ≤ 160 ký tự ở metaDescription) */
function sectionSummary(s: PolicySection) {
  const parts: string[] = []
  for (const b of s.blocks) {
    if (b.kind === 'list') for (const i of b.items) parts.push(i.text ? [i.label, i.text].filter(Boolean).join(': ') : i.label ? `${i.label}.` : '')
    else parts.push(`${b.caption}.`)
  }
  const rest = parts.filter(Boolean).join(' ')
  // Đoạn dẫn đủ ý thì dùng luôn; đoạn dẫn kết thúc bằng ":" thì nối tiếp các dòng đầu
  if (s.intro) return s.intro.trim().endsWith(':') ? `${s.intro} ${rest}` : s.intro
  return `${s.title}: ${rest}`
}

export async function generateStaticParams() {
  const { sections } = await getPolicyContent()
  return sections.map((s) => ({ muc: s.id }))
}

export async function generateMetadata({ params }: PageProps<'/chinh-sach-ban-hang/[muc]'>): Promise<Metadata> {
  const { muc } = await params
  const { title, sections } = await getPolicyContent()
  const s = sections.find((x) => x.id === muc)
  return s
    ? { title: pageTitle(s.title, title), description: metaDescription(sectionSummary(s)), alternates: { canonical: policySectionHref(s.id) } }
    : { title: 'Không tìm thấy trang', robots: { index: false } }
}

/**
 * F10 – 1 mục chính sách (REQUIREMENTS mục 14). Mã mục do CMS đặt; mã không có → 404 (proxy.ts trả mã 404 thật, ở đây là lớp dự phòng: trang không tìm thấy + noindex).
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
  if (index < 0) notFound()
  const s = content.sections[index]
  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: 'Trang chủ', path: '/' },
          { name: s.title, path: policySectionHref(s.id) },
        ])}
      />
      <PolicySectionView content={content} index={index} />
    </>
  )
}
