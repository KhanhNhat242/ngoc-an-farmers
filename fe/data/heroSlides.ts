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
    desc: 'Hoa tuyển chọn, nhập mới mỗi ngày. Bó hoa, hoa để bàn, hoa chúc mừng và hoa cúng lễ được cắm theo từng dịp.',
    cta: 'Xem hoa tươi',
    alt: 'Bó hoa tươi nhiều màu được gói sẵn để làm quà tặng',
  },
  {
    cat: 'trai-cay-tuoi',
    tab: 'Trái cây',
    title: ['Trái cây tươi', ''],
    sub: 'Vị lành tự nhiên – ưu tiên trái cây Việt',
    desc: 'Ưu tiên trái cây Việt chất lượng cao: hàng xuất khẩu, hữu cơ, canh tác sạch đạt VietGAP/GlobalGAP. Bổ sung một số loại nhập khẩu chính ngạch.',
    cta: 'Xem trái cây',
    alt: 'Trái cây Việt tươi chín mọng bày trên bàn gỗ',
  },
  {
    cat: 'thuc-duong',
    tab: 'Thực dưỡng',
    title: ['Sản phẩm', 'thực dưỡng'],
    // Không dùng slogan OCOP (OCOP chưa xác nhận – REQUIREMENTS Q4)
    sub: 'Chọn lọc kỹ càng – chìa khóa vàng cho sức khỏe',
    desc: 'Được tuyển lựa từ các sản phẩm có nguồn gốc rõ ràng, đặc trưng vùng miền, đạt chuẩn xuất khẩu, chất lượng cao.',
    cta: 'Xem sản phẩm thực dưỡng',
    alt: 'Nông sản dinh dưỡng: gạo lứt, hạt và mật ong đựng trong lọ thủy tinh',
  },
  {
    cat: 'qua-tang',
    tab: 'Quà tặng',
    title: ['Quà tặng', 'trọn ý'],
    sub: 'Thay lời muốn nói – tâm an thành kính',
    desc: `Quà tặng được thiết kế từ sản phẩm của ${siteConfig.name} dành tặng bạn bè, người thân, đặc biệt là giỏ hoa kết hợp trái cây, mâm dâng lễ.`,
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
    sub: 'Sản phẩm nhà làm – nói không với chất bảo quản',
    // TODO(xac-nhan): danh sách sản phẩm nhà Ngọc An thật (hiện theo public/signature.json)
    desc: 'Yaourt, rau câu, nước ép rau củ quả, bánh nhà làm… phần lớn từ các nguyên liệu sạch, hữu cơ được gieo trồng từ vườn nhà Ngọc An.',
    cta: 'Xem sản phẩm nhà Ngọc An',
    alt: 'Gạo trắng trong bát gỗ, muỗng gỗ rót gạo, bên cạnh bông lúa chín',
  },
  {
    cat: 'dung-cu-trong-cay',
    tab: 'Cây xanh – Dụng cụ',
    title: ['Cây xanh – dụng cụ', 'đất trồng'],
    sub: SLOGANS.sinhKhi,
    desc: 'Vạn lộc phát, kim tiền, kim ngân, hạnh phúc… được lựa chọn phù hợp phong thủy, dùng để bàn làm việc, làm quà tặng…',
    cta: 'Xem cây xanh & dụng cụ',
    alt: 'Nhiều chậu sen đá xanh xám xếp trên các khay ươm đặt trên nền đá',
    // Bản mở rộng ngang (AI) của ảnh sen đá Wikimedia CC BY-SA 4.0 (docs/IMAGE_CREDITS.md).
    // Khách yêu cầu 09/12 bỏ dòng ghi nguồn trên ảnh. TODO(xac-nhan): CC BY-SA bắt buộc ghi tác giả trên web –
    // trước go-live cần ghi nguồn ở chỗ khác hoặc đổi ảnh. Bật lại: credit: { text: 'Ảnh: Tbatb, CC BY-SA 4.0 (đã chỉnh sửa)',
    // href: 'https://commons.wikimedia.org/wiki/File:Pots_of_Echeveria_huthspinke.jpg' }
    image: '/images/hero/hero-banner-5.webp',
  },
]
