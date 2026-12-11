'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { cx } from '@/lib/format'
import { IconChevronLeft, IconChevronRight, IconClose } from '@/components/common/Icons'

/** cms: đường dẫn ảnh trong CMS (chỉ có ở trang xem trước của trình sửa trên giao diện) */
export type GalleryPhoto = { src: string; alt: string; place: string; mobile?: string; cms?: string }

/**
 * `sizes` theo bề ngang ẢNH HIỂN THỊ chứ không theo bề ngang ô: ô desktop cao `r` hàng (lưới cao ≤ 52vw / 12 hàng)
 * dùng object-cover nên ảnh ngang 3:2 phải rộng ≈ cao ô × 1,5 = r × 6,5vw. Khai báo theo bề ngang ô (19vw) thì
 * trình duyệt tải bản nhỏ rồi phóng to → ảnh mờ ở các ô cao.
 */
function photoSizes({ place, mobile }: GalleryPhoto) {
  const rows = Number(/lg:row-span-(\d+)/.exec(place)?.[1] ?? 3)
  return `(min-width: 1024px) ${Math.max(19, Math.ceil(rows * 6.5))}vw, (min-width: 768px) 32vw, ${mobile?.includes('col-span-2') ? 100 : 50}vw`
}

/**
 * Ô ảnh của lưới "Không gian cửa hàng" + modal xem ảnh lớn.
 * - Hover: ảnh phóng nhẹ (.zoom-soft, tắt khi prefers-reduced-motion).
 * - Bấm / Enter: mở <dialog> gốc (showModal → bẫy focus, Esc đóng, trả focus về ô đã bấm).
 * - Trong modal: nút / phím ← → chuyển ảnh, bấm nền tối để đóng.
 * Trả về fragment để các ô vẫn là con trực tiếp của lưới trong StoreGallery.
 */
export function StoreGalleryPhotos({ photos }: { photos: GalleryPhoto[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState<number | null>(null)

  const open = (i: number) => {
    setIndex(i)
    dialogRef.current?.showModal()
  }
  const close = () => dialogRef.current?.close()
  const step = useCallback(
    (d: number) => setIndex((i) => (i === null ? i : (i + d + photos.length) % photos.length)),
    [photos.length],
  )

  useEffect(() => {
    const dlg = dialogRef.current
    if (!dlg) return
    const onClose = () => setIndex(null)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
    }
    dlg.addEventListener('close', onClose)
    dlg.addEventListener('keydown', onKey)
    return () => {
      dlg.removeEventListener('close', onClose)
      dlg.removeEventListener('keydown', onKey)
    }
  }, [step])

  const current = index === null ? null : photos[index]

  return (
    <>
      {photos.map((p, i) => (
        <figure
          key={p.src}
          suppressHydrationWarning // RevealObserver có thể gắn .is-revealed trước khi hydrate
          data-reveal="up"
          {...(p.cms ? { 'data-cms-img': p.cms } : {})}
          style={{ '--reveal-delay': `${(i % 5) * 70}ms` } as CSSProperties}
          className={cx(
            'group relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-sand/30 lg:aspect-auto',
            p.mobile,
            p.place,
          )}
        >
          <button
            type="button"
            onClick={() => open(i)}
            aria-label={`Xem ảnh lớn: ${p.alt}`}
            aria-haspopup="dialog"
            className="absolute inset-0 cursor-zoom-in focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-terracotta-deep"
          >
            <Image
              src={p.src}
              alt=""
              fill
              sizes={photoSizes(p)}
              className="zoom-soft object-cover"
            />
          </button>
        </figure>
      ))}

      <dialog
        ref={dialogRef}
        aria-label="Xem ảnh không gian cửa hàng"
        onClick={(e) => {
          // Bấm vào nền tối (chính phần tử dialog) thì đóng
          if (e.target === e.currentTarget) close()
        }}
        className="m-auto h-dvh max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-earth-deep/85"
      >
        {current && index !== null && (
          <div
            className="flex h-full w-full flex-col items-center justify-center gap-3 px-3 py-16 sm:px-20"
            onClick={(e) => {
              if (e.target === e.currentTarget) close()
            }}
          >
            <div key={current.src} className="lightbox-fade relative h-full w-full max-w-[90rem]">
              <Image src={current.src} alt={current.alt} fill sizes="100vw" className="object-contain" />
            </div>
            <p className="text-center text-[0.9375rem] text-ivory" aria-live="polite">
              {current.alt} · {index + 1}/{photos.length}
            </p>

            <button
              type="button"
              onClick={close}
              aria-label="Đóng"
              autoFocus
              className="absolute top-3 right-3 grid h-11 w-11 place-items-center rounded-full bg-ivory/15 text-ivory transition-colors hover:bg-ivory/30"
            >
              <IconClose className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Ảnh trước"
              className="absolute top-1/2 left-2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-ivory/15 text-ivory transition-colors hover:bg-ivory/30 sm:left-4"
            >
              <IconChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Ảnh sau"
              className="absolute top-1/2 right-2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-ivory/15 text-ivory transition-colors hover:bg-ivory/30 sm:right-4"
            >
              <IconChevronRight className="h-6 w-6" />
            </button>
          </div>
        )}
      </dialog>
    </>
  )
}
