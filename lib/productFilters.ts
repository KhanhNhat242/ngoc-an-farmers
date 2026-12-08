import { isCategoryId, isSubcategoryId, subcategoryById } from '@/data/categories'
import { isOccasionId } from '@/data/occasions'
import { inPriceRange, isPriceRangeId, type PriceRangeId } from '@/data/priceRanges'
import type { CategoryId, OccasionId, Product, SubcategoryId } from '@/types'

/**
 * Bộ lọc trang /san-pham: ?nhom=…&loai=…&dip=…&gia=…&dac-trung=1 (mỗi nhóm chọn một mức; loai là nhóm con của nhom).
 * dacTrung: mục "Sản phẩm đặc trưng" trong khối Nhóm sản phẩm – loại trừ với nhom (vẫn đúng 6 nhóm, AGENTS §3).
 */
export type ProductFilters = {
  nhom: CategoryId | null
  dacTrung: boolean
  loai: SubcategoryId | null
  dip: OccasionId | null
  gia: PriceRangeId | null
}

export const EMPTY_FILTERS: ProductFilters = { nhom: null, dacTrung: false, loai: null, dip: null, gia: null }

export const parseFilters = (get: (key: string) => string | null): ProductFilters => {
  const loaiRaw = get('loai')
  const dip = get('dip')
  const gia = get('gia')
  const loai = isSubcategoryId(loaiRaw) ? loaiRaw : null
  const nhomRaw = get('nhom')
  // Có nhóm con → nhóm cha suy ra từ nhóm con (bỏ qua nhom lệch)
  const nhom = loai ? subcategoryById[loai].category : isCategoryId(nhomRaw) ? nhomRaw : null
  // Có nhóm → bỏ dac-trung (2 mục cùng khối, chỉ chọn một)
  const dacTrung = !nhom && get('dac-trung') === '1'
  return { nhom, dacTrung, loai, dip: isOccasionId(dip) ? dip : null, gia: isPriceRangeId(gia) ? gia : null }
}

export const matchFilters = (p: Product, f: ProductFilters) =>
  (!f.nhom || p.category === f.nhom) &&
  (!f.dacTrung || !!p.signature) &&
  (!f.loai || p.sub === f.loai) &&
  (!f.dip || p.occasions.includes(f.dip)) &&
  (!f.gia || inPriceRange(p, f.gia))

export const filtersHref = (f: ProductFilters) => {
  const q = new URLSearchParams()
  if (f.nhom) q.set('nhom', f.nhom)
  if (f.dacTrung && !f.nhom) q.set('dac-trung', '1')
  if (f.loai) q.set('loai', f.loai)
  if (f.dip) q.set('dip', f.dip)
  if (f.gia) q.set('gia', f.gia)
  const s = q.toString()
  return s ? `/san-pham?${s}` : '/san-pham'
}

/** Nhóm + nhóm con tính là 1 lọc */
export const activeFilterCount = (f: ProductFilters) => [f.nhom || f.dacTrung, f.dip, f.gia].filter(Boolean).length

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
