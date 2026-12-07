'use client'

import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import { categories } from '@/data/categories'
import { occasions } from '@/data/occasions'
import { priceRanges } from '@/data/priceRanges'
import { products } from '@/data/products'
import { activeFilterCount, filtersHref, matchFilters, type ProductFilters } from '@/lib/productFilters'
import { cx } from '@/lib/format'
import { IconCheck, IconChevronDown, IconMinus, IconPlus } from '@/components/common/Icons'

type Option = { key: string; label: string; next: ProductFilters; active: boolean }

/** Khối lọc thu gọn được: <details> chạy cả khi chưa hydrate, không cần JS */
function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details open className="group border-b border-line py-3 last-of-type:border-b-0">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-display text-[1.05rem] font-semibold text-earth-deep [&::-webkit-details-marker]:hidden">
        {title}
        <IconMinus className="hidden h-5 w-5 shrink-0 text-earth group-open:block" aria-hidden />
        <IconPlus className="h-5 w-5 shrink-0 text-earth group-open:hidden" aria-hidden />
      </summary>
      {children}
    </details>
  )
}

function OptionList({ options }: { options: Option[] }) {
  return (
    <ul className="mt-1 space-y-0.5">
      {options.map((o) => {
        // Số sản phẩm nếu chọn mục này (giữ nguyên các nhóm lọc khác)
        const count = products.filter((p) => matchFilters(p, o.next)).length
        return (
          <li key={o.key}>
            <Link
              href={filtersHref(o.next)}
              scroll={false}
              aria-current={o.active ? 'true' : undefined}
              className={cx(
                'flex min-h-11 items-center gap-3 rounded-lg px-2 text-[0.9375rem] transition-colors duration-300 ease-[var(--ease-nature)]',
                o.active ? 'bg-sand-soft font-semibold text-earth-deep' : 'text-earth-deep hover:bg-cream',
              )}
            >
              {/* Ô chọn: có dấu ✓ khi chọn (không chỉ dựa vào màu) */}
              <span
                aria-hidden
                className={cx(
                  'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-300',
                  o.active ? 'border-earth bg-earth text-ivory' : 'border-earth bg-ivory',
                )}
              >
                {o.active && <IconCheck className="h-3.5 w-3.5" />}
              </span>
              <span className="flex-1">{o.label}</span>
              <span className={cx('text-[0.8125rem] tabular-nums', count ? 'text-muted' : 'text-muted/70')}>{count}</span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

/** Sidebar lọc bên trái /san-pham (REQUIREMENTS F1, F2, F12). Mobile: gom vào nút "Bộ lọc". */
export default function FilterSidebar({ filters: f, count }: { filters: ProductFilters; count: number }) {
  const [open, setOpen] = useState(false)
  const active = activeFilterCount(f)

  const groupOptions: Option[] = [
    { key: 'all', label: 'Tất cả', next: { ...f, nhom: null }, active: !f.nhom },
    ...categories.map((c) => ({ key: c.id, label: c.name, next: { ...f, nhom: c.id }, active: f.nhom === c.id })),
  ]
  const occasionOptions: Option[] = [
    { key: 'all', label: 'Mọi dịp', next: { ...f, dip: null }, active: !f.dip },
    ...occasions.map((o) => ({ key: o.id, label: o.label, next: { ...f, dip: o.id }, active: f.dip === o.id })),
  ]
  const priceOptions: Option[] = [
    { key: 'all', label: 'Mọi mức giá', next: { ...f, gia: null }, active: !f.gia },
    ...priceRanges.map((r) => ({ key: r.id, label: r.label, next: { ...f, gia: r.id }, active: f.gia === r.id })),
  ]

  return (
    <aside aria-label="Bộ lọc sản phẩm" className="lg:sticky lg:top-24 lg:max-h-[calc(100svh-7rem)] lg:self-start lg:overflow-y-auto lg:pr-1">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="bo-loc-san-pham"
        className="btn btn-outline w-full justify-between lg:hidden"
      >
        <span>
          Bộ lọc
          {active > 0 && <span className="ml-2 text-[0.875rem] font-normal">({active} đang chọn)</span>}
        </span>
        <IconChevronDown className={cx('h-5 w-5 transition-transform duration-300', open && 'rotate-180')} aria-hidden />
      </button>

      <div id="bo-loc-san-pham" className={cx('card mt-3 px-4 py-1 lg:mt-0 lg:block lg:px-5', !open && 'hidden')}>
        <FilterGroup title="Nhóm sản phẩm">
          <OptionList options={groupOptions} />
        </FilterGroup>
        <FilterGroup title="Dịp tặng / lễ">
          <OptionList options={occasionOptions} />
        </FilterGroup>
        <FilterGroup title="Khoảng giá">
          <OptionList options={priceOptions} />
        </FilterGroup>

        <div className={cx('flex flex-col gap-2 border-t border-line py-4', active === 0 && 'lg:hidden')}>
          {active > 0 && (
            <Link href="/san-pham" scroll={false} className="btn btn-earth w-full">
              Bỏ lọc
            </Link>
          )}
          <button type="button" onClick={() => setOpen(false)} className="btn btn-outline w-full lg:hidden">
            Xem {count} sản phẩm
          </button>
        </div>
      </div>
    </aside>
  )
}
