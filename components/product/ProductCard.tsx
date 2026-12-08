import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import type { Product } from '@/types'
import { categoryById } from '@/data/categories'
import { imageCropStyle, isSolemnProduct } from '@/data/products'
import { siteConfig } from '@/config/site'
import { cx, nb, priceText } from '@/lib/format'
import { IconZalo } from '@/components/common/Icons'
import AddToCartButton from './AddToCartButton'
import CertBadges, { hasCertLogo, showCerts } from './CertBadges'

export const originLabel = (p: Product) =>
  p.homemade ? 'Nhà làm' : p.origin === 'xuat-khau' ? 'Chuẩn xuất khẩu' : p.origin === 'viet' ? 'Hàng Việt' : null

/** Nhãn trên thẻ: chỉ hiện khi phân biệt được món. Bỏ nhãn "Chuẩn xuất khẩu" theo yêu cầu khách 08/12 (đã có trong tên / chứng nhận) */
const cardTag = (p: Product) => (p.homemade ? 'Nhà làm' : null)

export default function ProductCard({
  product: p,
  index = 0,
  className,
  reveal = true,
}: {
  product: Product
  index?: number
  className?: string
  /** Tắt hiệu ứng hiện dần khi thẻ nằm trong dải cuộn ngang (thẻ ngoài khung sẽ bị trống khi vuốt tới) */
  reveal?: boolean
}) {
  const href = `/san-pham/${p.slug}`
  const tag = cardTag(p)
  const solemn = isSolemnProduct(p)
  // Thẻ chỉ hiện chứng nhận có logo (bỏ tag chữ "Xuất khẩu", "Phát thải thấp" – khách yêu cầu 08/12); trang chi tiết vẫn hiện đủ
  const certs = showCerts(p) ? p.certs!.filter(hasCertLogo) : []
  return (
    <article
      // RevealObserver có thể gắn .is-revealed trước khi khối client (ProductListing) hydrate xong → bỏ qua lệch className
      suppressHydrationWarning
      data-reveal={reveal ? 'up' : undefined}
      style={reveal ? ({ '--reveal-delay': `${(index % 4) * 80}ms` } as CSSProperties) : undefined}
      className={cx(
        'card lift-soft group flex h-full flex-col overflow-hidden',
        solemn && 'solemn',
        className,
      )}
    >
      <Link href={href} className="relative block aspect-square overflow-hidden bg-cream" tabIndex={-1} aria-hidden>
        <Image
          src={p.images[0]}
          alt=""
          fill
          sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 48vw"
          className="zoom-soft object-cover"
          style={imageCropStyle(p)}
        />
        {tag && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-ivory/90 px-2.5 py-1 text-[0.75rem] font-semibold text-earth-deep backdrop-blur sm:left-3 sm:top-3 sm:text-[0.8125rem]">
            {tag}
          </span>
        )}
        {certs.length > 0 && (
          <CertBadges certs={certs} sample={p.certSample} logo sampleTag={false} className="absolute right-2.5 top-2.5 sm:right-3 sm:top-3" />
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <p className="mb-1 truncate text-[0.875rem] text-muted">
          {categoryById[p.category].name}
        </p>
        <h3 className="font-display text-[1rem] font-semibold leading-snug [text-wrap:pretty] sm:text-[1.15rem]">
          <Link href={href} className="transition-colors hover:text-terracotta-deep">
            {nb(p.name)}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-[0.9375rem] leading-relaxed text-muted sm:line-clamp-2 sm:text-base">
          {nb(p.short)}
        </p>
        <div className="mt-auto pt-4 [&>p]:mb-3">
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span
              className={
                p.price === null
                  ? 'text-[0.9375rem] font-medium text-earth'
                  : 'text-[1.05rem] font-bold text-earth-deep sm:text-[1.2rem]'
              }
            >
              {priceText(p.price)}
            </span>
            {p.price !== null && <span className="text-[0.8125rem] text-muted">/ {p.unit}</span>}
          </p>
          {p.price !== null ? (
            <AddToCartButton slug={p.slug} name={p.name} compact className="w-full" />
          ) : (
            // Chưa có giá → hỏi giá qua Zalo, không cho thêm giỏ (tổng tạm tính sẽ sai)
            <a
              href={siteConfig.links.zalo}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Hỏi giá ${p.name} qua Zalo`}
              className="btn btn-outline min-h-11! w-full gap-1.5! px-3.5! py-2! text-[0.9375rem]!"
            >
              <IconZalo className="h-5 w-5" /> Hỏi giá
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
