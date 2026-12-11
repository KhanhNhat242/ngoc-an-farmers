'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { priceRanges } from '@/data/priceRanges'
import { sortProducts } from '@/lib/catalog'
import { useCatalog } from '@/components/providers/CatalogProvider'
import {
  LISTING_ANCHOR,
  PAGE_SIZE,
  filtersHref,
  matchFilters,
  pageHref,
  parseFilters,
  parsePage,
  type ProductFilters,
} from '@/lib/productFilters'
import { nb } from '@/lib/format'
import { IconClose } from '@/components/common/Icons'
import ProductGrid from './ProductGrid'
import FilterSidebar from './FilterSidebar'
import Pagination from './Pagination'
import GiftPackages from './GiftPackages'
import { GIFT_CATEGORY } from '@/config/giftPackages'

/** Bố cục sidebar lọc trái + lưới phải. Dùng cả làm fallback tĩnh (filters rỗng) trước khi đọc URL. */
export function ListingLayout({ filters: f, page: pageRaw = 1 }: { filters: ProductFilters; page?: number }) {
  const { products, categoryById, subcategoryById, occasionById } = useCatalog()
  const list = sortProducts(products.filter((p) => matchFilters(p, f)))
  // Phân trang 12 sản phẩm / trang; trang vượt quá thì về trang cuối
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
  const page = Math.min(pageRaw, totalPages)
  const start = (page - 1) * PAGE_SIZE
  const pageItems = list.slice(start, start + PAGE_SIZE)

  // Chip các lọc đang chọn, bấm để bỏ riêng từng lọc
  const chips = [
    f.nhom && { key: 'nhom', label: categoryById[f.nhom].name, href: filtersHref({ ...f, nhom: null, loai: null }) },
    f.loai && { key: 'loai', label: subcategoryById[f.loai].name, href: filtersHref({ ...f, loai: null }) },
    f.dip && { key: 'dip', label: occasionById[f.dip].label, href: filtersHref({ ...f, dip: null }) },
    f.gia && { key: 'gia', label: priceRanges.find((r) => r.id === f.gia)!.label, href: filtersHref({ ...f, gia: null }) },
  ].filter((c): c is { key: string; label: string; href: string } => !!c)

  return (
    <div className="grid gap-6 lg:grid-cols-[16rem_1fr] lg:gap-10 xl:grid-cols-[17.5rem_1fr]">
      <FilterSidebar filters={f} count={list.length} />

      <div id={LISTING_ANCHOR} className="min-w-0 scroll-mt-24">
        <div className="mb-5 flex flex-wrap items-center gap-2 lg:mb-6">
          <p aria-live="polite" className="mr-2 text-[0.9375rem] text-muted">
            {totalPages > 1 ? (
              <>
                Đang hiển thị{' '}
                <b className="text-earth-deep">
                  {start + 1}–{start + pageItems.length}
                </b>{' '}
                / {list.length} sản phẩm
              </>
            ) : (
              <>
                Đang hiển thị <b className="text-earth-deep">{list.length}</b> sản phẩm
              </>
            )}
          </p>
          {chips.map((c) => (
            <Link
              key={c.key}
              href={c.href}
              scroll={false}
              aria-label={`Bỏ lọc ${c.label}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-earth/35 bg-ivory px-3.5 text-[0.875rem] font-medium text-earth-deep transition-colors hover:border-earth hover:bg-sand-soft"
            >
              {c.label}
              <IconClose className="h-4 w-4" aria-hidden />
            </Link>
          ))}
        </div>

        {/* Ghi chú bán hàng của nhóm đang lọc (vd. Sản phẩm nhà Ngọc An) */}
        {f.nhom && categoryById[f.nhom].note && (
          <p className="mb-5 max-w-[38rem] rounded-xl border border-line bg-cream px-4 py-3 text-[0.9375rem] leading-relaxed text-earth-deep lg:mb-6">
            {nb(categoryById[f.nhom].note!)}.
          </p>
        )}

        {/* Nhóm Quà tặng: bảng 4 gói (REQUIREMENTS 14.13) */}
        {f.nhom === GIFT_CATEGORY && <GiftPackages filters={f} />}

        {list.length > 0 ? (
          <>
            <ProductGrid products={pageItems} layout="sidebar" key={`${filtersHref(f)}|${page}`} />
            <Pagination page={page} total={totalPages} href={(n) => pageHref(f, n)} />
          </>
        ) : (
          <div className="card px-6 py-12 text-center">
            <p className="font-display text-[1.3rem] font-semibold text-earth-deep">Chưa có sản phẩm phù hợp</p>
            <p className="mx-auto mt-2 max-w-[28rem] text-muted">
              {nb('Thử bỏ bớt một lọc, hoặc nhắn Zalo để Ngọc An chuẩn bị riêng cho bạn.')}
            </p>
            <Link href="/san-pham" scroll={false} className="btn btn-outline mt-6">
              Xem tất cả sản phẩm
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

export default function ProductListing() {
  const sp = useSearchParams()
  const catalog = useCatalog()
  return <ListingLayout filters={parseFilters((k) => sp.get(k), catalog)} page={parsePage(sp.get('trang'))} />
}
