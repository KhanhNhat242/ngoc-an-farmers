import { cx } from '@/lib/format'

/**
 * Huy hiệu OCOP nhỏ ở góc ảnh – CHỈ render khi product.ocopCertified && category === 'nutrition'
 * (kiểm tra ở nơi gọi qua showOcop()).
 * REQUIREMENTS 9.2: nhỏ, nền đặc, viền trắng để nổi trên mọi màu ảnh, không hiệu ứng lấp lánh.
 * `sample` = OCOP đang bật để minh họa → hiện nhãn "Mẫu" nhìn thấy được.
 */
export default function OcopBadge({
  className,
  size = 'sm',
  sample = false,
}: {
  className?: string
  size?: 'sm' | 'md'
  sample?: boolean
}) {
  const label = sample ? 'Huy hiệu OCOP mẫu minh họa, chưa xác nhận' : 'Sản phẩm đạt chuẩn OCOP'
  return (
    <span className={cx('inline-flex flex-col items-center gap-1', className)}>
      <span
        className={cx(
          'inline-flex flex-col items-center justify-center gap-0.5 rounded-full border-2 border-white bg-earth-deep text-ivory shadow-[var(--shadow-soft)]',
          size === 'sm' ? 'h-12 w-12' : 'h-16 w-16',
        )}
        title={label}
        aria-label={label}
        role="img"
      >
        <svg viewBox="0 0 30 8" className={size === 'sm' ? 'w-6' : 'w-8'} aria-hidden>
          {[3, 15, 27].map((x) => (
            <path
              key={x}
              transform={`translate(${x - 3} 0)`}
              d="M3 0.4 3.8 2.6 6 2.7 4.3 4.1 4.9 6.4 3 5.1 1.1 6.4 1.7 4.1 0 2.7 2.2 2.6Z"
              fill="var(--color-sand)"
            />
          ))}
        </svg>
        <span className={cx('font-extrabold leading-none tracking-wide', size === 'sm' ? 'text-[0.75rem]' : 'text-[0.875rem]')}>
          OCOP
        </span>
      </span>
      {sample && (
        <span
          aria-hidden
          className="rounded-full border border-white bg-ivory px-2 py-0.5 text-[0.75rem] font-bold uppercase leading-none tracking-[0.08em] text-earth-deep shadow-[var(--shadow-soft)]"
        >
          Mẫu
        </span>
      )}
    </span>
  )
}

export const showOcop = (p: { ocopCertified: boolean; category: string }) =>
  p.ocopCertified && p.category === 'nutrition'
