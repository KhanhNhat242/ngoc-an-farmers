import type { Catalog } from '@/lib/catalog'
import { inPriceRange, isPriceRangeId, type PriceRangeId } from '@/data/priceRanges'
import type { CategoryId, GiftPackageId, OccasionId, Product, SubcategoryId } from '@/types'
import { cleanQuery, searchScore } from '@/lib/search'
import { GIFT_CATEGORY, isGiftPackageId } from '@/config/giftPackages'
import { isGiftRecipientId, type GiftRecipientId } from '@/config/giftRecipients'

/**
 * Bộ lọc trang /san-pham: ?q=…&nhom=…&loai=…&dip=…&gia=…&goi=…&tang=… (mỗi nhóm chọn một mức; loai là nhóm con của nhom;
 * q = từ khóa tìm, không phân biệt dấu). goi (gói quà theo giá) và tang (dành tặng ai) chỉ dùng trong nhóm Quà tặng:
 * có goi/tang mà thiếu nhom → hiểu là nhom=qua-tang; nhom khác thì bỏ qua goi/tang.
 * Lọc nhóm con cha (vd. Hoa & trái cây) gồm cả nhóm con của nó (Mâm dâng lễ).
 * Link cũ ?dac-trung=1 (mục "Sản phẩm đặc trưng" trước 09/12) → nhóm Sản phẩm nhà Ngọc An.
 */
export type ProductFilters = {
  nhom: CategoryId | null
  loai: SubcategoryId | null
  dip: OccasionId | null
  gia: PriceRangeId | null
  /** Gói quà (config/giftPackages.ts) – chỉ với nhom = qua-tang */
  goi: GiftPackageId | null
  /** Dành tặng (config/giftRecipients.ts) – chỉ với nhom = qua-tang */
  tang: GiftRecipientId | null
  /** Từ khóa tìm kiếm (lib/search.ts) */
  q: string | null
}

export const EMPTY_FILTERS: ProductFilters = { nhom: null, loai: null, dip: null, gia: null, goi: null, tang: null, q: null }

/** Đổi nhóm (và nhóm con): rời Quà tặng thì bỏ luôn lọc gói / người nhận */
export const withCategory = (f: ProductFilters, nhom: CategoryId | null, loai: SubcategoryId | null = null): ProductFilters =>
  nhom === GIFT_CATEGORY ? { ...f, nhom, loai } : { ...f, nhom, loai, goi: null, tang: null }

export const parseFilters = (
  get: (key: string) => string | null,
  { isCategoryId, isSubcategoryId, isOccasionId, subcategoryById }: Catalog,
): ProductFilters => {
  const loaiRaw = get('loai')
  const dip = get('dip')
  const gia = get('gia')
  const loai = isSubcategoryId(loaiRaw) ? loaiRaw : null
  const goiRaw = get('goi')
  const tangRaw = get('tang')
  const goi = isGiftPackageId(goiRaw) ? goiRaw : null
  const tang = isGiftRecipientId(tangRaw) ? tangRaw : null
  const nhomRaw = get('nhom')
  // Có nhóm con → nhóm cha suy ra từ nhóm con (bỏ qua nhom lệch); chỉ có gói / người nhận → Quà tặng
  const nhom = loai
    ? subcategoryById[loai].category
    : isCategoryId(nhomRaw)
      ? nhomRaw
      : get('dac-trung') === '1'
        ? 'nha-ngoc-an'
        : goi || tang
          ? GIFT_CATEGORY
          : null
  const gift = nhom === GIFT_CATEGORY
  return {
    nhom,
    loai,
    dip: isOccasionId(dip) ? dip : null,
    gia: isPriceRangeId(gia) ? gia : null,
    goi: gift ? goi : null,
    tang: gift ? tang : null,
    q: cleanQuery(get('q')),
  }
}

/** Nhóm con được tính khi lọc `loai`: chính nó + các nhóm con có parent = nó */
export const subWithChildren = (loai: SubcategoryId, catalog: Pick<Catalog, 'subcategoryById'>): SubcategoryId[] => [
  loai,
  ...Object.values(catalog.subcategoryById)
    .filter((s) => s.parent === loai)
    .map((s) => s.id),
]

/** Nhóm chính + nhóm phụ (alsoIn) của sản phẩm */
export const productMemberships = (p: Product) => [{ category: p.category, sub: p.sub }, ...(p.alsoIn ?? [])]

/** Lọc + tìm; có từ khóa thì xếp theo độ liên quan (giữ thứ tự sẵn có khi bằng điểm) */
export const searchProducts = (list: Product[], f: ProductFilters, catalog: Pick<Catalog, 'categoryById' | 'subcategoryById'>) => {
  const subs = f.loai ? subWithChildren(f.loai, catalog) : undefined
  const matched = list.filter((p) => matchFilters(p, f, subs))
  if (!f.q) return matched
  const q = f.q
  return matched
    .map((p, i) => ({ p, i, s: searchScore(p, q, catalog) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.p)
}

/** subs: các nhóm con chấp nhận khi lọc `loai` (mặc định chỉ đúng `loai`; dùng subWithChildren để gồm nhóm con) */
export const matchFilters = (p: Product, f: ProductFilters, subs: readonly SubcategoryId[] | undefined = f.loai ? [f.loai] : undefined) =>
  (!(f.nhom || f.loai) ||
    productMemberships(p).some(
      (m) => (!f.nhom || m.category === f.nhom) && (!subs || (!!m.sub && subs.includes(m.sub))),
    )) &&
  (!f.dip || p.occasions.includes(f.dip)) &&
  (!f.gia || inPriceRange(p, f.gia)) &&
  (!f.goi || p.goi === f.goi) &&
  (!f.tang || !!p.recipients?.includes(f.tang))

/** Trang riêng của nhóm (SEO: tiêu đề, H1, canonical riêng) – app/san-pham/nhom/[nhom] */
export const categoryHref = (id: CategoryId) => `/san-pham/nhom/${id}`

export const filtersHref = (f: ProductFilters) => {
  // Chỉ lọc theo nhóm → trang riêng của nhóm; có thêm lọc khác → /san-pham?…
  if (f.nhom && !f.loai && !f.dip && !f.gia && !f.goi && !f.tang && !f.q) return categoryHref(f.nhom)
  const q = new URLSearchParams()
  if (f.q) q.set('q', f.q)
  if (f.nhom) q.set('nhom', f.nhom)
  if (f.loai) q.set('loai', f.loai)
  if (f.dip) q.set('dip', f.dip)
  if (f.gia) q.set('gia', f.gia)
  if (f.goi) q.set('goi', f.goi)
  if (f.tang) q.set('tang', f.tang)
  const s = q.toString()
  return s ? `/san-pham?${s}` : '/san-pham'
}

/** Nhóm + nhóm con tính là 1 lọc */
export const activeFilterCount = (f: ProductFilters) => [f.nhom, f.dip, f.gia, f.goi, f.tang].filter(Boolean).length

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
