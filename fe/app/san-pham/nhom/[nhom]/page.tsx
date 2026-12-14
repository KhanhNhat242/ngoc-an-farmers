import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { Section } from '@/components/common/Section'
import ProductsBanner from '@/components/product/ProductsBanner'
import ProductListing, { ListingLayout } from '@/components/product/ProductListing'
import { getCatalog } from '@/lib/cms'
import { categoryHref, EMPTY_FILTERS } from '@/lib/productFilters'
import { siteConfig } from '@/config/site'
import type { CategoryId } from '@/types'

/**
 * Trang riêng của 1 nhóm sản phẩm (SEO, thay cho /san-pham?nhom=…): tiêu đề, mô tả, H1, ảnh banner,
 * canonical riêng. Lọc thêm (dịp, giá, nhóm con) vẫn dùng ?… trên /san-pham.
 */
export async function generateStaticParams() {
  const { categories } = await getCatalog()
  return categories.map((c) => ({ nhom: c.id }))
}

export async function generateMetadata({ params }: PageProps<'/san-pham/nhom/[nhom]'>): Promise<Metadata> {
  const { nhom } = await params
  const { categoryById, isCategoryId } = await getCatalog()
  if (!isCategoryId(nhom)) return { title: 'Không tìm thấy nhóm sản phẩm', robots: { index: false } }
  const c = categoryById[nhom]
  const description = `${c.name} tại ${siteConfig.name}: ${c.hint.toLowerCase()}.${c.note ? ` ${c.note}.` : ''} Đặt online, Ngọc An xác nhận đơn qua điện thoại hoặc Zalo trước khi giao.`
  return {
    title: c.name,
    description,
    alternates: { canonical: categoryHref(c.id) },
    openGraph: { title: `${c.name} | ${siteConfig.name}`, description, images: [c.image] },
  }
}

/** params đọc trong <Suspense> (cacheComponents) */
export default function CategoryPage({ params }: PageProps<'/san-pham/nhom/[nhom]'>) {
  return (
    // Khung chờ không có chữ/H1 (tránh trang có 2 H1 "Sản phẩm" + tên nhóm trong HTML)
    <Suspense fallback={<div aria-hidden className="min-h-[15rem] bg-earth-deep sm:min-h-[18rem] lg:min-h-[22rem]" />}>
      <CategoryView params={params} />
    </Suspense>
  )
}

async function CategoryView({ params }: { params: PageProps<'/san-pham/nhom/[nhom]'>['params'] }) {
  const { nhom } = await params
  const { categoryById, isCategoryId } = await getCatalog()
  if (!isCategoryId(nhom)) notFound()
  const c = categoryById[nhom as CategoryId]
  return (
    <>
      <ProductsBanner title={c.name} image={c.image} crumb={c.name} />
      <Section tone="ivory" padding="pt-8 pb-16 lg:pt-10 lg:pb-26">
        <div className="container-x">
          {/* Fallback tĩnh (SEO / trước hydrate): sản phẩm của nhóm, chưa lọc thêm */}
          <Suspense fallback={<ListingLayout filters={{ ...EMPTY_FILTERS, nhom: c.id }} />}>
            <ProductListing nhom={c.id} />
          </Suspense>
        </div>
      </Section>
    </>
  )
}
