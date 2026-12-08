import type { CSSProperties } from 'react'
import type { Product } from '@/types'
import { cx, priceText } from '@/lib/format'
import { occasionById } from '@/data/occasions'
import { imageCropStyle, isSolemnProduct } from '@/data/products'
import ProductCard from './ProductCard'
import FramedCard from './FramedCard'
import CertBadges, { showCerts } from './CertBadges'

/** Dải đáy ảnh của thẻ khung: chỉ khi phân biệt được món (không lặp "Hàng Việt" trên mọi thẻ) */
const bandOf = (p: Product) => (p.homemade ? 'Nhà làm' : p.origin === 'xuat-khau' ? 'Chuẩn xuất khẩu' : undefined)

/**
 * Thẻ khung (trang chủ) cho một sản phẩm thật: giá + đơn vị ở cột phải, dịp làm chip.
 * simple: chỉ tên + "Xem" (không giá, không chip) – khối Sản phẩm thực dưỡng theo yêu cầu khách.
 */
export function FramedProductCard({ product: p, index = 0, simple = false }: { product: Product; index?: number; simple?: boolean }) {
  // Khối Sản phẩm thực dưỡng: bỏ tag "Xuất khẩu" ở góc ảnh (khách yêu cầu 08/12 – đã có trong tên món)
  const certs = showCerts(p) ? p.certs!.filter((c) => !simple || c !== 'xuat-khau') : []
  return (
    <FramedCard
      href={`/san-pham/${p.slug}`}
      src={p.images[0]}
      alt={p.name}
      imageStyle={imageCropStyle(p)}
      sizes="(min-width: 1280px) 24vw, (min-width: 1024px) 31vw, (min-width: 640px) 45vw, 78vw"
      title={p.name}
      chips={simple ? [] : p.occasions.map((o) => occasionById[o].label)}
      band={bandOf(p)}
      corner={certs.length ? <CertBadges certs={certs} sample={p.certSample} logo={simple} sampleTag={!simple} /> : undefined}
      solemn={isSolemnProduct(p)}
      revealed="up"
      style={{ '--reveal-delay': `${(index % 4) * 80}ms` } as CSSProperties}
      price={
        simple ? undefined : p.price === null ? (
          <span className="text-[0.875rem] font-medium leading-tight text-ivory">
            Liên hệ
            <br />
            báo giá
          </span>
        ) : (
          <span className="leading-tight">
            <span className="block font-display text-[1.25rem] font-bold text-ivory sm:text-[1.375rem]">{priceText(p.price)}</span>
            <span className="text-[0.75rem] text-ivory/75">/ {p.unit}</span>
          </span>
        )
      }
    />
  )
}

/**
 * Lưới sản phẩm: 2 cột mobile (gap 16) → 3 cột tablet → 4 cột desktop (gap 24–28).
 * layout="sidebar" (trang /san-pham có cột lọc bên trái): 2 → 3 cột, 4 cột từ 1536px.
 * card="framed" (trang chủ): thẻ khung theo mẫu khách; mobile/tablet cuộn ngang, desktop 3 → 4 cột.
 * card="framed-simple": thẻ khung không giá, không chip.
 * "Giá tham khảo" ghi 1 lần cho cả lưới thay vì lặp trên từng thẻ (REQUIREMENTS Q6).
 */
export default function ProductGrid({
  products,
  className,
  layout = 'full',
  card = 'default',
}: {
  products: Product[]
  className?: string
  layout?: 'full' | 'sidebar'
  card?: 'default' | 'framed' | 'framed-simple'
}) {
  if (card === 'framed' || card === 'framed-simple') {
    return (
      <ul
        className={cx(
          'no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 md:-mx-8 md:scroll-px-8 md:px-8 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0 xl:grid-cols-4',
          className,
        )}
      >
        {products.map((p, i) => (
          <li key={p.id} className="w-[78%] shrink-0 snap-start sm:w-[45%] lg:w-auto">
            <FramedProductCard product={p} index={i} simple={card === 'framed-simple'} />
          </li>
        ))}
      </ul>
    )
  }
  return (
    <div className={className}>
      <div
        className={cx(
          'grid grid-cols-2 gap-4 md:grid-cols-3',
          layout === 'full' ? 'lg:grid-cols-4 lg:gap-6 xl:gap-7' : 'lg:gap-5 xl:gap-6 2xl:grid-cols-4',
        )}
      >
        {products.map((p, i) => (
          <ProductCard key={p.id} product={p} index={i} />
        ))}
      </div>
    </div>
  )
}
