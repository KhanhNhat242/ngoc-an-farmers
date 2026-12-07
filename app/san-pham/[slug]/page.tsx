import type { Metadata } from 'next'
import type { CSSProperties, ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { SLOGANS, siteConfig } from '@/config/site'
import { categoryById } from '@/data/categories'
import { occasionById } from '@/data/occasions'
import { getProductBySlug, getProductsByCategory, imageCropStyle, products, sortProducts } from '@/data/products'
import { formatPrice, nb } from '@/lib/format'
import { Section, SectionHeading } from '@/components/common/Section'
import BrandIcon from '@/components/common/BrandIcon'
import { IconCalendar, IconCard, IconLeaf, IconZalo } from '@/components/common/Icons'
import ProductGrid from '@/components/product/ProductGrid'
import OcopBadge, { showOcop } from '@/components/product/OcopBadge'
import { originLabel } from '@/components/product/ProductCard'
import BuyBox from '@/components/product/BuyBox'

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps<'/san-pham/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const p = getProductBySlug(slug)
  if (!p) return { title: 'Không tìm thấy sản phẩm' }
  return {
    title: p.name,
    description: p.short,
    openGraph: { images: [p.images[0]] },
  }
}

export default async function ProductDetailPage({ params }: PageProps<'/san-pham/[slug]'>) {
  const { slug } = await params
  const p = getProductBySlug(slug)
  if (!p) notFound()

  const cat = categoryById[p.category]
  const slogan = SLOGANS[cat.slogan]
  const tag = originLabel(p)
  const related = sortProducts(getProductsByCategory(p.category).filter((x) => x.id !== p.id)).slice(0, 4)
  const more =
    related.length < 4
      ? sortProducts(products.filter((x) => x.id !== p.id && x.category !== p.category && x.featured)).slice(
          0,
          4 - related.length,
        )
      : []

  return (
    <>
      <section className="bg-cream">
        <div className="container-x pb-14 pt-6 lg:pb-22 lg:pt-8">
          <nav aria-label="Đường dẫn" className="mb-6 text-[0.9375rem] text-muted lg:mb-8">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li><Link href="/" className="hover:text-terracotta-deep">Trang chủ</Link></li>
              <li aria-hidden>/</li>
              <li><Link href="/san-pham" className="hover:text-terracotta-deep">Sản phẩm</Link></li>
              <li aria-hidden>/</li>
              <li>
                <Link href={`/san-pham?nhom=${cat.id}`} className="hover:text-terracotta-deep">{cat.name}</Link>
              </li>
            </ol>
          </nav>

          <div className="grid gap-8 lg:grid-cols-2 lg:gap-14 xl:gap-20">
            {/* Ảnh lớn */}
            <div className="hero-in relative">
              <div className="relative aspect-square overflow-hidden rounded-[var(--radius-card)] border border-line bg-ivory shadow-[var(--shadow-lift)] lg:rounded-[1.5rem]">
                <Image
                  src={p.images[0]}
                  alt={`${p.name} – ảnh minh họa`}
                  fill
                  preload
                  sizes="(min-width: 1024px) 46vw, 100vw"
                  className="object-cover"
                  style={imageCropStyle(p)}
                />
                {showOcop(p) && <OcopBadge size="md" sample={p.ocopSample} className="absolute right-4 top-4" />}
              </div>
              <p className="mt-3 text-center text-[0.8125rem] italic text-muted">Ảnh minh họa – sản phẩm thực tế có thể khác theo mùa.</p>
            </div>

            {/* Thông tin */}
            <div className="hero-in lg:py-4" style={{ '--d': '120ms' } as CSSProperties}>
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <Link
                  href={`/san-pham?nhom=${cat.id}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ivory px-3.5 py-1.5 text-[0.875rem] font-semibold text-earth-deep ring-1 ring-earth/35 transition-shadow hover:ring-earth"
                >
                  <BrandIcon icon={cat.icon} className="h-5 w-5" />
                  {cat.name}
                </Link>
                {tag && (
                  <span className="rounded-full bg-sand/35 px-3 py-1.5 text-[0.875rem] font-semibold text-earth-deep">{tag}</span>
                )}
              </div>

              <h1 className="text-[2rem] font-semibold leading-[1.15] sm:text-[2.5rem] lg:text-[2.875rem]">{nb(p.name)}</h1>
              <p className="mt-3 font-display text-[1.1rem] italic text-terracotta-deep sm:text-[1.2rem]">“{nb(slogan)}”</p>

              <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-[1.9rem] font-bold text-earth-deep">{formatPrice(p.price)}</span>
                <span className="text-muted">/ {p.unit}</span>
                <span className="rounded-full bg-ivory px-2.5 py-1 text-[0.8125rem] italic text-muted ring-1 ring-line">Giá tham khảo</span>
              </div>
              {showOcop(p) && p.ocopSample && (
                <p className="mt-3 inline-flex rounded-xl bg-sand-soft px-3.5 py-2 text-[0.9375rem] text-earth">
                  {nb('Huy hiệu OCOP trên ảnh là mẫu minh họa, chưa phải chứng nhận thật.')}
                </p>
              )}

              <p className="mt-5 max-w-[38rem] leading-relaxed text-ink/90">{nb(p.description)}</p>

              <BuyBox slug={p.slug} name={p.name} />

              <a
                href={siteConfig.links.zalo}
                target="_blank"
                rel="noopener noreferrer"
                className="btn mt-3 w-full border-[1.5px] border-[#0068FF] text-[#0057D6] hover:bg-[#0068FF] hover:text-white hover:[--zalo-text:#0068FF] sm:w-auto"
              >
                <IconZalo className="h-6 w-6" /> Đặt nhanh qua Zalo
              </a>

              {/* Nguồn gốc & dịch vụ */}
              <dl className="mt-8 grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
                <Info icon={<IconLeaf className="h-5 w-5" />} title="Nguồn gốc" text={p.originNote} wide />
                <Info icon={<IconCalendar className="h-5 w-5" />} title="Giao theo hẹn" text="Chọn ngày, khung giờ giao khi đặt hàng." />
                <Info icon={<IconCard className="h-5 w-5" />} title="Thiệp & lời nhắn" text="Ghi lời chúc, Ngọc An viết thiệp kèm theo." />
              </dl>

              {p.occasions.length > 0 && (
                <div className="mt-6">
                  <p className="eyebrow mb-3">Phù hợp dịp</p>
                  <ul className="flex flex-wrap gap-2">
                    {p.occasions.map((o) => (
                      <li key={o}>
                        <Link
                          href={`/san-pham?dip=${o}`}
                          className="inline-flex min-h-11 items-center rounded-full border border-earth/35 bg-ivory px-4 py-1.5 text-[0.9375rem] font-medium text-earth-deep transition-colors duration-300 hover:border-earth hover:bg-sand-soft"
                        >
                          {occasionById[o].label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <Section tone="ivory" fadeFrom="cream">
        <div className="container-x">
          <SectionHeading eyebrow="Có thể bạn cũng thích" title={`Thêm lựa chọn nhóm ${cat.name}`} />
          <ProductGrid products={[...related, ...more]} />
          <div className="mt-10 text-center">
            <Link href={`/san-pham?nhom=${cat.id}`} className="btn btn-outline">
              Xem cả nhóm {cat.name}
            </Link>
          </div>
        </div>
      </Section>
    </>
  )
}

function Info({ icon, title, text, wide }: { icon: ReactNode; title: string; text: string; wide?: boolean }) {
  return (
    <div className={wide ? 'sm:col-span-2' : undefined}>
      <dt className="flex items-center gap-2 text-[0.9rem] font-semibold text-earth-deep">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sand/35 text-earth">{icon}</span>
        {title}
      </dt>
      <dd className="mt-1.5 pl-10 text-[0.9rem] leading-relaxed text-muted">{nb(text)}</dd>
    </div>
  )
}
