import Image from 'next/image'
import { cx } from '@/lib/format'
import type { CertId, Product } from '@/types'

export const CERT_LABELS: Record<CertId, string> = {
  ocop: 'OCOP',
  vietgap: 'VietGAP',
  globalgap: 'GlobalGAP',
  'xuat-khau': 'Xuất khẩu',
  'phat-thai-thap': 'Phát thải thấp',
  'dac-san-vung-mien': 'Đặc sản vùng miền',
}

/**
 * Logo chứng nhận (public/images/brands, docs/IMAGE_CREDITS.md – TODO(xac-nhan) quyền dùng logo).
 * Chưa có logo "Xuất khẩu"; logo phát thải thấp hiện có là riêng của gạo (VIETRISA) → 2 loại này vẫn hiện chữ.
 */
const CERT_LOGOS: Partial<Record<CertId, { src: string; width: number; height: number }>> = {
  ocop: { src: '/images/brands/brand3.jpg', width: 800, height: 320 },
  vietgap: { src: '/images/brands/brand4.webp', width: 975, height: 780 },
  globalgap: { src: '/images/brands/brand5.png', width: 820, height: 381 },
  'dac-san-vung-mien': { src: '/images/brands/brand6.webp', width: 474, height: 474 },
}

/**
 * Biểu tượng chứng nhận ở góc ảnh – CHỈ cho nhóm "Sản phẩm thực dưỡng" và chỉ khi sản phẩm có `certs`
 * (kiểm tra qua showCerts()). REQUIREMENTS 9.2: nhỏ, nền nâu đất đặc, viền trắng, không lấp lánh.
 * `sample` = chứng nhận bật để minh họa (chưa xác nhận thật) → hiện nhãn "Mẫu" nhìn thấy được.
 * `sampleTag={false}` (khách yêu cầu 08/12 cho thẻ sản phẩm): ẩn nhãn "Mẫu" nhìn thấy, aria-label vẫn nói rõ là minh họa;
 * trang chi tiết vẫn giữ dòng ghi chú chứng nhận mẫu.
 */
export default function CertBadges({
  certs,
  sample = false,
  size = 'sm',
  logo = false,
  sampleTag = true,
  className,
}: {
  certs: CertId[]
  sample?: boolean
  size?: 'sm' | 'md'
  /** Hiện logo chứng nhận (nếu có ảnh) thay cho chữ – dùng ở thẻ sản phẩm */
  logo?: boolean
  /** Hiện nhãn "Mẫu" nhìn thấy được khi sample */
  sampleTag?: boolean
  className?: string
}) {
  const names = certs.map((c) => CERT_LABELS[c]).join(', ')
  const label = sample ? `Chứng nhận mẫu minh họa, chưa xác nhận: ${names}` : `Sản phẩm đạt: ${names}`
  return (
    <span role="img" aria-label={label} title={label} className={cx('inline-flex flex-col items-end gap-1', className)}>
      {certs.map((c) => {
        const img = logo ? CERT_LOGOS[c] : undefined
        if (img)
          return (
            <span
              key={c}
              aria-hidden
              className={cx(
                'flex items-center rounded-lg border-2 border-white bg-white shadow-[var(--shadow-soft)]',
                size === 'sm' ? 'h-9 px-1.5' : 'h-12 px-2',
              )}
            >
              <Image
                src={img.src}
                alt=""
                width={img.width}
                height={img.height}
                sizes="128px"
                className={cx('w-auto object-contain', size === 'sm' ? 'h-7 max-w-20' : 'h-9 max-w-28')}
              />
            </span>
          )
        return (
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
        )
      })}
      {sample && sampleTag && (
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

/** Chứng nhận có ảnh logo trong public/images/brands */
/**
 * Giải thích ngắn từng chứng nhận (định nghĩa chung, không khẳng định thêm về sản phẩm) – hiện ở mục mô tả trang chi tiết.
 * TODO(xac-nhan): khách duyệt câu chữ.
 */
export const CERT_NOTES: Record<CertId, string> = {
  ocop: 'Chương trình "Mỗi xã một sản phẩm" của Chính phủ, đánh giá và xếp hạng sản phẩm đặc trưng của địa phương từ 3 đến 5 sao.',
  vietgap: 'Quy trình thực hành sản xuất nông nghiệp tốt của Việt Nam, kiểm soát an toàn thực phẩm, môi trường và truy xuất nguồn gốc.',
  globalgap: 'Tiêu chuẩn thực hành nông nghiệp tốt toàn cầu (GLOBALG.A.P.), yêu cầu về an toàn thực phẩm, bảo vệ môi trường và điều kiện lao động.',
  'xuat-khau': 'Sản phẩm được tuyển chọn theo yêu cầu chất lượng của thị trường xuất khẩu.',
  'phat-thai-thap': 'Canh tác theo hướng giảm phát thải khí nhà kính, thân thiện với môi trường.',
  'dac-san-vung-mien': 'Trái cây gắn với vùng trồng nổi tiếng, mang hương vị đặc trưng của địa phương.',
}

export const hasCertLogo = (c: CertId) => c in CERT_LOGOS

/**
 * Hiện biểu tượng khi: nhóm Sản phẩm thực dưỡng có `certs`, hoặc nhóm Trái cây tươi gắn nhãn "Đặc sản vùng miền"
 * (khách yêu cầu 08/12 – trái cây chỉ được gắn nhãn này, không gắn chứng nhận khác).
 */
export const showCerts = (p: Pick<Product, 'category' | 'certs'>) =>
  !!p.certs?.length &&
  (p.category === 'thuc-duong' || (p.category === 'trai-cay-tuoi' && p.certs.every((c) => c === 'dac-san-vung-mien')))
