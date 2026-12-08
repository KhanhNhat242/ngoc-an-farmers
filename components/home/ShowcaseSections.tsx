import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'
import { showcase, type ShowcaseRow } from '@/data/showcase'
import { getProductsByCategory, sortProducts } from '@/data/products'
import { filtersHref, EMPTY_FILTERS } from '@/lib/productFilters'
import { cx, nb } from '@/lib/format'
import type { CategoryId } from '@/types'
import { Section, SectionHeading, type Tone } from '@/components/common/Section'
import { IconArrowRight } from '@/components/common/Icons'
import ProductGrid from '@/components/product/ProductGrid'

type ToneProps = { tone: Tone; fadeFrom?: Tone }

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
 * Dải ô sản phẩm tượng trưng: mobile cuộn ngang (snap, ló ô kế tiếp), desktop xếp lưới 6 cột.
 * Ô cúng lễ / viếng không nảy (giọng thành kính) – nhận biết qua tên.
 */
function TileRow({ row, solemnWords = [] }: { row: ShowcaseRow; solemnWords?: string[] }) {
  return (
    <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 md:-mx-8 md:scroll-px-8 md:px-8 lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0">
      {row.tiles.map((t, i) => {
        const solemn = solemnWords.some((w) => t.name.toLowerCase().includes(w))
        return (
          <li
            key={t.name}
            data-reveal="up"
            style={{ '--reveal-delay': `${(i % 6) * 60}ms` } as CSSProperties}
            className="w-[42%] shrink-0 snap-start sm:w-[30%] md:w-[23%] lg:w-auto"
          >
            <Link href={t.href} className={cx('group block', solemn ? 'solemn' : 'lift-soft')}>
              <span className="relative block aspect-square overflow-hidden rounded-[var(--radius-card)] border border-line bg-cream">
                <Image src={t.src} alt={t.alt} fill sizes="(min-width: 1024px) 15vw, (min-width: 768px) 23vw, 42vw" className="zoom-soft object-cover" />
              </span>
              <span className="mt-2.5 block font-display text-[1rem] font-semibold leading-snug text-earth-deep [text-wrap:pretty] group-hover:text-terracotta-deep sm:text-[1.0625rem]">
                {nb(t.name)}
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

/** Một khối trang chủ cho một nhóm (dữ liệu ở data/showcase.ts) */
export function ShowcaseSection({ category, tone, fadeFrom, solemnWords }: ToneProps & { category: CategoryId; solemnWords?: string[] }) {
  const g = showcase(category)
  if (!g || g.rows.length === 0) return null
  const id = `sc-${category}`
  return (
    <Section tone={tone} fadeFrom={fadeFrom} aria-labelledby={id}>
      <div className="container-x">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-3 lg:mb-10">
          <SectionHeading title={g.title} lead={g.lead} id={id} className="mb-0!" />
          <MoreLink href={filtersHref({ ...EMPTY_FILTERS, nhom: category })}>Xem tất cả</MoreLink>
        </div>
        <div className="grid gap-10 lg:gap-12">
          {g.rows.map((r) => (
            <div key={r.title ?? 'row'}>
              {r.title && (
                <div className="mb-4 flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-[1.25rem] font-semibold text-earth-deep sm:text-[1.375rem]">{r.title}</h3>
                  <Link href={r.href} className="min-h-11 content-center text-[0.9375rem] font-medium text-terracotta-deep hover:underline">
                    Xem thêm
                  </Link>
                </div>
              )}
              <TileRow row={r} solemnWords={solemnWords} />
            </div>
          ))}
        </div>
        <p className="mt-6 text-[0.875rem] text-muted">Ảnh minh họa, sản phẩm thực tế thay đổi theo mùa.</p>
      </div>
    </Section>
  )
}

/** Sản phẩm thực dưỡng: dùng thẻ sản phẩm thật (có giá, biểu tượng chứng nhận) */
export function ThucDuongSection({ tone, fadeFrom }: ToneProps) {
  const list = sortProducts(getProductsByCategory('thuc-duong')).slice(0, 8)
  if (list.length === 0) return null
  return (
    <Section tone={tone} fadeFrom={fadeFrom} aria-labelledby="sc-thuc-duong">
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
