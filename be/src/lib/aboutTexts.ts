/**
 * Chữ mặc định các khối phía dưới trang Giới thiệu – điền sẵn vào form khi CMS chưa có (dữ liệu seed cũ).
 * Giữ khớp fe/data/aboutTexts.ts.
 */
export const ABOUT_TEXTS = {
  processEyebrow: 'Quy trình đặt hàng',
  processTitle: 'Ba bước để món quà đến tay người nhận',
  storeTitle: 'Không gian mộc, đủ đầy ở một chỗ',
  storeLead: 'Hoa tươi, trái cây, quà tặng và mâm lễ được bày gọn trên kệ gỗ sáng màu để bạn chọn hàng thong thả.',
  storeCta: 'Xem đường đến cửa hàng',
  storeHighlights: ['Tủ mát hoa tươi', 'Kệ trái cây gỗ mộc', 'Quầy quà tặng, mâm lễ', 'Góc ngồi chờ thoáng mát'],
  trustTitle: 'Nhãn hàng và chứng nhận uy tín',
  ctaText: 'Ghé 6 nhóm hàng của Ngọc An hoặc nhắn Zalo để được tư vấn quà theo dịp.',
}
export type AboutTexts = typeof ABOUT_TEXTS
