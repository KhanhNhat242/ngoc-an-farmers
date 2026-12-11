import type { CategoryIcon, CertId, OrderChannel, OrderStatus, Origin, SloganKey } from './types'

/** Nhãn hiển thị trong admin. Khóa phải khớp fe (SLOGANS trong fe/config/site.ts, CertId, Origin trong fe/types). */

export const SLOGANS: { value: SloganKey; label: string }[] = [
  { value: 'binhAn', label: 'Vào Ngọc An – chạm Bình An' },
  { value: 'leNghi', label: 'Giữ trọn lễ nghi – tâm an thành kính' },
  { value: 'yeuThuong', label: 'Gửi trọn yêu thương – thay lời muốn nói' },
  { value: 'ocop', label: 'Tinh hoa nông sản Việt – đặc sản chuẩn OCOP – tuyển chọn tận tâm' },
  { value: 'tuoiMoi', label: 'Vị lành tự nhiên – tươi mới mỗi ngày' },
  { value: 'sinhKhi', label: 'Khơi nguồn sinh khí – đong đầy tài lộc' },
]

export const CATEGORY_ICONS: { value: CategoryIcon; label: string }[] = [
  { value: 'flowers', label: 'Hoa' },
  { value: 'fruit', label: 'Trái cây' },
  { value: 'nutrition', label: 'Thực dưỡng' },
  { value: 'gifts', label: 'Quà tặng' },
  { value: 'plant', label: 'Cây' },
  { value: 'homemade', label: 'Nhà làm' },
  { value: 'garden', label: 'Vườn' },
]

export const CERTS: { value: CertId; label: string }[] = [
  { value: 'ocop', label: 'OCOP' },
  { value: 'vietgap', label: 'VietGAP' },
  { value: 'globalgap', label: 'GlobalG.A.P.' },
  { value: 'xuat-khau', label: 'Xuất khẩu' },
  { value: 'phat-thai-thap', label: 'Phát thải thấp' },
  { value: 'dac-san-vung-mien', label: 'Đặc sản vùng miền' },
]

export const ORIGINS: { value: Origin; label: string }[] = [
  { value: 'viet', label: 'Hàng Việt' },
  { value: 'xuat-khau', label: 'Hàng Việt xuất khẩu' },
  { value: 'nhap-khau', label: 'Nhập khẩu' },
]

export const ORDER_STATUSES: { value: OrderStatus; label: string; tone: 'new' | 'info' | 'progress' | 'done' | 'muted' }[] = [
  { value: 'moi', label: 'Mới', tone: 'new' },
  { value: 'da-xac-nhan', label: 'Đã xác nhận', tone: 'info' },
  { value: 'dang-giao', label: 'Đang giao', tone: 'progress' },
  { value: 'hoan-tat', label: 'Hoàn tất', tone: 'done' },
  { value: 'huy', label: 'Hủy', tone: 'muted' },
]

/** Quy trình đơn: bước kế tiếp của từng trạng thái (Hoàn tất, Hủy là trạng thái cuối) */
export const ORDER_NEXT: Partial<Record<OrderStatus, OrderStatus>> = { moi: 'da-xac-nhan', 'da-xac-nhan': 'dang-giao', 'dang-giao': 'hoan-tat' }
export const isFinalStatus = (s: OrderStatus) => s === 'hoan-tat' || s === 'huy'

/** Các bước bị bỏ qua khi đi thẳng từ `from` tới `to` (chỉ tính khi đi tới trong quy trình) */
export function skippedSteps(from: OrderStatus, to: OrderStatus) {
  const flow: OrderStatus[] = ['moi', 'da-xac-nhan', 'dang-giao', 'hoan-tat']
  const a = flow.indexOf(from)
  const b = flow.indexOf(to)
  return a >= 0 && b > a + 1 ? flow.slice(a + 1, b) : []
}

export const ORDER_CHANNELS: { value: OrderChannel; label: string }[] = [
  { value: 'web', label: 'Website' },
  { value: 'phone', label: 'Điện thoại' },
  { value: 'zalo', label: 'Zalo' },
  { value: 'store', label: 'Tại cửa hàng' },
]

export const labelOf = <T extends string>(list: { value: T; label: string }[], v: T | undefined | null) =>
  list.find((o) => o.value === v)?.label ?? ''

export const values = <T extends string>(list: { value: T }[]) => list.map((o) => o.value) as [T, ...T[]]
