/**
 * Chữ các khối phía dưới trang Giới thiệu (Quy trình, Không gian cửa hàng, Nhãn hàng, khối cuối trang).
 * Sửa được trong CMS (trang Giới thiệu → texts); ô nào CMS để trống thì web dùng chữ ở đây.
 * Giữ khớp be/src/lib/aboutTexts.ts (giá trị điền sẵn trong form CMS).
 * 3 bước quy trình KHÔNG nằm ở đây: số liệu đọc từ config/policy (REQUIREMENTS 14, AGENTS §10).
 */
export type AboutTexts = {
  processEyebrow: string
  processTitle: string
  storeTitle: string
  storeLead: string
  storeCta: string
  storeHighlights: string[]
  trustTitle: string
  ctaText: string
}

export const ABOUT_TEXTS: AboutTexts = {
  processEyebrow: 'Quy trình đặt hàng',
  processTitle: 'Ba bước để món quà đến tay người nhận',
  storeTitle: 'Không gian mộc, đủ đầy ở một chỗ',
  storeLead: 'Hoa tươi, trái cây, quà tặng và mâm lễ được bày gọn trên kệ gỗ sáng màu để bạn chọn hàng thong thả.',
  storeCta: 'Xem đường đến cửa hàng',
  storeHighlights: ['Tủ mát hoa tươi', 'Kệ trái cây gỗ mộc', 'Quầy quà tặng, mâm lễ', 'Góc ngồi chờ thoáng mát'],
  trustTitle: 'Nhãn hàng và chứng nhận uy tín',
  ctaText: 'Ghé 6 nhóm hàng của Ngọc An hoặc nhắn Zalo để được tư vấn quà theo dịp.',
}

/** Ghép chữ CMS với mặc định: ô trống / danh sách rỗng → mặc định */
export function withAboutTexts(t?: Partial<AboutTexts>): AboutTexts {
  const out = { ...ABOUT_TEXTS }
  for (const [k, v] of Object.entries(t ?? {})) {
    if (Array.isArray(v) ? v.length : typeof v === 'string' && v.trim()) (out as Record<string, unknown>)[k] = v
  }
  return out
}
