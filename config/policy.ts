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
  /** 14.1 – hoa giống mẫu (%) */
  flowerMatchPercent: [80, 90] as const,
  /** 14.6 – hình thức thanh toán (chỉ liệt kê, web không thu thông tin thanh toán) */
  paymentMethods: ['Tiền mặt', 'Chuyển khoản ngân hàng', 'Ví MoMo', 'Ví ZaloPay', 'Quẹt thẻ tại cửa hàng'],
} as const
