'use client'

import { useEffect, useState } from 'react'
import { cx } from '@/lib/format'

type TocItem = { id: string; title: string }

/**
 * Mục lục trang Chính sách bán hàng (theo mẫu khách 08/12/2026): cột trái dính khi cuộn (desktop),
 * mục đang đọc tô nền nâu đất. Mobile: thu gọn trong <details>.
 */
export function PolicyToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id)

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => !!el)
    if (!els.length) return
    let frame = 0
    const update = () => {
      frame = 0
      // Mốc đọc: ~35% chiều cao màn hình (luôn thấp hơn scroll-mt-28 = 112px để bấm mục lục là active đúng mục)
      const line = Math.max(140, window.innerHeight * 0.35)
      // Mục đang đọc = mục CUỐI CÙNG có đầu mục đã đi qua mốc đọc
      let current = els[0].id
      for (const el of els) {
        if (el.getBoundingClientRect().top <= line) current = el.id
        else break
      }
      // Cuộn chạm đáy trang: mục cuối có thể không bao giờ chạm mốc → chọn mục cuối
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      if (atBottom) current = els[els.length - 1].id
      setActive(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [items])

  const list = (
    <ol className="space-y-1">
      {items.map((it, i) => {
        const on = it.id === active
        return (
          <li key={it.id}>
            <a
              href={`#${it.id}`}
              onClick={() => setActive(it.id)}
              aria-current={on ? 'location' : undefined}
              className={cx(
                'flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-[0.9375rem] leading-snug transition-colors',
                on ? 'bg-earth-deep font-medium text-ivory' : 'text-earth hover:bg-sand/40',
              )}
            >
              <span className={cx('w-5 shrink-0 text-right tabular-nums', on ? 'text-sand' : 'text-muted')}>{i + 1}.</span>
              {it.title}
            </a>
          </li>
        )
      })}
    </ol>
  )

  return (
    <>
      {/* Mobile / tablet */}
      <details className="group rounded-[var(--radius-card)] border border-line bg-ivory lg:hidden">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-4 py-3 font-semibold text-earth-deep">
          Mục lục
          <span aria-hidden className="transition-transform group-open:rotate-180">
            ▾
          </span>
        </summary>
        <nav aria-label="Mục lục chính sách" className="px-2 pb-3">
          {list}
        </nav>
      </details>

      {/* Desktop: dính khi cuộn */}
      <nav aria-label="Mục lục chính sách" className="sticky top-24 hidden lg:block">
        <p className="mb-3 px-3 font-semibold text-earth-deep">Mục lục</p>
        {list}
      </nav>
    </>
  )
}
