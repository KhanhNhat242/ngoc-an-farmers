'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { IconChevronLeft, IconChevronRight } from '@/components/common/Icons'
import { cx } from '@/lib/format'

/**
 * Dải sản phẩm cuộn ngang có nút ←/→ (trang chi tiết – "Có thể bạn cũng thích").
 * Thẻ render sẵn ở server, truyền vào qua children; mỗi con là 1 thẻ.
 * Cuộn bằng scroll-snap → vẫn vuốt được khi chưa hydrate; nút chỉ là lối tắt cho chuột / bàn phím.
 */
export default function ProductCarousel({
  title,
  note,
  children,
}: {
  title: string
  note?: string
  children: ReactNode[]
}) {
  const track = useRef<HTMLUListElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })

  const update = useCallback(() => {
    const el = track.current
    if (!el) return
    setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 })
  }, [])

  useEffect(() => {
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [update])

  const go = (dir: 1 | -1) => {
    const el = track.current
    if (!el) return
    const card = el.querySelector('li')
    const step = card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || '0') : el.clientWidth
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({ left: dir * step, behavior: reduce ? 'auto' : 'smooth' })
  }

  const arrow = (disabled: boolean) =>
    cx(
      'flex h-11 w-11 items-center justify-center rounded-full border border-earth text-earth-deep transition-colors duration-300',
      disabled ? 'opacity-35' : 'hover:bg-earth hover:text-ivory',
    )

  return (
    <div>
      <div className="mb-6 grid grid-cols-[1fr_auto] items-center gap-4 lg:mb-8 lg:grid-cols-[1fr_auto_1fr]">
        <span aria-hidden className="hidden lg:block" />
        <h2 className="text-[1.75rem] font-semibold leading-tight sm:text-[2.125rem] lg:text-center">{title}</h2>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => go(-1)} disabled={edge.start} aria-label="Xem sản phẩm trước" className={arrow(edge.start)}>
            <IconChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => go(1)} disabled={edge.end} aria-label="Xem sản phẩm tiếp" className={arrow(edge.end)}>
            <IconChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <ul
        ref={track}
        onScroll={update}
        // Mobile/tablet: tràn ra mép màn hình (bù padding của .container-x) để thấy thẻ kế tiếp ló ra
        className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 md:-mx-8 md:scroll-px-8 md:px-8 lg:mx-0 lg:scroll-px-0 lg:gap-6 lg:px-0"
      >
        {children.map((child, i) => (
          <li key={i} className="w-[72%] shrink-0 snap-start sm:w-[44%] md:w-[31%] lg:w-[calc((100%-4.5rem)/4)]">
            {child}
          </li>
        ))}
      </ul>
      {note && <p className="mt-4 text-[0.875rem] text-muted">{note}</p>}
    </div>
  )
}
