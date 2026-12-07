import Link from 'next/link'
import { categories } from '@/data/categories'
import { occasions } from '@/data/occasions'
import { cx } from '@/lib/format'
import type { CategoryId, OccasionId } from '@/types'
import BrandIcon from '@/components/common/BrandIcon'
import { IconCheck, IconClose } from '@/components/common/Icons'

const hrefOf = (nhom: string | null, dip: string | null) => {
  const q = new URLSearchParams()
  if (nhom) q.set('nhom', nhom)
  if (dip) q.set('dip', dip)
  const s = q.toString()
  return s ? `/san-pham?${s}` : '/san-pham'
}

/** Bộ lọc kép Nhóm × Dịp (?nhom=…&dip=…) – dùng Link nên chạy cả khi chưa hydrate */
export default function FilterBar({
  nhom,
  dip,
  count,
}: {
  nhom: CategoryId | null
  dip: OccasionId | null
  count?: number
}) {
  /* Micro-interaction: chip đổi màu mượt, nhấn co nhẹ, chip đang chọn có dấu ✓ (không chỉ dựa vào màu) */
  const chip = (active: boolean, solemn = false) =>
    cx(
      'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-[0.9375rem] font-medium',
      'transition-[background-color,border-color,color,transform] duration-300 ease-[var(--ease-nature)]',
      !solemn && 'active:scale-[0.96]',
      active
        ? 'border-earth bg-earth text-ivory'
        : 'border-earth/35 bg-ivory text-earth-deep hover:border-earth hover:bg-sand-soft',
    )
  const tick = (active: boolean) => active && <IconCheck className="h-4 w-4 shrink-0" />

  return (
    <div className="card mb-8 p-4 sm:p-5 lg:mb-10 lg:p-6">
      <div className="grid gap-4 lg:grid-cols-[9rem_1fr] lg:items-start lg:gap-x-6">
        <p className="eyebrow pt-2.5">Nhóm</p>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          <Link href={hrefOf(null, dip)} scroll={false} className={chip(!nhom)} aria-current={!nhom ? 'true' : undefined}>
            {tick(!nhom)}
            Tất cả
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={hrefOf(c.id, dip)}
              scroll={false}
              className={chip(nhom === c.id)}
              aria-current={nhom === c.id ? 'true' : undefined}
            >
              {nhom === c.id ? tick(true) : <BrandIcon icon={c.icon} className="h-5 w-5" />}
              {c.name}
            </Link>
          ))}
        </div>

        <p className="eyebrow whitespace-nowrap pt-2.5">Dịp tặng / lễ</p>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          <Link href={hrefOf(nhom, null)} scroll={false} className={chip(!dip)} aria-current={!dip ? 'true' : undefined}>
            {tick(!dip)}
            Mọi dịp
          </Link>
          {occasions.map((o) => (
            <Link
              key={o.id}
              href={hrefOf(nhom, o.id)}
              scroll={false}
              className={chip(dip === o.id, o.solemn)}
              aria-current={dip === o.id ? 'true' : undefined}
            >
              {tick(dip === o.id)}
              {o.label}
            </Link>
          ))}
        </div>
      </div>

      {(nhom || dip || count !== undefined) && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-[0.875rem] text-muted">
          <p aria-live="polite">
            {count !== undefined ? (
              <>
                Đang hiển thị <b className="text-earth-deep">{count}</b> sản phẩm
              </>
            ) : null}
          </p>
          {(nhom || dip) && (
            <Link href="/san-pham" scroll={false} className="inline-flex items-center gap-1.5 font-semibold text-terracotta-deep hover:underline">
              <IconClose className="h-4 w-4" /> Bỏ lọc
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
