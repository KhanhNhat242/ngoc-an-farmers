'use client'

import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import { priceRanges } from '@/data/priceRanges'
import { useCatalog } from '@/components/providers/CatalogProvider'
import { activeFilterCount, filtersHref, searchProducts, type ProductFilters } from '@/lib/productFilters'
import { cx } from '@/lib/format'
import { IconChevronDown } from '@/components/common/Icons'

type Option = {
  key: string
  label: string
  next: ProductFilters
  active: boolean
  nested?: boolean
  /** Nhóm con: có thì thay số lượng bằng nút mở/đóng */
  subs?: Option[]
  /** Mở sẵn danh sách con (nhóm đang chọn) */
  defaultOpen?: boolean
}

/** Khối lọc thu gọn được: <details> chạy cả khi chưa hydrate, không cần JS */
function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details open className="group border-b border-line py-3 last-of-type:border-b-0">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-display text-[1.05rem] font-semibold text-earth-deep [&::-webkit-details-marker]:hidden">
        {title}
        <IconChevronDown
          className="h-5 w-5 shrink-0 text-earth transition-transform duration-300 ease-[var(--ease-nature)] group-open:rotate-180"
          aria-hidden
        />
      </summary>
      {children}
    </details>
  )
}

function OptionLink({ o, trailing, onSelect }: { o: Option; trailing?: ReactNode; onSelect?: () => void }) {
  return (
    <Link
      href={filtersHref(o.next)}
      scroll={false}
      onClick={onSelect}
      aria-current={o.active ? 'true' : undefined}
      className={cx(
        'flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg pl-2 text-[0.9375rem] transition-colors duration-300 ease-[var(--ease-nature)]',
        // Có số lượng: cột số rộng 44px sát mép phải, thẳng tâm với nút mũi tên của dòng có nhóm con
        trailing ? 'pr-0' : 'pr-2',
        o.nested && 'text-[0.875rem]',
        o.active ? 'bg-sand-soft font-semibold text-earth-deep' : 'text-earth-deep hover:bg-cream',
      )}
    >
      {/* Mục đang chọn: nền cát nhạt + chữ đậm (không chỉ dựa vào màu) */}
      <span className="flex-1">{o.label}</span>
      {trailing}
    </Link>
  )
}

/** Số sản phẩm nếu chọn mục này (giữ nguyên các nhóm lọc khác) */
function Count({ next }: { next: ProductFilters }) {
  const { products, categoryById, subcategoryById } = useCatalog()
  // Tính cả từ khóa tìm (nếu có)
  const count = searchProducts(products, next, { categoryById, subcategoryById }).length
  return <span className={cx('w-11 shrink-0 text-center text-[0.8125rem] tabular-nums', count ? 'text-muted' : 'text-muted/70')}>{count}</span>
}

function OptionList({ options }: { options: Option[] }) {
  // Người dùng tự mở/đóng thì ghi đè; chưa đụng tới thì nhóm đang chọn (defaultOpen) mở sẵn.
  // Dạng "ghi đè" thay vì state khởi tạo 1 lần → khi đổi nhóm qua URL, nhóm mới chọn vẫn tự mở.
  const [override, setOverride] = useState<Record<string, boolean>>({})
  const isOpenOf = (o: Option) => override[o.key] ?? !!o.defaultOpen
  const setOpen = (key: string, value: boolean) => setOverride((prev) => ({ ...prev, [key]: value }))

  return (
    <ul className="mt-1 space-y-0.5">
      {options.map((o) => {
        if (!o.subs?.length) {
          return (
            <li key={o.key}>
              <OptionLink o={o} trailing={<Count next={o.next} />} />
            </li>
          )
        }
        const isOpen = isOpenOf(o)
        const listId = `nhom-con-${o.key}`
        return (
          <li key={o.key}>
            <div className="flex items-center gap-1">
              <OptionLink o={o} onSelect={() => setOpen(o.key, true)} />
              <button
                type="button"
                onClick={() => setOpen(o.key, !isOpen)}
                aria-expanded={isOpen}
                aria-controls={listId}
                aria-label={`${isOpen ? 'Ẩn' : 'Hiện'} nhóm con của ${o.label}`}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-earth transition-colors hover:bg-cream"
              >
                <IconChevronDown
                  className={cx('h-5 w-5 transition-transform duration-300 ease-[var(--ease-nature)]', isOpen && 'rotate-180')}
                  aria-hidden
                />
              </button>
            </div>
            <ul id={listId} hidden={!isOpen} className="mt-0.5 ml-4 space-y-0.5 border-l border-line pl-2">
              {o.subs.map((s) => (
                <li key={s.key}>
                  <OptionLink o={s} trailing={<Count next={s.next} />} />
                </li>
              ))}
            </ul>
          </li>
        )
      })}
    </ul>
  )
}

/** Sidebar lọc bên trái /san-pham (REQUIREMENTS F1, F2, F12). Mobile: gom vào nút "Bộ lọc". */
export default function FilterSidebar({ filters: f, count }: { filters: ProductFilters; count: number }) {
  const [open, setOpen] = useState(false)
  const { categories, occasions } = useCatalog()
  const active = activeFilterCount(f)

  // Nhóm có nhóm con: bấm nút ▾ để mở danh sách con (nhóm đang chọn mở sẵn)
  const groupOptions: Option[] = [
    { key: 'all', label: 'Tất cả', next: { ...f, nhom: null, loai: null }, active: !f.nhom },
    // 6 nhóm đúng thứ tự data/categories.ts (REQUIREMENTS mục 5, chốt lại 09/12)
    ...categories.map((c) => ({
      key: c.id,
      label: c.name,
      next: { ...f, nhom: c.id, loai: null },
      active: f.nhom === c.id && !f.loai,
      defaultOpen: f.nhom === c.id,
      subs: (c.subs ?? []).map((sc) => ({
        key: sc.id,
        label: sc.name,
        next: { ...f, nhom: c.id, loai: sc.id },
        active: f.loai === sc.id,
        nested: true,
      })),
    })),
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

      {/* Mobile: chọn một mục lọc (link) xong thì tự đóng bảng lọc; nút ▾ mở nhóm con là <button> nên không đóng */}
      <div
        id="bo-loc-san-pham"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a')) setOpen(false)
        }}
        className={cx('card mt-3 px-4 py-1 lg:mt-0 lg:block lg:px-5', !open && 'hidden')}
      >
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
