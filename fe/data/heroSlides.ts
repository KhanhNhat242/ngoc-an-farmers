import { SLOGANS, siteConfig } from '@/config/site'
import type { CategoryId, SubcategoryId } from '@/types'

/** Slide hero trong dữ liệu tĩnh (seed CMS xuất từ đây – scripts/export-seed.ts). */
export type Slide = {
  cat: CategoryId
  tab: string
  title: [string, string]
  sub: string
  desc: string
  cta: string
  alt: string
  /** object-position cho ảnh vuông trên khung ngang */
  focus?: string
  /** Ảnh riêng cho slide (mặc định dùng ảnh nhóm ở data/categories) */
  image?: string
  /** Nhóm con (nhiều slide cùng nhóm thì phân biệt bằng nhóm con) */
  loai?: SubcategoryId
  /** Ghi nguồn bắt buộc cho ảnh CC BY-SA (hiện chữ nhỏ góc trên phải slide) */
  credit?: { text: string; href: string }
}

/** 6 nhóm, đúng thứ tự data/categories (REQUIREMENTS mục 5). Ảnh lấy từ data/categories (đã có credit), slogan nguyên văn từ config/site. */
export const ALL_SLIDES: Slide[] = [
  {
    cat: 'hoa-tuoi',
    tab: 'Hoa tươi',
    title: ['Vào Ngọc An - ', 'chạm Bình An'],
    sub: siteConfig.taglineHero,
    desc: 'Hoa tuyển chọn, nhập mới mỗi ngày. Bó hoa, hoa để bàn, hoa chúc mừng và hoa cúng lễ được cắm theo từng dịp, mẫu thực tế giống 80–90% ảnh.',
    cta: 'Xem hoa tươi',
    alt: 'Bó hoa tươi nhiều màu được gói sẵn để làm quà tặng',
  },
  {
    cat: 'trai-cay-tuoi',
    tab: 'Trái cây',
    title: ['Trái cây tươi', ''],
    sub: SLOGANS.tuoiMoi,
    desc: 'Ưu tiên trái cây Việt chất lượng cao: hàng xuất khẩu, hữu cơ, canh tác sạch đạt VietGAP/GlobalGAP. Bổ sung một số loại nhập khẩu chính ngạch.',
    cta: 'Xem trái cây',
    alt: 'Trái cây Việt tươi chín mọng bày trên bàn gỗ',
  },
  {
    cat: 'thuc-duong',
    tab: 'Thực dưỡng',
    title: ['Sản phẩm', 'thực dưỡng'],
    // Không dùng slogan OCOP (OCOP chưa xác nhận – REQUIREMENTS Q4)
    sub: 'Thực dưỡng · Eat clean · Nông sản Việt',
    desc: 'Gạo lứt đỏ, mật ong hoa cà phê, hạt điều rang muối, trà Thái Nguyên cho bữa ăn lành mỗi ngày.',
    cta: 'Xem sản phẩm thực dưỡng',
    alt: 'Nông sản dinh dưỡng: gạo lứt, hạt và mật ong đựng trong lọ thủy tinh',
  },
  {
    cat: 'qua-tang',
    tab: 'Quà tặng',
    title: ['Quà tặng', 'trọn ý'],
    sub: SLOGANS.yeuThuong,
    desc: 'Giỏ quà trái cây, hoa kết hợp trái cây, hộp quà thực dưỡng và mâm lễ hoa – trái cây, chuẩn bị theo từng dịp.',
    cta: 'Xem quà tặng',
    alt: 'Hộp quà giấy kraft gồm mật ong, trà, hạt điều và trái cây sấy, thắt nơ cam',
    // Ảnh AI tự tạo (docs/IMAGE_CREDITS.md) – chỉ đổi ở hero, carousel nhóm giữ ảnh mâm ngũ quả
    image: '/images/photos/gift-box.webp',
  },
  {
    // Ảnh nhóm lấy từ data/categories (bật demo → ảnh sản phẩm signature, config/demo.ts)
    cat: 'nha-ngoc-an',
    tab: 'Nhà Ngọc An',
    title: ['Sản phẩm', 'nhà Ngọc An'],
    sub: 'Ngọc An chọn giới thiệu',
    // TODO(xac-nhan): danh sách sản phẩm nhà Ngọc An thật (hiện theo public/signature.json)
    desc: 'Những món Ngọc An chọn giới thiệu, như gạo ST25 thơm dẻo và tỏi đen lên men.',
    cta: 'Xem sản phẩm nhà Ngọc An',
    alt: 'Gạo trắng trong bát gỗ, muỗng gỗ rót gạo, bên cạnh bông lúa chín',
  },
  {
    cat: 'dung-cu-trong-cay',
    tab: 'Cây xanh – Dụng cụ',
    title: ['Cây xanh – dụng cụ', 'đất trồng'],
    sub: SLOGANS.sinhKhi,
    desc: 'Cây phong thủy, cây để bàn cùng phân bón, chậu, đất trồng và giá thể để tự tay chăm một góc xanh.',
    cta: 'Xem cây xanh & dụng cụ',
    alt: 'Nhiều chậu sen đá xanh xám xếp trên các khay ươm đặt trên nền đá',
    // Bản mở rộng ngang (AI) của ảnh sen đá Wikimedia CC BY-SA 4.0 (docs/IMAGE_CREDITS.md).
    // Khách yêu cầu 09/12 bỏ dòng ghi nguồn trên ảnh. TODO(xac-nhan): CC BY-SA bắt buộc ghi tác giả trên web –
    // trước go-live cần ghi nguồn ở chỗ khác hoặc đổi ảnh. Bật lại: credit: { text: 'Ảnh: Tbatb, CC BY-SA 4.0 (đã chỉnh sửa)',
    // href: 'https://commons.wikimedia.org/wiki/File:Pots_of_Echeveria_huthspinke.jpg' }
    image: '/images/hero/hero-banner-5.webp',
  },
]
