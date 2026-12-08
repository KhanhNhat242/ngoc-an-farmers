'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { SLOGANS, siteConfig } from '@/config/site'
import { categoryById } from '@/data/categories'
import { categoryRef, heroRef } from '@/config/demo'
import { nb } from '@/lib/format'
import { IconArrowRight, IconChevronLeft, IconChevronRight, IconZalo } from '@/components/common/Icons'
import type { CategoryId, SubcategoryId } from '@/types'

/** Thời gian mỗi slide (ms). Thanh tiến trình chạy bằng CSS animation → tạm dừng được khi hover/focus/bấm dừng. */
const AUTOPLAY_MS = 6500

type Slide = {
  cat: CategoryId
  tab: string
  title: [string, string]
  sub: string
  desc: string
  cta: string
  alt: string
  /** object-position cho ảnh vuông trên khung ngang */
  focus?: string
  /** Ảnh riêng cho slide (mặc định dùng ảnh nhóm ở data/categories) */
  image?: string
  /** Nhóm con (nhiều slide cùng nhóm thì phân biệt bằng nhóm con) */
  loai?: SubcategoryId
  /** Ghi nguồn bắt buộc cho ảnh CC BY-SA (hiện chữ nhỏ góc trên phải slide) */
  credit?: { text: string; href: string }
}

/** 5 lĩnh vực chính. Ảnh lấy từ data/categories (đã có credit), slogan nguyên văn từ config/site. */
const SLIDES: Slide[] = [
  {
    cat: 'hoa-tuoi',
    tab: 'Hoa tươi',
    title: ['Vào Ngọc An - ', 'chạm Bình An'],
    sub: siteConfig.taglineHero,
    desc: 'Hoa tuyển chọn, nhập mới mỗi ngày. Bó hoa, hoa để bàn, hoa chúc mừng và hoa cúng lễ được cắm theo từng dịp, mẫu thực tế giống 80–90% ảnh.',
    cta: 'Xem hoa tươi',
    alt: 'Bó hoa tươi nhiều màu được gói sẵn để làm quà tặng',
  },
  {
    cat: 'trai-cay-tuoi',
    tab: 'Trái cây',
    title: ['Trái cây tươi', ''],
    sub: SLOGANS.tuoiMoi,
    desc: 'Ưu tiên trái cây Việt chất lượng cao: hàng xuất khẩu, hữu cơ, canh tác sạch đạt VietGAP/GlobalGAP. Bổ sung một số loại nhập khẩu chính ngạch.',
    cta: 'Xem trái cây',
    alt: 'Trái cây Việt tươi chín mọng bày trên bàn gỗ',
  },
  {
    cat: 'dinh-duong',
    tab: 'Dinh dưỡng',
    title: ['Thực phẩm', 'dinh dưỡng'],
    sub: 'Thực dưỡng · Eat clean · Nông sản Việt',
    desc: 'Gạo lứt đỏ, mật ong hoa cà phê, hạt điều rang muối, trà Thái Nguyên cho bữa ăn lành mỗi ngày.',
    cta: 'Xem nhóm dinh dưỡng',
    alt: 'Nông sản dinh dưỡng: gạo lứt, hạt và mật ong đựng trong lọ thủy tinh',
  },
  {
    cat: 'dung-cu-trong-cay',
    loai: 'cay-xanh',
    tab: 'Cây phong thủy',
    title: ['Cây xanh', 'phong thủy'],
    sub: SLOGANS.sinhKhi,
    desc: 'Cây phong thủy, cây trong phòng và cây để bàn: phát tài búp sen, hồng lộc, kim tiền, hạnh phúc, sống đời, sen đá',
    cta: 'Xem cây phong thủy',
    alt: 'Nhiều chậu sen đá xanh xám bày trên khay ươm',
    // Ảnh thật Wikimedia, CC BY-SA 4.0 (docs/IMAGE_CREDITS.md) – chỉ đổi ở hero, carousel nhóm giữ ảnh kim tiền
    image: '/images/photos/plant-sen-da.webp',
  },
  {
    cat: 'dung-cu-trong-cay',
    tab: 'Dụng cụ trồng cây',
    title: ['Dụng cụ', 'trồng cây'],
    sub: 'Phân bón · Chậu cây · Đất trồng · Hạt giống',
    desc: 'Đủ đồ để tự tay trồng một chậu cây hay một góc rau nhỏ: phân bón, chậu đất nung, đất sạch và hạt giống.',
    cta: 'Xem dụng cụ trồng cây',
    alt: 'Chậu đất nung, bao đất trồng và gói hạt giống bày cạnh nhau',
    image: '/images/photos/garden-supplies.webp',
  },
]

const TOTAL = SLIDES.length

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
 * Hero dạng slider 5 lĩnh vực, vừa 1 màn hình.
 * Tự chạy 6,5 giây/slide, dừng khi rê chuột/focus vào hero hoặc bấm nút dừng (WCAG 2.2.2).
 * prefers-reduced-motion: không tự chạy, không Ken Burns, không hiệu ứng chữ.
 */
export default function Hero() {
  const [{ current, prev }, setPos] = useState({ current: 0, prev: -1 })
  const [ready, setReady] = useState(false)
  const [paused, setPaused] = useState(false)
  const [hold, setHold] = useState(false)
  const touchX = useRef<number | null>(null)

  const goTo = useCallback(
    (i: number) => setPos((p) => (p.current === i ? p : { current: i, prev: p.current })),
    [],
  )
  const next = useCallback(() => setPos((p) => ({ current: (p.current + 1) % TOTAL, prev: p.current })), [])
  const back = useCallback(
    () => setPos((p) => ({ current: (p.current - 1 + TOTAL) % TOTAL, prev: p.current })),
    [],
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
      className="relative isolate h-[calc(100svh-4rem)] max-h-[52rem] lg:h-[calc(100svh-4.5rem)] min-h-[38rem] w-full select-none overflow-hidden bg-earth-deep"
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
        const c = categoryById[s.cat]
        const active = i === current
        const leaving = i === prev
        const play = ready && active
        return (
          <article
            key={s.tab}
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
              src={heroRef(s.cat)?.src ?? s.image ?? c.image}
              alt={heroRef(s.cat)?.alt ?? categoryRef(s.cat)?.alt ?? s.alt}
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
            {s.credit && !heroRef(s.cat) && (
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
                      <span className="block">{nb(s.title[0])}</span>
                    </Reveal>
                    <Reveal show={play} delay={280}>
                      <span className="block italic text-sand">{nb(s.title[1])}</span>
                    </Reveal>
                  </h2>

                  <Reveal show={play} delay={420}>
                    <p className="mt-2 text-[0.8125rem] font-medium uppercase tracking-[0.14em] text-sand sm:text-[0.9375rem]">
                      {nb(s.sub)}
                    </p>
                  </Reveal>

                  <Reveal show={play} delay={520}>
                    <p className="mt-3 max-w-[34rem] text-[1rem] leading-relaxed text-ivory/90 sm:text-[1.125rem] lg:mt-4">
                      {nb(s.desc)}
                    </p>
                  </Reveal>

                  <Reveal show={play} delay={620}>
                    <div className="mt-5 flex flex-wrap gap-3 lg:mt-7">
                      <Link href={`/san-pham?nhom=${s.cat}${s.loai ? `&loai=${s.loai}` : ''}`} className="btn btn-primary px-6! sm:px-7!">
                        {s.cta} <IconArrowRight className="h-5 w-5" />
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
          <div className="flex max-w-[52rem] flex-1 gap-2 sm:gap-4" role="group" aria-label="Chọn nhóm hàng">
            {SLIDES.map((s, i) => {
              const on = i === current
              return (
                <button
                  key={s.tab}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Xem slide ${s.tab}`}
                  aria-current={on ? 'true' : undefined}
                  className="group flex min-h-11 flex-1 cursor-pointer flex-col justify-end text-left text-ivory"
                >
                  <span
                    className={`hidden truncate text-[0.875rem] font-medium transition-opacity sm:block ${
                      on ? 'opacity-100' : 'opacity-65 group-hover:opacity-100'
                    }`}
                  >
                    {s.tab}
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

          <div className="flex gap-2">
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
