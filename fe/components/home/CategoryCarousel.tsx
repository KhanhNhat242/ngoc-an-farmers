'use client'

import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useCatalog } from '@/components/providers/CatalogProvider'
import { cx, nb } from '@/lib/format'
import { IconArrowRight } from '@/components/common/Icons'
import { categoryHref } from '@/lib/productFilters'

/** Quãng cuộn cho mỗi nhóm (svh). Tổng chiều cao khối = N bước + 1 màn hình ghim. */
const STEP_SVH = 38

/**
 * Carousel nhóm sản phẩm điều khiển bằng cuộn trang.
 * Khối được ghim (sticky) trong lúc cuộn qua section; mỗi bước cuộn → dải thẻ trượt phải sang trái,
 * thẻ kế tiếp phóng to vào khung lớn bên trái và mới hiện chữ. Thẻ chưa active chỉ có ảnh.
 * - Bấm / Tab tới thẻ nhỏ → cuộn tới bước của thẻ đó; bấm thẻ đang active → vào nhóm.
 * - prefers-reduced-motion: vẫn đổi thẻ theo cuộn nhưng không có chuyển động.
 *
 * Kích thước thẻ dùng biến CSS: --hl/--wl (thẻ lớn), --hs/--ws (thẻ nhỏ), --gap.
 * Thẻ đứng trước thẻ active luôn là thẻ nhỏ → độ dịch = active × (--ws + --gap), không cần đo DOM.
 */
export default function CategoryCarousel({ title, lead, allHref, allLabel }: {
  title: string
  lead: string
  allHref: string
  allLabel: string
}) {
  const { categories } = useCatalog()
  const N = categories.length
  const wrap = useRef<HTMLDivElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  /** Tiến trình cuộn trong khối (0 → 1) */
  const measure = useCallback(() => {
    const w = wrap.current
    const p = pin.current
    if (!w || !p) return null
    const top = parseFloat(getComputedStyle(p).top) || 0
    const rect = w.getBoundingClientRect()
    const total = w.offsetHeight - p.offsetHeight
    return { top, rect, total }
  }, [])

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const m = measure()
      if (!m || m.total <= 0) return
      const prog = Math.min(Math.max((m.top - m.rect.top) / m.total, 0), 0.9999)
      const i = Math.floor(prog * N)
      setActive((a) => (a === i ? a : i))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [measure, N])

  /** Cuộn trang tới giữa bước i */
  const goTo = useCallback(
    (i: number) => {
      const m = measure()
      if (!m) return
      const y = window.scrollY + m.rect.top - m.top + ((i + 0.5) / N) * m.total
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' })
    },
    [measure, N],
  )

  const onCardClick = (i: number) => (e: MouseEvent) => {
    if (i === active) return // thẻ active → vào trang nhóm
    e.preventDefault()
    goTo(i)
  }

  return (
    <div ref={wrap} style={{ height: `calc(${N * STEP_SVH}svh + 100svh)` }}>
      <div
        ref={pin}
        className={cx(
          'sticky top-16 flex h-[calc(100svh-4rem)] flex-col overflow-hidden lg:top-[4.5rem] lg:h-[calc(100svh-4.5rem)]',
          // Kích thước thẻ: mobile theo bề ngang, desktop theo chiều cao màn hình để luôn vừa 1 màn
          '[--gap:0.75rem] [--hl:min(52svh,30rem)] [--wl:min(70vw,calc(var(--hl)*0.8))] [--hs:calc(var(--hl)*0.56)] [--ws:calc(var(--hs)*0.78)]',
          'sm:[--gap:1rem] lg:[--gap:1.25rem] lg:[--hl:min(70svh,46rem)] lg:[--wl:calc(var(--hl)*0.78)] lg:[--hs:calc(var(--hl)*0.5)] lg:[--ws:calc(var(--hs)*0.8)]',
        )}
      >
        <div className="container-x relative flex h-full flex-col justify-center gap-6 py-6 lg:block lg:py-0">
          {/* Tiêu đề: mobile nằm trên; desktop đặt góc trên bên phải, phía trên dải thẻ nhỏ (như bố cục mẫu) */}
          <div className="lg:absolute lg:left-[calc(var(--wl)+2rem+var(--gap)*2)] lg:right-8 lg:top-[calc((100%-var(--hl))/2)] xl:left-[calc(var(--wl)+2rem+var(--gap)*3)]">
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
              <div className="max-w-[38rem]">
                <h2 id="cat-title" className="text-[clamp(1.75rem,3.2vw,3rem)] font-semibold leading-[1.1]">
                  {nb(title)}
                </h2>
                <p className="mt-3 text-[1rem] leading-relaxed text-muted lg:text-[1.0625rem]">{nb(lead)}</p>
              </div>
            </div>

            {/* Tiến trình: 7 vạch, bấm được để nhảy tới nhóm */}
            <div className="mt-5 flex items-center gap-4 lg:mt-7" role="group" aria-label="Chọn nhóm hàng">
              <span className="min-w-[3.5rem] text-[0.9375rem] font-semibold tabular-nums text-earth-deep" aria-live="polite">
                {active + 1} / {N}
              </span>
              <div className="flex flex-1 gap-1.5">
                {categories.map((c, i) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Xem nhóm ${c.name}`}
                    aria-current={i === active ? 'true' : undefined}
                    className="group flex h-11 flex-1 cursor-pointer items-center"
                  >
                    <span
                      className={cx(
                        'block h-[3px] w-full rounded-full transition-colors duration-500',
                        i <= active ? 'bg-earth-deep' : 'bg-earth/20 group-hover:bg-earth/45',
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Dải thẻ: căn đáy theo thẻ lớn, trượt sang trái theo bước */}
          <div className="relative lg:absolute lg:bottom-[calc((100%-var(--hl))/2)] lg:left-0 lg:right-0 lg:px-8">
            <ul
              className="flex items-end gap-[var(--gap)] transition-transform duration-[900ms] ease-[var(--ease-nature)] motion-reduce:transition-none"
              style={{ transform: `translateX(calc(${-active} * (var(--ws) + var(--gap))))` } as CSSProperties}
            >
              {categories.map((c, i) => {
                const on = i === active
                const past = i < active
                return (
                  <li
                    key={c.id}
                    className={cx(
                      'shrink-0 transition-[width,height,opacity] duration-[900ms] ease-[var(--ease-nature)] motion-reduce:transition-none',
                      on ? 'h-[var(--hl)] w-[var(--wl)]' : 'h-[var(--hs)] w-[var(--ws)]',
                      past && 'pointer-events-none opacity-0',
                    )}
                    aria-hidden={past || undefined}
                  >
                    <Link
                      href={categoryHref(c.id)}
                      onClick={onCardClick(i)}
                      onFocus={() => i !== active && goTo(i)}
                      tabIndex={past ? -1 : undefined}
                      aria-label={on ? `${c.name}: ${c.hint}. Xem nhóm` : `${c.name} (chọn để xem)`}
                      className="group relative block h-full w-full overflow-hidden rounded-[var(--radius-card)] bg-cream"
                    >
                      <Image
                        src={c.image}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 36vw, 72vw"
                        className={cx(
                          'object-cover transition-transform duration-[1200ms] ease-[var(--ease-nature)] motion-reduce:transition-none',
                          on ? 'scale-100' : 'scale-[1.06] group-hover:scale-100',
                        )}
                      />

                      {/* Chữ chỉ hiện trên thẻ active */}
                      <span
                        aria-hidden
                        className={cx(
                          'absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-earth-deep/85 to-transparent transition-opacity duration-500',
                          on ? 'opacity-100' : 'opacity-0',
                        )}
                      />
                      <span
                        aria-hidden
                        className={cx(
                          'absolute inset-x-0 bottom-0 flex flex-col p-5 text-ivory transition-[opacity,translate] ease-[var(--ease-nature)] motion-reduce:transition-none sm:p-6 lg:p-8',
                          on ? 'translate-y-0 opacity-100 delay-300 duration-700' : 'translate-y-4 opacity-0 duration-200',
                        )}
                      >
                        <span className="font-display text-[1.625rem] font-semibold leading-tight [text-wrap:balance] sm:text-[2rem] lg:text-[clamp(2rem,2.6vw,2.75rem)]">
                          {nb(c.name)}
                        </span>
                        <span className="mt-2 text-[0.9375rem] leading-snug text-ivory/90 sm:text-[1rem]">{nb(c.hint)}</span>
                        <span className="mt-4 inline-flex items-center gap-2 text-[0.9375rem] font-semibold">
                          Xem nhóm
                          <IconArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
                        </span>
                      </span>
                    </Link>
                  </li>
                )
              })}
              {/* Ô cuối (không phải 1 bước): lối tắt có ích để bước 7/7 không trống bên phải */}
              <li className="h-[var(--hs)] w-[var(--ws)] shrink-0">
                <Link
                  href={allHref}
                  className="group flex h-full w-full flex-col justify-end rounded-[var(--radius-card)] border border-earth/20 bg-cream p-5 transition-colors duration-300 hover:border-earth lg:p-6"
                >
                  <span className="font-display text-[1.25rem] font-semibold leading-tight text-earth-deep lg:text-[1.5rem]">
                    {nb('Xem tất cả sản phẩm')}
                  </span>
                  <span className="mt-1 text-[0.9375rem] text-earth">{nb('Lọc theo nhóm và dịp')}</span>
                  <IconArrowRight className="mt-3 h-6 w-6 text-earth-deep transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
