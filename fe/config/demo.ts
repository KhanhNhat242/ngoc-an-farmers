/**
 * ẢNH THAM KHẢO CỦA SHOP KHÁC – CHỈ DÙNG KHI TRÌNH CHIẾU DEMO NỘI BỘ (chốt 07/12/2026).
 *
 * Ảnh trong public/images/{flowers,fruits,thuc-pham-dinh-duong} là ảnh sản phẩm của cửa hàng khác,
 * KHÔNG có giấy phép (docs/IMAGE_CREDITS.md). Không được bật trên web công khai cho khách thật.
 *
 * Bật:  đặt NEXT_PUBLIC_DEMO_REFERENCE_IMAGES=1 (vd. trong .env.local) rồi chạy dev / build bản demo.
 * Tắt (mặc định): không đặt biến → toàn bộ web dùng ảnh trong public/images/photos.
 *
 * Trước khi go-live: tắt biến này VÀ chuyển 3 thư mục ảnh tham khảo, thư mục images/hero
 * và 3 file images/hero-banner-*.png ra khỏi public/
 * (file trong public/ vẫn truy cập được qua URL kể cả khi không hiển thị).
 */
export const USE_REFERENCE_IMAGES = process.env.NEXT_PUBLIC_DEMO_REFERENCE_IMAGES === '1'

type Ref = { src: string; alt?: string }

const FL = '/images/flowers'
const FR = '/images/fruits'
const NU = '/images/thuc-pham-dinh-duong'
const HE = '/images/hero'

/**
 * Ghép ảnh tham khảo theo đúng món. Chỉ chọn ảnh KHÔNG có logo / watermark / chữ tên shop / thiệp ghi tên người.
 * Món không có ảnh khớp thì để trống → giữ ảnh hiện tại (không dùng ảnh sai món).
 */
const PRODUCT_REFS: Record<string, string> = {
  p01: `${FL}/bo-hoa-huong-duong-tia-nang-am.webp`, // Bó hoa Hướng Dương Nắng Mai
  p02: `${FL}/gio-hoa-de-thuong.webp`, // Bình hoa để bàn Dịu Dàng
  p03: `${FL}/bo-hoa-huong-duong-loi-tri-an.webp`, // Bó hoa Tri Ân Thầy Cô
  p04: `${FL}/lang-hoa-hong-baby-rose.webp`, // Lẵng hoa Yêu Thương
  p07: `${FR}/dong-389_gio-qua.webp`, // Giỏ trái cây Sum Vầy
  p08: `${FR}/dong-459_khay-qua-mau-1.webp`, // Set trái cây sinh nhật Ngọt Ngào
  p09: `${FR}/dong-350_nho-xanh-uc.webp`, // Nho xanh không hạt
  p11: `${NU}/bot-ngu-coc-hat-banh-hat/hat-dieu-rang-muoi-bazan_3.jpg`, // Hạt điều rang muối
}

/** Ảnh nhóm (carousel nhóm + slide hero). Trái cây dùng măng cụt – hàng Việt làm điểm nhấn (AGENTS.md §3). */
const CATEGORY_REFS: Record<string, Ref> = {
  'hoa-tuoi': { src: `${FL}/vuon-hong.webp`, alt: 'Bó hồng phấn gói giấy hồng làm quà tặng' },
  'trai-cay-tuoi': { src: `${FR}/dong-344_mang-cut.webp`, alt: 'Măng cụt Việt vừa bổ, múi trắng ngà' },
  'thuc-duong': {
    src: `${NU}/bot-ngu-coc-hat-banh-hat/hat-dieu-rang-muoi-bazan_3.jpg`,
    alt: 'Hạt điều rang muối còn vỏ lụa',
  },
  'nha-ngoc-an': { src: '/images/signature/signature2.jpg', alt: 'Gạo trắng trong bát gỗ, muỗng gỗ rót gạo, bên cạnh bông lúa chín' },
  'qua-tang': { src: `${FR}/dong-463_khay-qua-1000k.webp`, alt: 'Khay quà trái cây thắt nơ đỏ' },
}

/** Ảnh nền slide hero (khổ ngang, chỉ đổi ở hero – carousel nhóm vẫn dùng CATEGORY_REFS) */
const HERO_REFS: Record<string, Ref> = {
  'hoa-tuoi': { src: `${HE}/hero-banner-1.webp`, alt: 'Bó hồng phấn gói giấy hồng trên nền cây xanh' },
  'trai-cay-tuoi': { src: `${HE}/hero-banner-2.webp`, alt: 'Măng cụt Việt chín, vài trái bổ đôi lộ múi trắng' },
  'thuc-duong': { src: `${HE}/hero-banner-3.webp`, alt: 'Hũ hạt điều rang muối bên chén hạt điều trên bàn gỗ' },
  'nha-ngoc-an': { src: `${HE}/hero-banner-4.webp`, alt: 'Muỗng gỗ rót gạo trắng vào bát trên khay mây, quanh là bó lúa chín và bao gạo' },
}

/** Ảnh lẻ trong các section (key tự đặt) */
const SECTION_REFS: Record<string, Ref> = {
  'about-hero': { src: `${FR}/dong-362_bo-sap-034-sieu-deo-sieu-ngon.jpg`, alt: 'Bơ sáp Việt bổ đôi, cơm vàng dẻo xếp trên đĩa trắng' },
  'products-banner': { src: `${HE}/hero-banner-2.webp`, alt: '' },
  'service-gift': { src: `${FR}/dong-462_khay-qua-trai-cay.webp`, alt: 'Khay quà dâu tây, nho xanh và táo thắt nơ' },
}

export const productRef = (id: string) => (USE_REFERENCE_IMAGES ? PRODUCT_REFS[id] : undefined)
export const categoryRef = (id: string) => (USE_REFERENCE_IMAGES ? CATEGORY_REFS[id] : undefined)
export const heroRef = (cat: string) => (USE_REFERENCE_IMAGES ? HERO_REFS[cat] : undefined)
export const sectionRef = (key: string) => (USE_REFERENCE_IMAGES ? SECTION_REFS[key] : undefined)
