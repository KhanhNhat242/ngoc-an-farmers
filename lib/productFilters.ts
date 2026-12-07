import { isCategoryId } from '@/data/categories'
import { isOccasionId } from '@/data/occasions'
import { inPriceRange, isPriceRangeId, type PriceRangeId } from '@/data/priceRanges'
import type { CategoryId, OccasionId, Product } from '@/types'

/** Bộ lọc trang /san-pham: ?nhom=…&dip=…&gia=… (mỗi nhóm chọn một mức) */
export type ProductFilters = {
  nhom: CategoryId | null
  dip: OccasionId | null
  gia: PriceRangeId | null
}

export const EMPTY_FILTERS: ProductFilters = { nhom: null, dip: null, gia: null }

export const parseFilters = (get: (key: string) => string | null): ProductFilters => {
  const nhom = get('nhom')
  const dip = get('dip')
  const gia = get('gia')
  return {
    nhom: isCategoryId(nhom) ? nhom : null,
    dip: isOccasionId(dip) ? dip : null,
    gia: isPriceRangeId(gia) ? gia : null,
  }
}

export const matchFilters = (p: Product, f: ProductFilters) =>
  (!f.nhom || p.category === f.nhom) && (!f.dip || p.occasions.includes(f.dip)) && (!f.gia || inPriceRange(p, f.gia))

export const filtersHref = (f: ProductFilters) => {
  const q = new URLSearchParams()
  if (f.nhom) q.set('nhom', f.nhom)
  if (f.dip) q.set('dip', f.dip)
  if (f.gia) q.set('gia', f.gia)
  const s = q.toString()
  return s ? `/san-pham?${s}` : '/san-pham'
}

export const activeFilterCount = (f: ProductFilters) => [f.nhom, f.dip, f.gia].filter(Boolean).length
