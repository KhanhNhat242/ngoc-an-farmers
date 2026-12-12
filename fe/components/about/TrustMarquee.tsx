'use client'

import Image from 'next/image'
import { useState } from 'react'
import type { TrustMark } from '@/data/trustMarks'
import { cmsImg } from '@/lib/cmsEdit'
import { cx, nb } from '@/lib/format'

/** Lặp danh sách cho đủ dài hơn màn hình rộng, rồi nhân đôi để dịch -50% liền mạch */
const REPEAT = 3

/**
 * Dải logo nhãn hàng & chứng nhận chạy ngang phải → trái (CSS `.marquee-track` trong globals.css).
 * - Hover / focus bàn phím vào dải → dừng; nút "Tạm dừng" cho người không dùng chuột (WCAG 2.2.2).
 * - Hover / focus vào một logo → tooltip chú thích.
 * - prefers-reduced-motion: không chạy, chỉ còn 1 bản logo xếp tĩnh.
 * `edit` (khung sửa CMS): bấm logo → đổi ảnh (trường `trust.<i>.logo`).
 * Logo co vừa khung thẻ, giữ tỉ lệ, không phóng to quá cỡ ảnh gốc (tránh mờ).
 * Chỉ bản đầu tiên đọc được / Tab tới được; các bản lặp `aria-hidden`, tabIndex -1 (vẫn hover / chạm được để xem tooltip).
 */
export default function TrustMarquee({ marks, edit }: { marks: TrustMark[]; edit?: boolean }) {
  const [paused, setPaused] = useState(false)
  const copies = Array.from({ length: REPEAT * 2 }, (_, i) => i)

  return (
    <div className="marquee" data-paused={paused || undefined}>
      {/* pt chừa chỗ cho tooltip phía trên logo; overflow-x-clip không cắt theo chiều dọc */}
      <div className="overflow-x-clip pt-24 pb-2">
        <ul className="marquee-track flex w-max">
          {copies.flatMap((copy) =>
            marks.map((m, i) => <Tile key={`${copy}-${m.id}`} mark={m} primary={copy === 0} cms={edit ? `trust.${i}.logo` : undefined} />),
          )}
        </ul>
      </div>
    </div>
  )
}

function Tile({ mark: m, primary, cms }: { mark: TrustMark; primary: boolean; cms?: string }) {
  const tipId = `tip-${m.id}`
  return (
    <li
      className={cx('mr-5 shrink-0 sm:mr-8', !primary && 'marquee-dup')}
      aria-hidden={primary ? undefined : true}
    >
      <div
        tabIndex={primary ? 0 : -1}
        aria-describedby={primary ? tipId : undefined}
        {...cmsImg(!!cms, cms ?? '')}
        data-cms-noswap={cms ? '' : undefined}
        className="group relative flex h-24 w-40 items-center justify-center rounded-[var(--radius-card)] border border-line bg-white p-3 outline-offset-4 transition-[border-color,box-shadow] duration-300 hover:border-earth/40 hover:shadow-[var(--shadow-soft)] sm:h-28 sm:w-52"
      >
        <Image
          src={m.src}
          alt={m.name}
          width={m.width}
          height={m.height}
          sizes="208px"
          // Co vừa thẻ, giữ tỉ lệ; không lớn hơn cỡ ảnh gốc
          className="h-auto w-auto object-contain"
          style={{ maxWidth: `min(100%, ${m.width}px)`, maxHeight: `min(100%, ${m.height}px)` }}
        />
        {/* Tooltip: hiện khi hover hoặc focus vào logo */}
        <span
          id={primary ? tipId : undefined}
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-3 w-max max-w-[16rem] -translate-x-1/2 translate-y-1 rounded-xl bg-earth-deep px-3.5 py-2.5 text-center text-[0.875rem] font-medium leading-snug text-ivory opacity-0 shadow-[var(--shadow-lift)] transition-[opacity,translate] duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus:translate-y-0 group-focus:opacity-100 motion-reduce:transition-none"
        >
          {nb(m.note)}
          <span aria-hidden className="absolute left-1/2 top-full -translate-x-1/2 border-x-[7px] border-t-[7px] border-x-transparent border-t-earth-deep" />
        </span>
      </div>
    </li>
  )
}
