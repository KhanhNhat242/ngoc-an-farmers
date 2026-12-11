'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { nb } from '@/lib/format'

export type ProcessStep = { icon: ReactNode; title: string; text: string }

/*
 * Đường cong quy trình (desktop), hệ tọa độ 1200×300, co giãn đều theo chiều rộng.
 * Tách thành từng đoạn: đoạn k kết thúc tại nút bước k → tô lần lượt từng đoạn để
 * thanh tiến trình "chạy" tới bước đang chọn mà không cần đo độ dài đường.
 */
const VB_W = 1200
const VB_H = 300
const SEGMENTS = [
  'M0 215 C 70 222, 120 240, 180 240',
  'M180 240 C 340 240, 420 60, 580 60',
  'M580 60 C 740 60, 770 228, 860 226 C 920 224, 950 172, 980 150',
]
const TAIL = 'M980 150 C 1040 106, 1120 100, 1200 104'
const NODES = [
  { x: 180, y: 240 },
  { x: 580, y: 60 },
  { x: 980, y: 150 },
]
/** Thời gian chạy mỗi đoạn (ms) */
const SEG_MS = 420

type State = { active: number; prev: number }

/** Độ trễ để đoạn/nút k đổi trạng thái đúng lúc đường tiến trình chạy tới (hoặc rút về) */
function delayFor(k: number, { active, prev }: State, isNode: boolean) {
  if (active > prev && k > prev && k <= active) return (k - prev - (isNode ? 0 : 1)) * SEG_MS
  if (active < prev && k > active && k <= prev) return (prev - k) * SEG_MS
  return 0
}

export function ProcessTimeline({ steps }: { steps: ProcessStep[] }) {
  const [state, setState] = useState<State>({ active: -1, prev: -1 })
  const { active, prev } = state
  const span = Math.max(1, Math.abs(active - prev))
  const go = (i: number) => setState((s) => (s.active === i ? s : { active: i, prev: s.active }))
  /** Không hover/focus phần tử nào → về mặc định: không bước nào active (-1) */
  const reset = () => go(-1)

  // Mobile: không có hover → bước nằm giữa màn hình tự thành bước đang chọn khi cuộn
  const mobileRef = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const list = mobileRef.current
    if (!list || !('IntersectionObserver' in window)) return
    const items = Array.from(list.querySelectorAll<HTMLElement>('[data-step]'))
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const idx = Number((e.target as HTMLElement).dataset.step)
          if (e.isIntersecting) go(idx)
          // Bước rời vùng giữa màn hình → bỏ active nếu nó đang là bước active
          else setState((s) => (s.active === idx ? { active: -1, prev: idx } : s))
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    items.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const segStyle = (k: number): CSSProperties => ({
    strokeDashoffset: k <= active ? 0 : 1,
    transitionDuration: `${SEG_MS}ms`,
    transitionDelay: `${delayFor(k, state, false)}ms`,
    // Chạy qua nhiều đoạn thì đi đều (linear) cho liền mạch; một đoạn thì êm dần
    transitionTimingFunction: span > 1 ? 'linear' : 'var(--ease-nature)',
  })
  const nodeDelay = (k: number): CSSProperties => ({ transitionDelay: `${delayFor(k, state, true)}ms` })

  const reached = (k: number) => k <= active

  const nodeClass = (k: number) =>
    [
      'grid h-14 w-14 place-items-center rounded-2xl border-[1.5px] transition-[background-color,border-color,color,transform,box-shadow] duration-300 ease-[var(--ease-nature)] motion-reduce:transition-none lg:h-16 lg:w-16',
      k === active
        ? 'scale-110 border-terracotta-deep bg-terracotta-deep text-ivory shadow-[var(--shadow-lift)]'
        : reached(k)
          ? 'border-terracotta-deep bg-sand-soft text-terracotta-deep'
          : 'border-earth/30 bg-ivory text-earth',
    ].join(' ')

  const number = (k: number, top = '-top-6') => (
    <span
      aria-hidden
      className={`pointer-events-none absolute ${top} right-0 select-none text-[6.5rem] font-semibold leading-none tabular-nums transition-colors duration-500 motion-reduce:transition-none xl:text-[8rem] ${
        k === active ? 'text-terracotta/20' : 'text-earth/[0.07]'
      }`}
    >
      {k + 1}
    </span>
  )

  const text = (s: ProcessStep, k: number) => (
    <>
      <h3
        className={`relative text-[1.25rem] font-semibold transition-colors duration-300 motion-reduce:transition-none lg:text-[1.375rem] ${
          k === active ? 'text-terracotta-deep' : 'text-earth-deep'
        }`}
      >
        {nb(s.title)}
      </h3>
      <p className="relative mt-2 text-[1rem] leading-relaxed text-muted">{nb(s.text)}</p>
    </>
  )

  return (
    <>
      {/* ── Desktop: đường cong ngang, bước 1 phía trên, bước 2–3 phía dưới ── */}
      <div className="hidden grid-cols-3 lg:grid">
        <ol className="contents">
          {steps.map((s, k) => (
            <li
              key={s.title}
              aria-current={k === active ? 'step' : undefined}
              onMouseEnter={() => go(k)}
              onMouseLeave={reset}
              className={`relative z-10 pr-6 ${
                k === 0 ? 'col-start-1 row-start-1 pl-[2%] pt-4' : 'row-start-3 pl-[28%] pt-2'
              } ${k === 1 ? 'col-start-2' : ''} ${k === 2 ? 'col-start-3' : ''}`}
            >
              {number(k)}
              <div className="max-w-[22rem]">{text(s, k)}</div>
            </li>
          ))}
        </ol>

        {/* Dải đường cong: kéo lên dưới chữ bước 1 (vùng trống phía trên đoạn đầu) */}
        <div className="relative col-span-3 row-start-2 mt-[-9%] aspect-[1200/300]">
          <svg viewBox={`0 0 ${VB_W} ${VB_H}`} aria-hidden className="absolute inset-0 h-full w-full overflow-visible" fill="none">
            <defs>
              <linearGradient id="process-grad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={VB_W} y2="0">
                <stop offset="0" stopColor="var(--color-sand)" />
                <stop offset="0.45" stopColor="var(--color-terracotta)" />
                <stop offset="1" stopColor="var(--color-terracotta-deep)" />
              </linearGradient>
            </defs>
            {/* Đường nền */}
            <path d={SEGMENTS.join(' ') + ' ' + TAIL} stroke="var(--color-earth)" strokeOpacity="0.16" strokeWidth="3" strokeLinecap="round" />
            {/* Thanh tiến trình */}
            {SEGMENTS.map((d, k) => (
              <path
                key={d}
                d={d}
                pathLength={1}
                stroke="url(#process-grad)"
                strokeWidth="4.5"
                strokeDasharray="1 1"
                className="transition-[stroke-dashoffset] motion-reduce:transition-none"
                style={segStyle(k)}
              />
            ))}
          </svg>

          {NODES.map((n, k) => (
            <button
              key={k}
              type="button"
              aria-label={`Bước ${k + 1}: ${steps[k].title}`}
              aria-pressed={k === active}
              onMouseEnter={() => go(k)}
              onMouseLeave={reset}
              onFocus={() => go(k)}
              onBlur={reset}
              onClick={() => go(k)}
              className="absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-2xl"
              style={{ left: `${(n.x / VB_W) * 100}%`, top: `${(n.y / VB_H) * 100}%` }}
            >
              <span className={nodeClass(k)} style={nodeDelay(k)}>
                {steps[k].icon}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Mobile/tablet: trục dọc, bước giữa màn hình tự sáng khi cuộn ── */}
      <ol ref={mobileRef} className="relative mx-auto max-w-[36rem] lg:hidden">

        {steps.map((s, k) => (
          <li
            key={s.title}
            data-step={k}
            aria-current={k === active ? 'step' : undefined}
            onMouseEnter={() => go(k)}
            onMouseLeave={reset}
            className="relative grid grid-cols-[3.5rem_1fr] gap-5 pb-10 last:pb-0"
          >
            {/* Đoạn trục nối tâm nút này với tâm nút kế tiếp; tô theo tiến trình */}
            {k < steps.length - 1 && (
              <span aria-hidden className="absolute left-7 top-7 h-full w-[3px] -translate-x-1/2 bg-earth/15">
                <span
                  className="absolute inset-0 origin-top bg-gradient-to-b from-sand to-terracotta-deep transition-transform motion-reduce:transition-none"
                  style={{ ...segStyle(k + 1), strokeDashoffset: undefined, transform: `scaleY(${k + 1 <= active ? 1 : 0})` }}
                />
              </span>
            )}
            <button
              type="button"
              aria-label={`Bước ${k + 1}: ${s.title}`}
              aria-pressed={k === active}
              onFocus={() => go(k)}
              onBlur={reset}
              onClick={() => go(k)}
              className="relative z-10 self-start rounded-2xl"
            >
              <span className={nodeClass(k)}>{s.icon}</span>
            </button>
            <div className="relative overflow-hidden pt-2">
              {number(k, 'top-0')}
              {text(s, k)}
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}
