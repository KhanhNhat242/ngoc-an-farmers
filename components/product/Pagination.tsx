import Link from 'next/link'
import { cx } from '@/lib/format'
import { IconChevronLeft, IconChevronRight } from '@/components/common/Icons'

/** Dãy số trang rút gọn: 1 … 4 5 6 … 10 */
function pageItems(current: number, total: number): (number | 'gap')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const set = new Set([1, total, current - 1, current, current + 1])
  if (current <= 3) [2, 3, 4].forEach((n) => set.add(n))
  if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((n) => set.add(n))
  const nums = [...set].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b)
  const out: (number | 'gap')[] = []
  nums.forEach((n, i) => {
    if (i > 0 && n - nums[i - 1] > 1) out.push('gap')
    out.push(n)
  })
  return out
}

const cell =
  'inline-flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-[0.9375rem] font-medium tabular-nums transition-colors duration-300 ease-[var(--ease-nature)]'

/** Phân trang danh sách sản phẩm (link thật → chạy cả khi chưa hydrate, có thể chia sẻ URL) */
export default function Pagination({
  page,
  total,
  href,
}: {
  page: number
  total: number
  href: (page: number) => string
}) {
  if (total <= 1) return null
  const prev = page > 1 ? page - 1 : null
  const next = page < total ? page + 1 : null

  return (
    <nav aria-label="Phân trang sản phẩm" className="mt-10 flex justify-center lg:mt-12">
      <ul className="flex flex-wrap items-center justify-center gap-1.5">
        <li>
          {prev ? (
            <Link href={href(prev)} aria-label="Trang trước" className={cx(cell, 'border border-earth/35 text-earth-deep hover:border-earth hover:bg-sand-soft')}>
              <IconChevronLeft className="h-5 w-5" aria-hidden />
            </Link>
          ) : (
            <span aria-hidden className={cx(cell, 'border border-line text-muted/50')}>
              <IconChevronLeft className="h-5 w-5" />
            </span>
          )}
        </li>

        {pageItems(page, total).map((n, i) =>
          n === 'gap' ? (
            <li key={`gap-${i}`} aria-hidden className="px-1 text-muted">
              …
            </li>
          ) : (
            <li key={n}>
              <Link
                href={href(n)}
                aria-label={`Trang ${n}`}
                aria-current={n === page ? 'page' : undefined}
                className={cx(
                  cell,
                  n === page
                    ? 'bg-earth-deep text-ivory'
                    : 'text-earth-deep hover:bg-sand-soft',
                )}
              >
                {n}
              </Link>
            </li>
          ),
        )}

        <li>
          {next ? (
            <Link href={href(next)} aria-label="Trang sau" className={cx(cell, 'border border-earth/35 text-earth-deep hover:border-earth hover:bg-sand-soft')}>
              <IconChevronRight className="h-5 w-5" aria-hidden />
            </Link>
          ) : (
            <span aria-hidden className={cx(cell, 'border border-line text-muted/50')}>
              <IconChevronRight className="h-5 w-5" />
            </span>
          )}
        </li>
      </ul>
    </nav>
  )
}
