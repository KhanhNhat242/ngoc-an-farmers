import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'
import { SLOGANS } from '@/config/site'
import { categories } from '@/data/categories'
import { occasions } from '@/data/occasions'
import { getProductsByCategory, imageCropStyle, isSolemnProduct, products, sortProducts } from '@/data/products'
import { cx, formatPrice, nb } from '@/lib/format'
import type { CategoryId, Product } from '@/types'
import { Section, SectionHeading } from '@/components/common/Section'
import { IconArrowRight, IconHeart, IconHome, IconLeaf, OccasionIcon } from '@/components/common/Icons'
import ProductGrid from '@/components/product/ProductGrid'
import AddToCartButton from '@/components/product/AddToCartButton'

const delay = (i: number, step = 70) => ({ '--reveal-delay': `${i * step}ms` }) as CSSProperties

/** Liên kết phụ đặt cạnh tiêu đề section (thay cho nút to lặp lại cuối mỗi khối) */
function HeadingLink({ href, children }: { href: string; children: ReactNode }) {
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

/* ─────────────── 2. 7 nhóm sản phẩm – Bento ─────────────── */
/**
 * Bento 4 cột (lg) / 2 cột (mobile), đúng thứ tự 7 nhóm trong DOM.
 * Ô lớn cho hàng Việt / OCOP (Nutrition) và hàng nhà làm (REQUIREMENTS 3.2, 9.2).
 */
const BIG: Partial<Record<CategoryId, string>> = {
  nutrition: 'col-span-2 lg:row-span-2',
  'nha-ngoc-an': 'col-span-2',
}

export function CategoriesSection() {
  return (
    <Section id="nhom-san-pham" tone="ivory" aria-labelledby="cat-title" padding="pt-14 pb-16 lg:pt-20 lg:pb-26">
      <div className="container-x">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-3 lg:mb-10">
          <SectionHeading
            title="Bảy nhóm hàng, một chỗ đủ đầy"
            lead="Từ bó hoa, giỏ trái cây đến mâm lễ, cây xanh và đồ nhà làm."
            id="cat-title"
            className="mb-0!"
          />
          <HeadingLink href="/san-pham">{`Tất cả ${products.length} sản phẩm`}</HeadingLink>
        </div>

        <ul className="grid auto-rows-[11.5rem] grid-cols-2 gap-3 sm:auto-rows-[14rem] sm:gap-4 lg:grid-cols-4 lg:auto-rows-[15.5rem] lg:gap-5">
          {categories.map((c, i) => {
            const big = BIG[c.id]
            const solemn = c.id === 'qua-tang-mam-le'
            return (
              <li key={c.id} className={cx(big)} data-reveal="up" style={delay(i, 50)}>
                <Link
                  href={`/san-pham?nhom=${c.id}`}
                  className={cx(
                    'group relative flex h-full flex-col justify-end overflow-hidden rounded-[var(--radius-card)] bg-cream p-4 sm:p-5 lg:p-6',
                    solemn && 'solemn',
                  )}
                >
                  <Image
                    src={c.image}
                    alt=""
                    fill
                    sizes={big ? '(min-width: 1024px) 46vw, 100vw' : '(min-width: 1024px) 23vw, 50vw'}
                    className="zoom-soft object-cover"
                  />
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-3/4 bg-linear-to-t from-earth-deep/85 to-transparent" />
                  <span
                    className={cx(
                      'relative font-display font-semibold leading-tight text-ivory [text-wrap:balance]',
                      big ? 'text-[1.5rem] sm:text-[1.875rem] lg:text-[2.25rem]' : 'text-[1.0625rem] sm:text-[1.3rem]',
                    )}
                  >
                    {nb(c.name)}
                  </span>
                  <span className={cx('relative mt-1 text-[0.9375rem] leading-snug text-ivory/90', !big && 'hidden sm:block')}>
                    {nb(c.hint)}
                  </span>
                </Link>
              </li>
            )
          })}
          {/* Ô thứ 8 lấp lưới: lối tắt có ích thay vì ô trang trí */}
          <li data-reveal="up" style={delay(categories.length, 50)}>
            <Link
              href="/san-pham"
              className="group flex h-full flex-col justify-end rounded-[var(--radius-card)] border border-earth/20 bg-cream p-4 transition-colors duration-300 hover:border-earth sm:p-5 lg:p-6"
            >
              <span className="font-display text-[1.0625rem] font-semibold leading-tight text-earth-deep sm:text-[1.3rem]">
                {nb('Xem tất cả sản phẩm')}
              </span>
              <span className="mt-1 hidden text-[0.9375rem] text-earth sm:block">{nb('Lọc theo nhóm và dịp')}</span>
              <IconArrowRight className="mt-3 h-6 w-6 text-earth-deep transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </li>
        </ul>
      </div>
    </Section>
  )
}

/* ─────────────── 3. Chọn theo dịp ─────────────── */
/** Chia 2 nhóm có ý nghĩa thật: dịp tặng quà (giọng tươi) và dịp thờ cúng (giọng thành kính) */
export function OccasionsSection() {
  const gift = occasions.filter((o) => !o.solemn)
  const worship = occasions.filter((o) => o.solemn)
  const chip =
    'inline-flex min-h-12 items-center gap-2.5 rounded-full border bg-ivory py-2 pl-2 pr-5 text-[1rem] font-medium text-earth-deep transition-[border-color,background-color] duration-300'
  return (
    <Section tone="cream" fadeFrom="ivory" padding="py-14 lg:py-20" aria-labelledby="occ-title">
      <div className="container-x grid gap-8 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-16">
        <SectionHeading
          title="Chọn theo dịp"
          lead="Chạm một dịp để xem ngay những món hợp với dịp đó."
          id="occ-title"
          className="mb-0!"
        />
        <div className="grid gap-8 sm:grid-cols-[1fr_auto] sm:gap-12">
          <div data-reveal="up">
            <h3 className="mb-3 font-sans text-[0.9375rem] font-semibold text-earth">Dịp tặng quà</h3>
            <ul className="flex flex-wrap gap-2.5">
              {gift.map((o) => (
                <li key={o.id}>
                  <Link
                    href={`/san-pham?dip=${o.id}`}
                    className={cx(chip, 'border-earth/20 hover:border-earth hover:bg-sand-soft active:scale-[0.97]')}
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sand/40 text-earth">
                      <OccasionIcon id={o.id} className="h-[1.125rem] w-[1.125rem]" />
                    </span>
                    {o.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal="up" style={delay(1, 90)} className="solemn">
            <h3 className="mb-3 font-sans text-[0.9375rem] font-semibold text-earth">Dịp thờ cúng</h3>
            <ul className="flex flex-wrap gap-2.5 sm:flex-col">
              {worship.map((o) => (
                <li key={o.id}>
                  <Link href={`/san-pham?dip=${o.id}`} className={cx(chip, 'border-earth/40 hover:border-earth hover:bg-cream')}>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-earth/10 text-earth">
                      <OccasionIcon id={o.id} className="h-[1.125rem] w-[1.125rem]" />
                    </span>
                    {o.label}
                    <span className="text-[0.875rem] font-normal text-muted">· {o.note}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  )
}

/* ─────────────── 4. Hàng Việt nổi bật ─────────────── */
export function VietOcopSection() {
  const list = sortProducts(products.filter((p) => p.featured && !p.homemade)).slice(0, 8)
  return (
    <Section tone="ivory" fadeFrom="cream" padding="py-16 lg:py-24" aria-labelledby="ocop-title">
      <div className="container-x">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-3 lg:mb-10">
          <SectionHeading
            title="Hàng Việt nổi bật"
            lead={SLOGANS.ocop}
            id="ocop-title"
            className="mb-0!"
          />
          <HeadingLink href="/san-pham">Xem tất cả</HeadingLink>
        </div>
        <ProductGrid products={list} />
      </div>
    </Section>
  )
}

/* ─────────────── 5. Sản phẩm nhà Ngọc An ─────────────── */
function HomemadeTile({ p, i }: { p: Product; i: number }) {
  return (
    <li data-reveal="up" style={delay(i, 60)}>
      <article className={cx('card lift-soft group flex h-full flex-col overflow-hidden', isSolemnProduct(p) && 'solemn')}>
        <Link href={`/san-pham/${p.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-cream" tabIndex={-1} aria-hidden>
          <Image
            src={p.images[0]}
            alt=""
            fill
            sizes="(min-width: 1024px) 20vw, 48vw"
            className="zoom-soft object-cover"
            style={imageCropStyle(p)}
          />
        </Link>
        <div className="flex flex-1 flex-col gap-2 p-3.5 sm:p-4">
          <Link
            href={`/san-pham/${p.slug}`}
            className="font-display text-[1rem] font-semibold leading-snug text-earth-deep [text-wrap:pretty] hover:text-terracotta-deep sm:text-[1.1rem]"
          >
            {nb(p.name)}
          </Link>
          <div className="mt-auto flex items-end justify-between gap-2">
            <span className="text-[0.9375rem] font-bold leading-tight text-earth-deep sm:text-base">
              {formatPrice(p.price)}
              <span className="block text-[0.8125rem] font-normal text-muted">/ {p.unit}</span>
            </span>
            <AddToCartButton slug={p.slug} name={p.name} label="Thêm" compact iconOnly />
          </div>
        </div>
      </article>
    </li>
  )
}

export function HomemadeSection() {
  const list = getProductsByCategory('nha-ngoc-an')
  return (
    <Section tone="cream" fadeFrom="ivory" aria-labelledby="home-title">
      <div className="container-x grid gap-8 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            eyebrow="Nhà Ngọc An làm"
            title={SLOGANS.tuoiMoi}
            lead="Nước ép, yaourt, bowl trái cây và bánh bò làm từ trái cây Việt theo công thức gia đình, không chất bảo quản."
            id="home-title"
            className="mb-6!"
          />
          <Link href="/san-pham?nhom=nha-ngoc-an" className="btn btn-primary" data-reveal="up">
            Đặt món nhà làm <IconArrowRight className="h-5 w-5" />
          </Link>
        </div>

        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:gap-5">
          {list.map((p, i) => (
            <HomemadeTile key={p.id} p={p} i={i} />
          ))}
          <li data-reveal="up" style={delay(list.length, 60)}>
            <Link
              href="/san-pham?nhom=nha-ngoc-an"
              className="group flex h-full min-h-[12rem] flex-col justify-end rounded-[var(--radius-card)] border border-earth/20 p-4 transition-colors duration-300 hover:border-earth sm:p-5"
            >
              <span className="font-display text-[1.0625rem] font-semibold leading-tight text-earth-deep sm:text-[1.2rem]">
                {nb('Xem tất cả món nhà làm')}
              </span>
              <IconArrowRight className="mt-3 h-6 w-6 text-earth-deep transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </li>
        </ul>
      </div>
    </Section>
  )
}

/* ─────────────── 6. Quà tặng & Mâm lễ ─────────────── */
const SERVICES = [
  {
    slogan: SLOGANS.yeuThuong,
    label: 'Quà tặng',
    image: '/images/photos/gift-box.webp',
    alt: 'Hộp quà nông sản Việt lót rơm thắt nơ cam',
    text: 'Giỏ trái cây, hộp quà nông sản Việt và bó hoa tươi chuẩn bị theo dịp, kèm thiệp ghi đúng lời bạn nhắn.',
    tags: ['Sinh nhật', 'Chúc mừng', '20/11', '8/3'],
    href: '/san-pham?nhom=qua-tang-mam-le&dip=chuc-mung',
    cta: 'Chọn quà tặng',
    solemn: false,
  },
  {
    slogan: SLOGANS.leNghi,
    label: 'Mâm lễ',
    image: '/images/photos/mam-ngu-qua.webp',
    alt: 'Mâm ngũ quả trên bàn thờ bên bình hoa cúc vàng',
    text: 'Mâm ngũ quả, mâm lễ hoa – trái cây cho ngày rằm, mùng một, đám giỗ, xếp theo lễ nghi truyền thống và giao theo ngày giờ bạn chọn.',
    tags: ['Cúng lễ', 'Đám giỗ', 'Rằm', 'Lễ Tết'],
    href: '/san-pham?nhom=qua-tang-mam-le&dip=cung-le',
    cta: 'Đặt mâm lễ',
    solemn: true,
  },
] as const

export function GiftsSection() {
  return (
    <Section tone="ivory" fadeFrom="cream" aria-labelledby="gift-title">
      <div className="container-x">
        <SectionHeading title="Quà biếu và mâm lễ" id="gift-title" />
        <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
          {SERVICES.map((s, i) => (
            /* Mâm lễ: giọng thành kính – nền kem trơn, nâu đất, không nảy */
            <article
              key={s.label}
              data-reveal="up"
              style={delay(i, 90)}
              className={cx(
                'group flex flex-col overflow-hidden rounded-[var(--radius-card)] border',
                s.solemn ? 'solemn border-earth/20 bg-cream' : 'lift-soft border-line bg-ivory',
              )}
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image src={s.image} alt={s.alt} fill sizes="(min-width: 768px) 46vw, 100vw" className="zoom-soft object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <p className="text-[0.9375rem] font-semibold text-earth">{s.label}</p>
                <h3 className="mt-1 text-[1.4rem] font-semibold italic leading-snug sm:text-[1.65rem]">{nb(s.slogan)}</h3>
                <p className="mt-3 max-w-[36rem] leading-relaxed text-earth">{nb(s.text)}</p>
                <p className="mt-4 text-[0.9375rem] text-muted">{s.tags.join(' · ')}</p>
                <div className="mt-auto pt-7">
                  <Link href={s.href} className={cx('btn', s.solemn ? 'btn-earth' : 'btn-primary')}>
                    {s.cta} <IconArrowRight className="h-5 w-5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </Section>
  )
}

/* ─────────────── 7. Câu chuyện & 3 USP ─────────────── */
export const USPS: { icon: ReactNode; title: string; text: string }[] = [
  {
    icon: <IconLeaf className="h-6 w-6" />,
    title: 'Ưu tiên hàng Việt & OCOP',
    text: 'Tuyển chọn đặc sản OCOP, nông sản đạt chuẩn xuất khẩu, canh tác sạch – không chạy theo hàng nhập khẩu.',
  },
  {
    icon: <IconHome className="h-6 w-6" />,
    title: 'Một điểm đến đủ đầy',
    text: 'Hoa tươi, trái cây, quà tặng, mâm lễ, cây xanh đủ đầy ở một chỗ, đặt một lần là xong.',
  },
  {
    icon: <IconHeart className="h-6 w-6" />,
    title: 'Đồ nhà làm mỗi ngày',
    text: 'Nước ép, sinh tố, bánh bò, yaourt do chính Ngọc An làm mới mỗi ngày, vị lành tự nhiên.',
  },
]

/** 3 USP dạng cột chữ có đường kẻ – không dùng thẻ icon tròn đều nhau */
export function UspList({ className }: { className?: string }) {
  return (
    <ol className={cx('grid gap-x-10 gap-y-8 border-t border-earth/20 pt-8 md:grid-cols-3', className)}>
      {USPS.map((u, i) => (
        <li key={u.title} data-reveal="up" style={delay(i, 90)}>
          <h3 className="flex items-center gap-2.5 font-display text-[1.25rem] font-semibold sm:text-[1.375rem]">
            <span className="text-earth" aria-hidden>
              {u.icon}
            </span>
            {nb(u.title)}
          </h3>
          <p className="mt-2 max-w-[28rem] leading-relaxed text-earth">{nb(u.text)}</p>
        </li>
      ))}
    </ol>
  )
}

export function StorySection() {
  return (
    <Section tone="sand" fadeFrom="ivory" padding="py-16 lg:py-24" aria-labelledby="story-title">
      <div className="container-x">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16 xl:gap-20">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] lg:aspect-[5/4]" data-reveal="up">
            <Image
              src="/images/photos/about-farmer.webp"
              alt="Đôi tay người nông dân Việt ôm giỏ nông sản vừa thu hoạch"
              fill
              sizes="(min-width: 1024px) 46vw, 100vw"
              className="reveal-zoom object-cover"
            />
          </div>

          <div>
            <SectionHeading
              eyebrow="Câu chuyện Ngọc An"
              title="Người Việt thưởng thức sản phẩm Việt"
              lead="Ngọc An bắt đầu từ một mong muốn giản dị: mỗi trái cây, bó hoa, món quà đến tay khách đều là hàng Việt tuyển chọn tận tâm."
              id="story-title"
              className="mb-6!"
            />
            <Link href="/gioi-thieu" className="btn btn-outline" data-reveal="up">
              Đọc câu chuyện Ngọc An <IconArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>

        <UspList className="mt-14 lg:mt-20" />
      </div>
    </Section>
  )
}
