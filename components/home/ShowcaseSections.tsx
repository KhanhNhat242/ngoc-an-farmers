import Link from 'next/link'
import type { ReactNode } from 'react'
import { showcase, SHOWCASE_MAX_TILES } from '@/data/showcase'
import { getProductsByCategory, getShowcaseProducts, products, sortProducts } from '@/data/products'
import ProductCard from '@/components/product/ProductCard'
import { categoryById } from '@/data/categories'
import { filtersHref, EMPTY_FILTERS } from '@/lib/productFilters'
import type { CategoryId } from '@/types'
import { Section, SectionHeading, type Tone } from '@/components/common/Section'
import { IconArrowRight } from '@/components/common/Icons'
import ProductGrid from '@/components/product/ProductGrid'

type ToneProps = { tone: Tone; fadeFrom?: Tone }

/** Khối sản phẩm trang chủ xếp liền nhau → padding gọn 48 / 64 (mặc định 64 / 104 cộng dồn thành khoảng trống thừa) */
export const PRODUCT_BLOCK_PADDING = 'py-12 lg:py-16'

function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex min-h-11 items-center gap-2 font-semibold text-earth-deep underline decoration-earth/30 underline-offset-[6px] transition-colors hover:decoration-earth"
    >
      {children}
      <IconArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5" />
    </Link>
  )
}

/**
 * Một khối trang chủ cho một nhóm: thẻ SẢN PHẨM THẬT (cùng thẻ trang /san-pham), lấy qua getShowcaseProducts()
 * – bật demo nội bộ thì là sản phẩm từ 4 file JSON. Tiêu đề + đoạn dẫn lấy từ data/showcase.ts.
 * splitBySub: chia dải theo nhóm con (vd. trái cây trong nước / nhập khẩu), mỗi dải tối đa maxTiles thẻ.
 */
export function ShowcaseSection({
  category,
  tone,
  fadeFrom,
  maxTiles = SHOWCASE_MAX_TILES,
  splitBySub = false,
}: ToneProps & {
  category: CategoryId
  /** Số thẻ tối đa mỗi dải (mặc định SHOWCASE_MAX_TILES = 8) */
  maxTiles?: number
  splitBySub?: boolean
}) {
  const g = showcase(category)
  const list = getShowcaseProducts(category)
  if (!g || list.length === 0) return null
  const rows = splitBySub
    ? (categoryById[category].subs ?? [])
        .map((sc) => ({
          title: sc.name,
          items: list.filter((p) => p.sub === sc.id).slice(0, maxTiles),
        }))
        .filter((r) => r.items.length > 0)
    : [{ title: undefined, items: list.slice(0, maxTiles) }]
  const id = `sc-${category}`
  return (
    <Section tone={tone} fadeFrom={fadeFrom} padding={PRODUCT_BLOCK_PADDING} aria-labelledby={id}>
      <div className="container-x">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-3 lg:mb-10">
          <SectionHeading title={g.title} lead={g.lead} id={id} className="mb-0!" />
          <MoreLink href={filtersHref({ ...EMPTY_FILTERS, nhom: category })}>Xem tất cả</MoreLink>
        </div>
        <div className="grid gap-10 lg:gap-12">
          {rows.map((r) => (
            <div key={r.title ?? 'row'}>
              {/* Khách yêu cầu 08/12: bỏ nút "Xem thêm" ở tiêu đề dải – xem đủ qua "Xem tất cả" của khối */}
              {r.title && (
                <h3 className="mb-4 font-display text-[1.25rem] font-semibold text-earth-deep sm:text-[1.375rem]">{r.title}</h3>
              )}
              <ProductGrid products={r.items} />
            </div>
          ))}
        </div>
      </div>
    </Section>
  )
}

/**
 * Sản phẩm đặc trưng (`signature: true`, public/signature.json → data/demoProducts.ts) – ngay dưới khối 6 nhóm (khách yêu cầu 08/12). Nền vàng cát để tách khỏi khối nhóm (ivory)
 * và khối Hoa tươi (cream). Tắt demo → không có sản phẩm → khối tự ẩn.
 */
export function SignatureSection({ fadeFrom }: { fadeFrom?: Tone }) {
  const list = products.filter((p) => p.signature)
  if (list.length === 0) return null
  return (
    <Section tone="sand" fadeFrom={fadeFrom} padding={PRODUCT_BLOCK_PADDING} aria-labelledby="sc-signature">
      <div className="container-x">
        <SectionHeading
          title="Sản phẩm đặc trưng"
          lead="Gạo ST25 và tỏi đen – hai món Ngọc An chọn giới thiệu."
          id="sc-signature"
          align="center"
        />
        {/* Căn giữa theo chiều ngang (khách yêu cầu 08/12) */}
        <div className="mx-auto grid max-w-[56rem] grid-cols-2 gap-4 lg:gap-6 xl:gap-7">
          {list.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </div>
    </Section>
  )
}

/** Sản phẩm thực dưỡng: dùng thẻ sản phẩm thật như trang /san-pham (có giá, logo chứng nhận, Thêm vào giỏ) */
export function ThucDuongSection({ tone, fadeFrom }: ToneProps) {
  // Khách yêu cầu (08/12): không đưa "Chuối già vùng trồng phát thải thấp" lên khối này (vẫn có ở /san-pham)
  const hidden = new Set(['chuoi-gia-phat-thai-thap'])
  const list = sortProducts(getProductsByCategory('thuc-duong').filter((p) => !hidden.has(p.slug))).slice(0, 8)
  if (list.length === 0) return null
  return (
    <Section tone={tone} fadeFrom={fadeFrom} padding={PRODUCT_BLOCK_PADDING} aria-labelledby="sc-thuc-duong">
      <div className="container-x">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-3 lg:mb-10">
          <SectionHeading
            title="Sản phẩm thực dưỡng"
            lead="Nông sản Việt kèm biểu tượng OCOP, VietGAP, GlobalGAP, chuẩn xuất khẩu, phát thải thấp."
            id="sc-thuc-duong"
            className="mb-0!"
          />
          <MoreLink href={filtersHref({ ...EMPTY_FILTERS, nhom: 'thuc-duong' })}>Xem tất cả</MoreLink>
        </div>
        <ProductGrid products={list} />
      </div>
    </Section>
  )
}
