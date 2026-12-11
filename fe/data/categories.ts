import type { Category, CategoryId, SubcategoryId } from '@/types'
import { categoryRef } from '@/config/demo'
import { GIFT_PACKAGES } from '@/config/giftPackages'

/** Đúng 6 nhóm, đúng thứ tự theo REQUIREMENTS mục 5 (chốt lại 09/12/2026) – không thêm/bớt/gộp. */
const baseCategories: Category[] = [
  {
    id: 'hoa-tuoi',
    name: 'Hoa tươi',
    hint: 'Bó hoa, hoa theo dịp, hoa cúng lễ',
    slogan: 'yeuThuong',
    image: '/images/photos/flower-bouquet.webp',
    icon: 'flowers',
    subs: [
      { id: 'hong-mot-bong', name: 'Hồng một bông' },
      { id: 'sen-ba-bong', name: 'Sen ba bông' },
      { id: 'bo-huong-duong', name: 'Bó hoa hướng dương' },
    ],
  },
  {
    id: 'trai-cay-tuoi',
    name: 'Trái cây tươi',
    hint: 'Trái Việt chọn lọc, hàng nhập chính ngạch',
    slogan: 'tuoiMoi',
    image: '/images/photos/fruit-fresh.webp',
    icon: 'fruit',
    subs: [
      { id: 'trong-nuoc', name: 'Trái cây trong nước' },
      { id: 'nhap-khau', name: 'Trái cây nhập khẩu' },
    ],
  },
  {
    id: 'thuc-duong',
    name: 'Sản phẩm thực dưỡng',
    hint: 'OCOP, VietGAP, trà, hạt, đồ sấy, yến',
    slogan: 'ocop',
    image: '/images/photos/nutrition.webp',
    icon: 'nutrition',
    // 7 nhóm con của nhóm Thực phẩm dinh dưỡng cũ (gộp 09/12); món chứng nhận không gắn nhóm con
    subs: [
      { id: 'tra-ca-phe-ca-cao-sam', name: 'Trà, cà phê, ca cao, sâm' },
      { id: 'bot-ngu-coc-hat', name: 'Bột, ngũ cốc, các loại hạt' },
      { id: 'say-deo-mut', name: 'Trái cây sấy dẻo, mứt' },
      { id: 'hai-san-an-lien', name: 'Hải sản ăn liền' },
      { id: 'bo-ga-heo', name: 'Bò, gà, heo' },
      { id: 'dinh-duong-dac-biet', name: 'Dinh dưỡng đặc biệt' },
      { id: 'san-pham-sinh-hoc', name: 'Sản phẩm sinh học' },
    ],
  },
  {
    id: 'qua-tang',
    name: 'Quà tặng',
    hint: 'Giỏ quà, mâm lễ hoa – trái cây',
    slogan: 'leNghi',
    image: '/images/photos/mam-ngu-qua.webp',
    icon: 'gifts',
    subs: [
      // Khách chốt 11/12: 4 gói theo giá; sản phẩm tự xếp gói (config/giftPackages.ts, data/products.ts)
      ...GIFT_PACKAGES.map((g) => ({ id: g.id, name: g.name })),
    ],
  },
  {
    id: 'nha-ngoc-an',
    name: 'Sản phẩm nhà Ngọc An',
    hint: 'Sản phẩm đặc trưng Ngọc An chọn giới thiệu',
    slogan: 'binhAn',
    // Ảnh AI tự tạo (docs/IMAGE_CREDITS.md); bật demo → ảnh sản phẩm signature (config/demo.ts)
    image: '/images/photos/banh-bo.webp',
    icon: 'homemade',
    // Khách cung cấp nguyên văn 09/12
    note: 'Bán tại quầy; nhận ship số lượng lớn, đặt trước',
  },
  {
    id: 'dung-cu-trong-cay',
    name: 'Cây xanh – Dụng cụ – Đất trồng',
    hint: 'Cây xanh, đất trồng, chậu, dụng cụ',
    slogan: 'sinhKhi',
    // Ảnh thật cây kim tiền, Wikimedia Commons CC0 (docs/IMAGE_CREDITS.md)
    image: '/images/photos/plant-kim-tien.webp',
    icon: 'plant',
    subs: [
      { id: 'cay-xanh', name: 'Cây xanh' },
      { id: 'dat-trong', name: 'Đất trồng & giá thể' },
      { id: 'chau', name: 'Chậu' },
      { id: 'dung-cu-trong', name: 'Phân bón & dụng cụ trồng' },
    ],
  },
]

/** Demo nội bộ: ảnh nhóm thay bằng ảnh tham khảo khi bật công tắc (config/demo.ts). Mặc định giữ nguyên. */
export const categories: Category[] = baseCategories.map((c) => {
  const ref = categoryRef(c.id)
  return ref ? { ...c, image: ref.src } : c
})

export const categoryById = Object.fromEntries(
  categories.map((c) => [c.id, c]),
) as Record<CategoryId, Category>

export const isCategoryId = (v: string | null | undefined): v is CategoryId =>
  !!v && v in categoryById

/** Nhóm con → nhóm cha + tên */
export const subcategoryById = Object.fromEntries(
  categories.flatMap((c) => (c.subs ?? []).map((s) => [s.id, { ...s, category: c.id }])),
) as Record<SubcategoryId, { id: SubcategoryId; name: string; category: CategoryId }>

export const isSubcategoryId = (v: string | null | undefined): v is SubcategoryId =>
  !!v && v in subcategoryById
