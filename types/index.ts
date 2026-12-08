import type { SloganKey } from '@/config/site'

/** 6 nhóm sản phẩm (REQUIREMENTS mục 5, chốt 08/12/2026) */
export type CategoryId =
  | 'hoa-tuoi'
  | 'trai-cay-tuoi'
  | 'thuc-duong'
  | 'qua-tang'
  | 'dung-cu-trong-cay'
  | 'dinh-duong'

/** Nhóm con (chỉ một số nhóm có). Id duy nhất trên toàn bộ nhóm. */
export type SubcategoryId =
  // Hoa tươi
  | 'hong-mot-bong'
  | 'sen-ba-bong'
  | 'bo-huong-duong'
  // Trái cây tươi
  | 'trong-nuoc'
  | 'nhap-khau'
  // Quà tặng
  | 'qua-hoa'
  | 'qua-trai-cay'
  | 'hoa-ket-hop-trai-cay'
  | 'mam-le'
  | 'hop-qua-thuc-duong'
  // Dụng cụ trồng cây
  | 'cay-xanh'
  | 'dat-trong'
  | 'chau'
  | 'dung-cu-trong'
  // Thực phẩm dinh dưỡng
  | 'tra-ca-phe-ca-cao-sam'
  | 'bot-ngu-coc-hat'
  | 'say-deo-mut'
  | 'hai-san-an-lien'
  | 'bo-ga-heo'
  | 'dinh-duong-dac-biet'
  | 'san-pham-sinh-hoc'

export type Subcategory = { id: SubcategoryId; name: string }

/** Biểu tượng chứng nhận (nhóm Sản phẩm thực dưỡng). Chỉ gắn khi đã xác nhận thật, hoặc certSample = true. */
export type CertId = 'ocop' | 'vietgap' | 'globalgap' | 'xuat-khau' | 'phat-thai-thap' | 'dac-san-vung-mien'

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
  /** Nhóm con hiển thị trong bộ lọc (bỏ trống = không chia) */
  subs?: Subcategory[]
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
  /** Nhóm con, phải thuộc `subs` của nhóm */
  sub?: SubcategoryId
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
  /** Biểu tượng chứng nhận hiện trên ảnh – chỉ với nhóm 'thuc-duong' */
  certs?: CertId[]
  /** Chứng nhận bật chỉ để minh họa (chưa xác nhận thật) → huy hiệu hiện nhãn "Mẫu" */
  certSample?: boolean
  homemade?: boolean
  featured?: boolean
  /** Sản phẩm đặc trưng (khối trang chủ + mục lọc "Sản phẩm đặc trưng" trên /san-pham). Không phải nhóm thứ 7 */
  signature?: boolean
  /** 10 – 15 từ, dùng trên thẻ sản phẩm */
  short: string
  description: string
  /** Mô tả nguồn gốc cho trang chi tiết (bỏ trống → ẩn dòng) */
  originNote?: string
}
