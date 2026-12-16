'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { SLOGANS, siteConfig } from '@/config/site'
import { nb } from '@/lib/format'
import { cmsImg, cmsText } from '@/lib/cmsEdit'
import { IconArrowRight, IconChevronLeft, IconChevronRight, IconZalo } from '@/components/common/Icons'
import type { HeroSlide } from '@/types/content'

/** Thời gian mỗi slide (ms). Thanh tiến trình chạy bằng CSS animation → tạm dừng được khi hover/focus/bấm dừng. */
const AUTOPLAY_MS = 6500

/** Chữ trồi lên từ sau mặt nạ overflow-hidden */
function Reveal({ show, delay = 0, children }: { show: boolean; delay?: number; children: ReactNode }) {
  return (
    <div className="overflow-hidden py-1">
      <div
        className={`transition-[translate,opacity] duration-[900ms] ease-[var(--ease-nature)] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
          show ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
        }`}
        style={{ transitionDelay: show ? `${delay}ms` : '0ms' }}
      >
        {children}
      </div>
    </div>
  )
}

const IconPause = (p: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
    <rect x="6.5" y="5" width="3.5" height="14" rx="1" />
    <rect x="14" y="5" width="3.5" height="14" rx="1" />
  </svg>
)
const IconPlay = (p: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
    <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
  </svg>
)

const ctrlBtn =
  'grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ivory/60 bg-earth-deep/30 text-ivory transition-colors duration-300 hover:bg-ivory hover:text-earth-deep active:scale-95'

/**
 * Hero dạng slider 6 nhóm sản phẩm, vừa 1 màn hình.
 * Tự chạy 6,5 giây/slide, dừng khi rê chuột/focus vào hero hoặc bấm nút dừng (WCAG 2.2.2).
 * prefers-reduced-motion: không tự chạy, không Ken Burns, không hiệu ứng chữ.
 * `edit`: trang xem trước của trình sửa trên giao diện (không tự chạy, chữ/ảnh sửa được).
 */
export default function Hero({ slides: SLIDES, edit }: { slides: HeroSlide[]; edit?: boolean }) {
  const TOTAL = SLIDES.length
  const [{ current, prev }, setPos] = useState({ current: 0, prev: -1 })
  const [ready, setReady] = useState(false)
  const [paused, setPaused] = useState(!!edit)
  const [hold, setHold] = useState(false)
  const touchX = useRef<number | null>(null)

  const goTo = useCallback(
    (i: number) => setPos((p) => (p.current === i ? p : { current: i, prev: p.current })),
    [],
  )
  const next = useCallback(() => setPos((p) => ({ current: (p.current + 1) % TOTAL, prev: p.current })), [TOTAL])
  const back = useCallback(
    () => setPos((p) => ({ current: (p.current - 1 + TOTAL) % TOTAL, prev: p.current })),
    [TOTAL],
  )

  // Bật hiệu ứng mở đầu sau lần render đầu (SSR vẫn có ảnh slide 1)
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [])

  const running = ready && !paused && !hold

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Các nhóm hàng của Ngọc An"
      className="relative isolate h-[calc(100svh-6.75rem)] max-h-[52rem] lg:h-[calc(100svh-7.25rem)] min-h-[38rem] w-full select-none overflow-hidden bg-earth-deep"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') next()
        if (e.key === 'ArrowLeft') back()
      }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        if (Math.abs(dx) > 50) (dx < 0 ? next : back)()
        touchX.current = null
      }}
    >
      <h1 className="sr-only">
        {siteConfig.name}: {SLOGANS.binhAn}
      </h1>

      {SLIDES.map((s, i) => {
        const active = i === current
        const leaving = i === prev
        const play = ready && active
        const at = `slides.${s.ref ?? i}`
        return (
          <article
            key={s.tab}
            {...cmsImg(edit, `${at}.image`)}
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${TOTAL}: ${s.tab}`}
            aria-hidden={!active}
            inert={!active}
            className={
              active
                ? 'absolute inset-0 z-20 transition-[clip-path] duration-[1300ms] ease-[cubic-bezier(0.77,0,0.18,1)] [clip-path:inset(0_0_0_0)] motion-reduce:transition-none'
                : leaving
                  ? 'absolute inset-0 z-10 [clip-path:inset(0_0_0_0)]'
                  : 'absolute inset-0 z-0 [clip-path:inset(0_0_0_100%)]'
            }
          >
            {/* Ảnh nền + Ken Burns nhẹ */}
            <Image
              src={s.image}
              alt={s.alt}
              fill
              sizes="100vw"
              preload={i === 0}
              className={`object-cover motion-reduce:scale-100 motion-reduce:transition-none ${
                play || leaving ? 'scale-100 transition-[scale] duration-[8000ms] ease-out' : 'scale-[1.1]'
              }`}
              style={s.focus ? { objectPosition: s.focus } : undefined}
            />

            {/* Lớp phủ nâu đất ấm (không dùng đen) để chữ trắng đạt tương phản */}
            <div className="absolute inset-0 bg-linear-to-t from-earth-deep/90 via-earth-deep/45 to-earth-deep/10 lg:bg-linear-to-r lg:from-earth-deep/85 lg:via-earth-deep/40 lg:to-transparent" />
            <div className="absolute inset-x-0 bottom-0 hidden h-2/5 bg-linear-to-t from-earth-deep/60 to-transparent lg:block" />
            {s.credit && (
              <a
                href={s.credit.href}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute right-3 top-3 z-10 rounded-full bg-earth-deep/55 px-2.5 py-1 text-[0.75rem] text-ivory/90 hover:underline"
              >
                {s.credit.text}
              </a>
            )}

            <div className="absolute inset-0 flex flex-col justify-end">
              <div className="container-x w-full pb-28 sm:pb-32 lg:pb-[min(11rem,18vh)]">
                <div className="max-w-[44rem] text-ivory">
                  <h2 className="text-[clamp(2.5rem,min(9vw,8.5vh),6rem)] font-semibold leading-[1.04] tracking-[-0.01em] text-ivory">
                    <Reveal show={play} delay={150}>
                      <span className="block" {...cmsText(edit, `${at}.titleLine1`)}>{nb(s.title[0])}</span>
                    </Reveal>
                    <Reveal show={play} delay={280}>
                      <span className="block italic text-sand" {...cmsText(edit, `${at}.titleLine2`)}>{nb(s.title[1])}</span>
                    </Reveal>
                  </h2>

                  <Reveal show={play} delay={420}>
                    <p className="mt-2 text-[0.8125rem] font-medium uppercase tracking-[0.14em] text-sand sm:text-[0.9375rem]" {...cmsText(edit, `${at}.subtitle`)}>
                      {nb(s.sub)}
                    </p>
                  </Reveal>

                  <Reveal show={play} delay={520}>
                    <p className="mt-3 max-w-[34rem] text-[1rem] leading-relaxed text-ivory/90 sm:text-[1.125rem] lg:mt-4" {...cmsText(edit, `${at}.description`)}>
                      {nb(s.desc)}
                    </p>
                  </Reveal>

                  <Reveal show={play} delay={620}>
                    <div className="mt-5 flex flex-wrap gap-3 lg:mt-7">
                      <Link href={`/san-pham?nhom=${s.cat}${s.loai ? `&loai=${s.loai}` : ''}`} className="btn btn-primary px-6! sm:px-7!">
                        <span {...cmsText(edit, `${at}.cta`)}>{s.cta}</span> <IconArrowRight className="h-5 w-5" />
                      </Link>
                      <a
                        href={siteConfig.links.zalo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn border-[1.5px] border-ivory/70 px-5! text-ivory transition-colors hover:bg-ivory hover:text-earth-deep sm:px-6!"
                      >
                        <IconZalo className="h-5 w-5 sm:h-6 sm:w-6" /> Hỏi qua Zalo
                      </a>
                    </div>
                  </Reveal>
                </div>
              </div>
            </div>
          </article>
        )
      })}

      {/* Thanh điều khiển: tab theo nhóm + tiến trình, dừng/chạy, trước/sau */}
      <div className="absolute inset-x-0 bottom-0 z-30">
        {/* pr chừa chỗ cột nút Zalo/Gọi nổi (52px, cách mép 16–24px) để không che nút điều khiển */}
        <div className="container-x flex items-end justify-between gap-4 pb-5 pr-[4.75rem]! sm:gap-6 sm:pb-7 sm:pr-[5.5rem]!">
          <div className="flex min-w-0 max-w-[52rem] flex-1 gap-2 sm:gap-3 xl:gap-4" role="group" aria-label="Chọn nhóm hàng">
            {SLIDES.map((s, i) => {
              const on = i === current
              return (
                <button
                  key={s.tab}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Xem slide ${s.tab}`}
                  aria-current={on ? 'true' : undefined}
                  className="group flex min-h-11 min-w-0 flex-auto cursor-pointer flex-col justify-end text-left text-ivory"
                >
                  <span
                    className={`hidden truncate text-[0.875rem] font-medium transition-opacity sm:block ${
                      on ? 'opacity-100' : 'opacity-65 group-hover:opacity-100'
                    }`}
                  >
                    {/* Dưới xl dùng tên ngắn (phần trước " – ") để 6 tab đủ chỗ, không bị cắt "…" */}
                    <span className="xl:hidden">{s.tab.split(' – ')[0]}</span>
                    <span className="hidden xl:inline">{s.tab}</span>
                  </span>
                  <span className="mt-2.5 block h-[3px] w-full overflow-hidden rounded-full bg-ivory/30">
                    {on && ready && (
                      <span
                        key={current}
                        className="hero-progress block h-full rounded-full bg-ivory"
                        style={{
                          animationDuration: `${AUTOPLAY_MS}ms`,
                          animationPlayState: running ? 'running' : 'paused',
                        }}
                        onAnimationEnd={next}
                      />
                    )}
                  </span>
                </button>
              )
            })}
          </div>

          {/* shrink-0: tab co lại (chữ cắt …) chứ không đẩy nút ra ngoài mép (lỗi QA ở 768px); trước/sau hiện từ md (ẩn ở mobile) */}
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => setPaused((v) => !v)}
              aria-label={paused ? 'Tiếp tục tự chuyển slide' : 'Dừng tự chuyển slide'}
              className={ctrlBtn}
            >
              {paused ? <IconPlay className="h-4 w-4" /> : <IconPause className="h-4 w-4" />}
            </button>
            <button type="button" onClick={back} aria-label="Slide trước" className={`${ctrlBtn} hidden md:grid`}>
              <IconChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={next} aria-label="Slide sau" className={`${ctrlBtn} hidden md:grid`}>
              <IconChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
