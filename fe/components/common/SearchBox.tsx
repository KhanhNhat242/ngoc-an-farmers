'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { cx } from '@/lib/format'
import { EMPTY_FILTERS, filtersHref, type ProductFilters } from '@/lib/productFilters'
import { cleanQuery, MAX_QUERY } from '@/lib/search'
import { IconClose, IconSearch } from '@/components/common/Icons'

/**
 * Ô tìm sản phẩm (header, menu mobile, trang /san-pham). Gửi → /san-pham?q=… (giữ các lọc đang chọn nếu có `filters`).
 * Tìm không phân biệt dấu (lib/search.ts). Form GET thật → vẫn chạy khi chưa hydrate.
 */
export default function SearchBox({
  filters,
  defaultValue = '',
  autoFocus,
  className,
  onDone,
}: {
  filters?: ProductFilters
  defaultValue?: string
  autoFocus?: boolean
  className?: string
  onDone?: () => void
}) {
  const router = useRouter()
  const [value, setValue] = useState(defaultValue)

  return (
    <form
      role="search"
      action="/san-pham"
      onSubmit={(e) => {
        e.preventDefault()
        const q = cleanQuery(value)
        router.push(filtersHref({ ...(filters ?? EMPTY_FILTERS), q }), {
          scroll: !filters,
        })
        onDone?.()
      }}
      className={cx('relative flex items-center', className)}
    >
      <input
        type="search"
        name="q"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        maxLength={MAX_QUERY}
        placeholder="Tìm hoa, trái cây, quà tặng…"
        aria-label="Tìm sản phẩm"
        autoFocus={autoFocus}
        enterKeyHint="search"
        className="h-[3.25rem] w-full rounded-full border border-earth/45 bg-white pl-5 pr-[6.25rem] text-[1rem] text-ink placeholder:text-muted focus:border-earth focus:outline-none focus:ring-2 focus:ring-sand [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => setValue('')}
          aria-label="Xóa từ khóa"
          className="absolute right-[3.25rem] inline-flex size-11 items-center justify-center text-muted hover:text-earth-deep"
        >
          <IconClose className="h-4 w-4" />
        </button>
      )}
      <button
        type="submit"
        aria-label="Tìm"
        className="absolute right-1 inline-flex size-11 items-center justify-center rounded-full bg-earth text-white transition-colors hover:bg-earth-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-earth"
      >
        <IconSearch className="h-5 w-5" aria-hidden />
      </button>
    </form>
  )
}
