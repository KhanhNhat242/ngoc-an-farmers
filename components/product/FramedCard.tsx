import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'
import { cx, nb } from '@/lib/format'
import { IconArrowUpRight } from '@/components/common/Icons'

/**
 * Thẻ "khung" ở trang chủ (theo ảnh mẫu khách gửi): khung nâu đất bo tròn, ảnh bo bên trong,
 * dải chữ ở đáy ảnh (chỉ khi có thông tin riêng của món), phần dưới gồm tên + chip | vạch ngăn | giá + "Xem".
 * Màu khung dùng nâu đất thay xanh lá của mẫu (AGENTS.md §5: không màu xanh lạnh).
 * Cả thẻ là một link → không lồng nút bấm khác bên trong.
 */
export default function FramedCard({
  href,
  src,
  alt,
  imageStyle,
  sizes,
  title,
  chips = [],
  band,
  corner,
  price,
  action = 'Xem',
  solemn = false,
  className,
  style,
  revealed,
}: {
  href: string
  src: string
  alt: string
  imageStyle?: CSSProperties
  sizes: string
  title: string
  /** Chip nhỏ dưới tên (vd. dịp) – tối đa 2 */
  chips?: string[]
  /** Dải chữ đáy ảnh – chỉ dùng cho thông tin riêng từng món, không lặp một nhãn chung trên mọi thẻ */
  band?: string
  /** Phần tử góc phải trên ảnh (vd. biểu tượng chứng nhận) */
  corner?: ReactNode
  /** Cột phải: giá (bỏ trống với ô tượng trưng không có giá) */
  price?: ReactNode
  action?: string
  solemn?: boolean
  className?: string
  style?: CSSProperties
  /** data-reveal: hiệu ứng hiện dần */
  revealed?: 'up'
}) {
  return (
    <Link
      href={href}
      data-reveal={revealed}
      suppressHydrationWarning
      style={style}
      className={cx(
        'group flex h-full flex-col rounded-[1.75rem] bg-earth-deep p-2 text-ivory',
        solemn ? 'solemn' : 'lift-soft',
        className,
      )}
    >
      <span className="relative block aspect-square overflow-hidden rounded-[1.25rem] bg-cream">
        <Image src={src} alt={alt} fill sizes={sizes} className="zoom-soft object-cover" style={imageStyle} />
        {corner && <span className="absolute right-2.5 top-2.5">{corner}</span>}
        {band && (
          <span className="absolute inset-x-0 bottom-0 bg-earth/90 px-3 py-1.5 text-center text-[0.75rem] font-medium tracking-wide text-ivory">
            {band}
          </span>
        )}
      </span>

      <span className="flex flex-1 items-stretch gap-3 px-2.5 pb-2 pt-3 sm:px-3">
        <span className="flex min-w-0 flex-1 flex-col justify-center gap-2">
          <span className="font-display text-[1.0625rem] font-semibold leading-snug text-ivory [text-wrap:pretty] sm:text-[1.125rem]">
            {nb(title)}
          </span>
          {chips.length > 0 && (
            <span className="flex flex-wrap gap-1.5">
              {chips.slice(0, 2).map((c) => (
                <span key={c} className="rounded-full bg-ivory/12 px-2.5 py-1 text-[0.75rem] leading-none text-ivory/90">
                  {c}
                </span>
              ))}
            </span>
          )}
        </span>

        <span aria-hidden className="w-px shrink-0 bg-ivory/20" />

        <span className="flex shrink-0 flex-col items-end justify-center gap-1.5 text-right">
          {price}
          <span className="inline-flex min-h-6 items-center gap-1 text-[0.875rem] font-medium text-ivory/90 underline decoration-ivory/30 underline-offset-4 transition-colors group-hover:decoration-ivory">
            {action}
            <IconArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </span>
      </span>
    </Link>
  )
}
