import { cx } from '@/lib/format'
import type { CertId, Product } from '@/types'

export const CERT_LABELS: Record<CertId, string> = {
  ocop: 'OCOP',
  vietgap: 'VietGAP',
  globalgap: 'GlobalGAP',
  'xuat-khau': 'Xuất khẩu',
  'phat-thai-thap': 'Phát thải thấp',
}

/**
 * Biểu tượng chứng nhận ở góc ảnh – CHỈ cho nhóm "Sản phẩm thực dưỡng" và chỉ khi sản phẩm có `certs`
 * (kiểm tra qua showCerts()). REQUIREMENTS 9.2: nhỏ, nền nâu đất đặc, viền trắng, không lấp lánh.
 * `sample` = chứng nhận bật để minh họa (chưa xác nhận thật) → hiện nhãn "Mẫu" nhìn thấy được.
 */
export default function CertBadges({
  certs,
  sample = false,
  size = 'sm',
  className,
}: {
  certs: CertId[]
  sample?: boolean
  size?: 'sm' | 'md'
  className?: string
}) {
  const names = certs.map((c) => CERT_LABELS[c]).join(', ')
  const label = sample ? `Chứng nhận mẫu minh họa, chưa xác nhận: ${names}` : `Sản phẩm đạt: ${names}`
  return (
    <span role="img" aria-label={label} title={label} className={cx('inline-flex flex-col items-end gap-1', className)}>
      {certs.map((c) => (
        <span
          key={c}
          aria-hidden
          className={cx(
            'rounded-full border-2 border-white bg-earth-deep font-bold leading-none text-ivory shadow-[var(--shadow-soft)]',
            size === 'sm' ? 'px-2 py-1 text-[0.75rem]' : 'px-3 py-1.5 text-[0.875rem]',
          )}
        >
          {CERT_LABELS[c]}
        </span>
      ))}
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

export const showCerts = (p: Pick<Product, 'category' | 'certs'>) =>
  p.category === 'thuc-duong' && !!p.certs?.length
