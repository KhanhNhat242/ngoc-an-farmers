import type { Product } from '@/types'

/** Khoảng giá tham khảo cho bộ lọc /san-pham (REQUIREMENTS F12). max không tính (min ≤ giá < max). */
// TODO(xac-nhan): mốc giá do dev chia theo giá tham khảo hiện có, chờ khách xác nhận
export const priceRanges = [
  { id: 'duoi-100k', label: 'Dưới 100.000 ₫', min: 0, max: 100_000 },
  { id: '100k-300k', label: '100.000 – 300.000 ₫', min: 100_000, max: 300_000 },
  { id: '300k-600k', label: '300.000 – 600.000 ₫', min: 300_000, max: 600_000 },
  { id: 'tu-600k', label: 'Từ 600.000 ₫', min: 600_000, max: Infinity },
] as const

export type PriceRangeId = (typeof priceRanges)[number]['id']

export const isPriceRangeId = (v: string | null | undefined): v is PriceRangeId =>
  !!v && priceRanges.some((r) => r.id === v)

export const inPriceRange = (p: Product, id: PriceRangeId) => {
  const r = priceRanges.find((x) => x.id === id)!
  return p.price !== null && p.price >= r.min && p.price < r.max
}
