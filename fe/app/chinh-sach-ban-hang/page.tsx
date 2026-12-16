import type { Metadata } from 'next'
import { getPolicyContent } from '@/lib/cms'
import { POLICY_PATH } from '@/config/policy'
import { metaDescription, pageTitle } from '@/lib/seo'
import { PolicyView } from '@/components/policy/PolicyView'
import JsonLd from '@/components/seo/JsonLd'
import { breadcrumbLd } from '@/lib/jsonLd'

export async function generateMetadata(): Promise<Metadata> {
  const { title, lead } = await getPolicyContent()
  return { title: pageTitle(title), description: metaDescription(lead), alternates: { canonical: POLICY_PATH } }
}

/**
 * F10 – Chính sách bán hàng (REQUIREMENTS mục 14): 1 trang gồm mọi mục (khách yêu cầu 16/12/2026).
 * Mục lục bên trái là link neo #<mã mục>; link cũ /chinh-sach-ban-hang/<mã mục> được proxy.ts chuyển về neo tương ứng.
 */
export default async function PolicyPage() {
  const content = await getPolicyContent()
  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: 'Trang chủ', path: '/' },
          { name: content.title, path: POLICY_PATH },
        ])}
      />
      <PolicyView content={content} />
    </>
  )
}
