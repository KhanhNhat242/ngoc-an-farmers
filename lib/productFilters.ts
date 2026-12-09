import { isCategoryId, isSubcategoryId, subcategoryById } from '@/data/categories'
import { isOccasionId } from '@/data/occasions'
import { inPriceRange, isPriceRangeId, type PriceRangeId } from '@/data/priceRanges'
import type { CategoryId, OccasionId, Product, SubcategoryId } from '@/types'

/**
 * Bộ lọc trang /san-pham: ?nhom=…&loai=…&dip=…&gia=… (mỗi nhóm chọn một mức; loai là nhóm con của nhom).
 * Link cũ ?dac-trung=1 (mục "Sản phẩm đặc trưng" trước 09/12) → nhóm Sản phẩm nhà Ngọc An.
 */
export type ProductFilters = {
  nhom: CategoryId | null
  loai: SubcategoryId | null
  dip: OccasionId | null
  gia: PriceRangeId | null
}

export const EMPTY_FILTERS: ProductFilters = { nhom: null, loai: null, dip: null, gia: null }

export const parseFilters = (get: (key: string) => string | null): ProductFilters => {
  const loaiRaw = get('loai')
  const dip = get('dip')
  const gia = get('gia')
  const loai = isSubcategoryId(loaiRaw) ? loaiRaw : null
  const nhomRaw = get('nhom')
  // Có nhóm con → nhóm cha suy ra từ nhóm con (bỏ qua nhom lệch)
  const nhom = loai
    ? subcategoryById[loai].category
    : isCategoryId(nhomRaw)
      ? nhomRaw
      : get('dac-trung') === '1'
        ? 'nha-ngoc-an'
        : null
  return { nhom, loai, dip: isOccasionId(dip) ? dip : null, gia: isPriceRangeId(gia) ? gia : null }
}

/** Nhóm chính + nhóm phụ (alsoIn) của sản phẩm */
export const productMemberships = (p: Product) => [{ category: p.category, sub: p.sub }, ...(p.alsoIn ?? [])]

export const matchFilters = (p: Product, f: ProductFilters) =>
  (!(f.nhom || f.loai) ||
    productMemberships(p).some((m) => (!f.nhom || m.category === f.nhom) && (!f.loai || m.sub === f.loai))) &&
  (!f.dip || p.occasions.includes(f.dip)) &&
  (!f.gia || inPriceRange(p, f.gia))

export const filtersHref = (f: ProductFilters) => {
  const q = new URLSearchParams()
  if (f.nhom) q.set('nhom', f.nhom)
  if (f.loai) q.set('loai', f.loai)
  if (f.dip) q.set('dip', f.dip)
  if (f.gia) q.set('gia', f.gia)
  const s = q.toString()
  return s ? `/san-pham?${s}` : '/san-pham'
}

/** Nhóm + nhóm con tính là 1 lọc */
export const activeFilterCount = (f: ProductFilters) => [f.nhom, f.dip, f.gia].filter(Boolean).length

/** Phân trang /san-pham: 12 sản phẩm mỗi trang, ?trang=2… (trang 1 không ghi lên URL). Đổi lọc → về trang 1. */
export const PAGE_SIZE = 12

export const parsePage = (raw: string | null) => {
  const n = Number(raw)
  return Number.isInteger(n) && n > 1 ? n : 1
}

/** Neo đầu lưới sản phẩm: chuyển trang thì cuộn về đây thay vì về đầu trang */
export const LISTING_ANCHOR = 'danh-sach-san-pham'

export const pageHref = (f: ProductFilters, page: number) => {
  const base = filtersHref(f)
  if (page <= 1) return `${base}#${LISTING_ANCHOR}`
  return `${base}${base.includes('?') ? '&' : '?'}trang=${page}#${LISTING_ANCHOR}`
}
