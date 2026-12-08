/**
 * Nhãn hàng & chứng nhận hiển thị ở trang Giới thiệu (khách gửi ảnh + câu chú thích 08/12/2026).
 * Ảnh trong public/images/brands/ (docs/IMAGE_CREDITS.md).
 * TODO(xac-nhan): khách xác nhận Ngọc An có bán sản phẩm mang các nhãn/chứng nhận này (AGENTS.md §4, §10 – không bịa chứng nhận).
 */
export type TrustMark = {
  id: string
  name: string
  /** Chú thích hiện trong tooltip khi hover/focus */
  note: string
  src: string
  width: number
  height: number
}

export const TRUST_MARKS: TrustMark[] = [
  {
    id: 'gao-phat-thai-thap',
    name: 'Gạo Việt xanh phát thải thấp',
    // TODO(xac-nhan): "ngon nhất" là so sánh tuyệt đối – cần căn cứ (giải thưởng/chứng nhận) trước khi đăng công khai
    note: 'Gạo ngon nhất – phát thải thấp',
    src: '/images/brands/brand1.webp',
    width: 474,
    height: 347,
  },
  {
    id: 'toi-den-moc-dan',
    name: 'Tỏi đen Mộc Đan',
    note: 'Tỏi đen Mộc Đan – sức khỏe là vàng',
    // Logo chữ Mộc Đan (khách thay 08/12, trước là ảnh củ tỏi đen)
    src: '/images/brands/brand2-moc-dan-logo.jpg',
    width: 1080,
    height: 832,
  },
  {
    id: 'ocop',
    name: 'OCOP',
    note: 'OCOP – rõ nguồn gốc, an toàn cho sức khỏe',
    src: '/images/brands/brand3.jpg',
    width: 800,
    height: 320,
  },
  {
    id: 'vietgap',
    name: 'VietGAP',
    note: 'Biểu tượng VietGAP, GlobalGAP – sản xuất sạch, bảo vệ môi trường sống',
    src: '/images/brands/brand4.webp',
    width: 975,
    height: 780,
  },
  {
    id: 'globalgap',
    name: 'GlobalG.A.P.',
    note: 'Biểu tượng VietGAP, GlobalGAP – sản xuất sạch, bảo vệ môi trường sống',
    src: '/images/brands/brand5.png',
    width: 820,
    height: 381,
  },
]
