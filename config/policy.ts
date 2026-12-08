/**
 * Số liệu Chính sách bán hàng của khách – nguồn DUY NHẤT: docs/REQUIREMENTS.md mục 14 (AGENTS.md §10).
 * Chính sách đổi → sửa REQUIREMENTS 14 trước, rồi sửa file này. Component chỉ đọc từ đây, không hard-code số.
 */
export const POLICY = {
  /** 14.2 – miễn phí giao */
  freeShipMin: 600_000,
  freeShipRadiusKm: 5,
  /** 14.2 – giao hỏa tốc nội thành TP.HCM, mẫu có sẵn (phút) */
  expressMinutes: [120, 180] as const,
  /** 14.2 – hàng thiết kế riêng / đơn lớn đặt trước tối thiểu (ngày) */
  customLeadDays: 1,
  /** 14.2 – đơn hỏa tốc: khách chưa phản hồi ảnh sau N phút thì shop giao */
  approveTimeoutMinutes: 15,
  /** 14.2 – kênh gửi ảnh/video duyệt mẫu */
  approveChannels: 'Zalo/Viber',
  /** 14.6 – đặt cọc */
  depositPercent: [30, 50] as const,
  depositMinOrder: 2_000_000,
  /** 14.6 – báo trước giờ giao để đổi mẫu / dời lịch miễn phí (giờ) */
  changeNoticeHours: 6,
  /** 14.7 – khiếu nại trái cây & thực phẩm trong N giờ; hoàn tiền trong N giờ */
  complaintHoursFood: 24,
  refundHours: 12,
  refundPercent: 100,
  /** 14.8 – ưu đãi thành viên (chỉ hiển thị chữ, không tự tính) */
  loyaltyPointPercent: 1,
  memberDiscountPercent: 5,
  memberDiscountFromOrder: 3,
  memberDiscountMinOrder: 3_000_000,
  birthdayDiscountPercent: 10,
  /** 14.1 – hoa giống mẫu (%) */
  flowerMatchPercent: [80, 90] as const,
  /** 14.6 – hình thức thanh toán (chỉ liệt kê, web không thu thông tin thanh toán) */
  paymentMethods: ['Tiền mặt', 'Chuyển khoản ngân hàng', 'Ví MoMo', 'Ví ZaloPay', 'Quẹt thẻ tại cửa hàng'],
} as const

/** Route trang Chính sách bán hàng (F10) */
export const POLICY_PATH = '/chinh-sach-ban-hang'

/**
 * Cột "Chính sách" ở footer: mỗi mục neo tới phần tương ứng của trang F10 (REQUIREMENTS mục 14).
 * Trang F10 phải đặt đúng các id này cho từng phần.
 */
export const POLICY_LINKS: { label: string; href: string }[] = [
  { label: 'Chính sách bán hàng', href: POLICY_PATH },
  // Thứ tự theo mục lục trang /chinh-sach-ban-hang (config/policyContent.ts)
  { label: 'Chính sách vận chuyển', href: `${POLICY_PATH}#giao-hang` }, // 14.2, 14.5
  { label: 'Điều kiện cung cấp', href: `${POLICY_PATH}#dat-hang` }, // 14.3
  { label: 'Chính sách giá', href: `${POLICY_PATH}#gia-ban` }, // 14.4
  { label: 'Chính sách thanh toán', href: `${POLICY_PATH}#thanh-toan` }, // 14.6
  { label: 'Chính sách đổi trả', href: `${POLICY_PATH}#doi-tra` }, // 14.7
  { label: 'Giải quyết khiếu nại', href: `${POLICY_PATH}#khieu-nai` }, // 14.7 (thời hạn khiếu nại), 14.10 (phản hồi)
  { label: 'Chính sách bảo mật', href: `${POLICY_PATH}#bao-mat` }, // 14.10
]
