import type { Category, CategoryId } from '@/types'

/** Đúng 7 nhóm, đúng thứ tự theo REQUIREMENTS mục 5 – không thêm/bớt/gộp. */
export const categories: Category[] = [
  {
    id: 'hoa-tuoi',
    name: 'Hoa tươi',
    hint: 'Bó hoa, bình hoa mọi dịp',
    slogan: 'yeuThuong',
    image: '/images/photos/flower-bouquet.webp',
    icon: 'flowers',
  },
  {
    id: 'trai-cay-tuoi',
    name: 'Trái cây tươi',
    hint: 'Trái Việt chọn lọc, giỏ trái cây',
    slogan: 'tuoiMoi',
    image: '/images/photos/fruit-fresh.webp',
    icon: 'fruit',
  },
  {
    id: 'nutrition',
    name: 'Nutrition',
    hint: 'Thực dưỡng, eat clean, OCOP',
    slogan: 'ocop',
    image: '/images/photos/nutrition.webp',
    icon: 'nutrition',
  },
  {
    id: 'qua-tang-mam-le',
    name: 'Quà tặng & mâm lễ hoa – trái cây',
    hint: 'Giỏ quà biếu, mâm ngũ quả',
    slogan: 'leNghi',
    image: '/images/photos/mam-ngu-qua.webp',
    icon: 'gifts',
  },
  {
    id: 'cay-xanh-phong-thuy',
    name: 'Cây xanh phong thủy',
    hint: 'Cây để bàn, cây trong phòng',
    slogan: 'sinhKhi',
    image: '/images/photos/plant-fengshui.webp',
    icon: 'plant',
  },
  {
    id: 'nha-ngoc-an',
    name: 'Sản phẩm nhà Ngọc An',
    hint: 'Nước ép, bánh bò, yaourt',
    slogan: 'tuoiMoi',
    image: '/images/photos/homemade-drinks.webp',
    icon: 'homemade',
  },
  {
    id: 'nhom-khac',
    name: 'Nhóm khác',
    hint: 'Vật tư trồng cây, đồ thờ cúng',
    slogan: 'binhAn',
    image: '/images/photos/garden-supplies.webp',
    icon: 'garden',
  },
]

export const categoryById = Object.fromEntries(
  categories.map((c) => [c.id, c]),
) as Record<CategoryId, Category>

export const isCategoryId = (v: string | null | undefined): v is CategoryId =>
  !!v && v in categoryById
