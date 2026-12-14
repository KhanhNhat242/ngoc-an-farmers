import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Section } from '@/components/common/Section'
import ProductsBanner from '@/components/product/ProductsBanner'
import ProductListing, { ListingLayout } from '@/components/product/ProductListing'
import { EMPTY_FILTERS } from '@/lib/productFilters'
import JsonLd from '@/components/seo/JsonLd'
import { breadcrumbLd } from '@/lib/jsonLd'

export const metadata: Metadata = {
  title: 'Sản phẩm',
  description:
    'Hoa tươi, trái cây Việt, sản phẩm thực dưỡng – đặc sản OCOP, giỏ quà tặng, mâm lễ, cây xanh và sản phẩm nhà Ngọc An. Lọc theo nhóm, dịp tặng và khoảng giá.',
  alternates: { canonical: '/san-pham' },
}

export default function ProductsPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Trang chủ', path: '/' }, { name: 'Sản phẩm', path: '/san-pham' }])} />
      <ProductsBanner title="Tất cả sản phẩm" />
      <Section tone="ivory" padding="pt-8 pb-16 lg:pt-10 lg:pb-26">
        <div className="container-x">
          {/* Fallback tĩnh (SEO / trước hydrate): toàn bộ sản phẩm, chưa lọc */}
          <Suspense fallback={<ListingLayout filters={EMPTY_FILTERS} />}>
            <ProductListing />
          </Suspense>
        </div>
      </Section>
    </>
  )
}
