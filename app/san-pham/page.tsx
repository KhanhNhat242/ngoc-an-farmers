import type { Metadata } from 'next'
import { Suspense } from 'react'
import { products, sortProducts } from '@/data/products'
import { Section } from '@/components/common/Section'
import PageBanner from '@/components/common/PageBanner'
import ProductListing from '@/components/product/ProductListing'
import ProductGrid from '@/components/product/ProductGrid'
import FilterBar from '@/components/product/FilterBar'

export const metadata: Metadata = {
  title: 'Sản phẩm',
  description:
    'Hoa tươi, trái cây Việt, Nutrition – đặc sản OCOP, quà tặng & mâm lễ, cây xanh phong thủy và sản phẩm nhà Ngọc An. Lọc theo nhóm và theo dịp.',
}

export default function ProductsPage() {
  return (
    <>
      <PageBanner
        title="Bảy nhóm hàng, chọn theo từng dịp"
        lead="Lọc kết hợp nhóm sản phẩm và dịp tặng, dịp lễ để tìm nhanh món quà ưng ý – ưu tiên hàng Việt chất lượng cao."
        crumbs={[{ href: '/', label: 'Trang chủ' }, { label: 'Sản phẩm' }]}
        image="/images/photos/fruit-fresh.webp"
      />
      <Section tone="ivory" fadeFrom="cream" padding="pt-8 pb-16 lg:pt-12 lg:pb-26">
        <div className="container-x">
          {/* Fallback tĩnh (SEO / trước hydrate): toàn bộ sản phẩm, chưa lọc */}
          <Suspense
            fallback={
              <>
                <FilterBar nhom={null} dip={null} count={products.length} />
                <ProductGrid products={sortProducts(products)} />
              </>
            }
          >
            <ProductListing />
          </Suspense>
        </div>
      </Section>
    </>
  )
}
