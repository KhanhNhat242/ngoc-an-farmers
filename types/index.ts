import type { SloganKey } from '@/config/site'

export type CategoryId =
  | 'hoa-tuoi'
  | 'trai-cay-tuoi'
  | 'nutrition'
  | 'qua-tang-mam-le'
  | 'cay-xanh-phong-thuy'
  | 'nha-ngoc-an'
  | 'nhom-khac'

export type OccasionId =
  | 'sinh-nhat'
  | 'chuc-mung'
  | 'cung-le'
  | 'dam-gio'
  | '20-11'
  | '8-3'
  | '14-2'
  | 'tot-nghiep'
  | 'khai-giang'

export type CategoryIconKey =
  | 'flowers'
  | 'fruit'
  | 'nutrition'
  | 'gifts'
  | 'plant'
  | 'homemade'
  | 'garden'

export type Category = {
  id: CategoryId
  name: string
  /** 4 – 6 từ gợi ý */
  hint: string
  slogan: SloganKey
  image: string
  icon: CategoryIconKey
}

export type Occasion = {
  id: OccasionId
  label: string
  note: string
  /** Dịp thờ cúng: giao diện tiết chế (nền kem trơn, nâu đất, không nảy) – REQUIREMENTS 9.2 */
  solemn?: boolean
}

export type Origin = 'viet' | 'xuat-khau' | 'nhap-khau'

export type Product = {
  id: string
  slug: string
  name: string
  category: CategoryId
  occasions: OccasionId[]
  /** VND, số nguyên – GIÁ THAM KHẢO. null = chưa có giá → hiện "Liên hệ báo giá", không cho thêm giỏ */
  price: number | null
  unit: string
  images: string[]
  /** object-position khi nhiều món dùng chung 1 ảnh gốc → mỗi thẻ lấy đúng phần của món đó */
  imageFocus?: string
  /** Mức phóng khi cắt theo imageFocus (mặc định 2.4) */
  imageZoom?: number
  /** Bỏ trống khi chưa rõ xuất xứ (không tự gán "Hàng Việt") */
  origin?: Origin
  /** Chỉ true khi sản phẩm đã đạt OCOP thật (mặc định false) */
  ocopCertified: boolean
  /** OCOP bật chỉ để minh họa (chưa xác nhận thật) → thẻ hiện nhãn "Mẫu" */
  ocopSample?: boolean
  homemade?: boolean
  featured?: boolean
  /** 10 – 15 từ, dùng trên thẻ sản phẩm */
  short: string
  description: string
  /** Mô tả nguồn gốc cho trang chi tiết (bỏ trống → ẩn dòng) */
  originNote?: string
}
