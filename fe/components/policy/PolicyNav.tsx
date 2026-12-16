'use client'

import { useEffect, useState, type MouseEvent } from 'react'
import { cx } from '@/lib/format'
import { EditTrash } from '@/components/cms/EditOps'

type NavItem = { id: string; title: string }

/**
 * Mục lục trang Chính sách (F10). Trang gồm mọi mục (khách yêu cầu 16/12/2026): mỗi dòng là link neo #<mã mục>,
 * mục đang đọc (tiêu đề đã cuộn qua mép trên màn hình) tô nền nâu đất.
 * Desktop: cột trái dính khi cuộn. Mobile: thu gọn trong <details>, bấm mục thì tự đóng.
 * `edit` (trình sửa CMS): kéo thả đổi thứ tự (data-cms-move), bấm "Sửa tên mục" rồi mới sửa được tên các mục,
 * bấm mục để cuộn tới mục đó trong khung, rê chuột vào mục hiện thùng rác xóa mục, nút "+ Thêm mục" ở thanh nút vùng Mục lục.
 */
export function PolicyNav({ items, edit }: { items: NavItem[]; edit?: boolean }) {
  const [current, setCurrent] = useState(0)
  const ids = items.map((it) => it.id).join('|')

  // Mục đang đọc: mục cuối cùng có đầu mục đã lên tới 1/3 trên màn hình; cuộn hết trang → mục cuối
  useEffect(() => {
    const list = ids ? ids.split('|') : []
    let frame = 0
    const update = () => {
      frame = 0
      const line = window.innerHeight / 3
      let at = 0
      list.forEach((id, i) => {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) at = i
      })
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) at = list.length - 1
      setCurrent(Math.max(0, at))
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
  }, [ids])

  // Mobile: chọn mục xong thì thu gọn mục lục
  const closeDetails = (e: MouseEvent<HTMLAnchorElement>) => e.currentTarget.closest('details')?.removeAttribute('open')

  const list = (
    <ol className="space-y-1">
      {items.map((it, i) => {
        const on = i === current
        return (
          <li key={`${it.id}-${i}`} className={cx(edit && 'relative')} {...(edit ? { draggable: true, 'data-cms-move': 'sections', 'data-cms-index': i } : {})}>
            <a
              href={`#${it.id}`}
              onClick={closeDetails}
              aria-current={on ? 'location' : undefined}
              className={cx(
                'flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-[0.9375rem] leading-snug transition-colors',
                on ? 'bg-earth-deep font-medium text-ivory' : 'text-earth hover:bg-sand/40',
                edit && items.length > 1 && 'pr-11',
              )}
            >
              <span className={cx('w-5 shrink-0 text-right tabular-nums', on ? 'text-sand' : 'text-muted')}>{i + 1}.</span>
              {/* Tên mục chỉ sửa được sau khi bấm "Sửa tên mục" ở thanh nút vùng Mục lục (data-cms-lazy) */}
              <span {...(edit ? { 'data-cms-lazy': `sections.${i}.title` } : {})}>{it.title}</span>
            </a>
            {/* Xóa mục (CMS hỏi lại trước khi xóa); còn 1 mục thì không cho xóa */}
            {edit && items.length > 1 && <EditTrash path="sections" index={i} kind="section" label={`Xóa mục "${it.title}"`} className="cms-trash--nav" />}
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
      <nav aria-label="Mục lục chính sách" className="sticky top-[calc(var(--header-h)+1.5rem)] hidden lg:block">
        <p className="mb-3 px-3 font-semibold text-earth-deep">Mục lục</p>
        {list}
      </nav>
    </>
  )
}
