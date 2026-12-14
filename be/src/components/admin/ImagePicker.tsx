'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button, IconButton, Spinner } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { useToast } from '@/components/ui/Toast'
import type { MediaView } from '@/services/media'
import { listMediaAction, mediaByIdsAction } from '@/app/admin/(app)/thu-vien-anh/actions'
import { altFromName, uploadImage } from './upload'

type Props = {
  value: string[]
  onChange: (ids: string[]) => void
  multiple?: boolean
  label: string
  hint?: string
  error?: string
  /** Xem trước khung cắt (imageFocus) cho ảnh đầu */
  focus?: string
}

/** Chọn ảnh từ thư viện hoặc tải ảnh mới; nhiều ảnh thì sắp thứ tự được (ảnh đầu là ảnh đại diện) */
export function ImagePicker({ value, onChange, multiple, label, hint, error, focus }: Props) {
  const [known, setKnown] = useState<Record<string, MediaView>>({})
  const [open, setOpen] = useState(false)
  const missing = value.filter((id) => !known[id])
  useEffect(() => {
    if (missing.length) mediaByIdsAction(missing).then((m) => setKnown((k) => ({ ...k, ...m })))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [missing.join(',')])

  const remember = (m: MediaView) => setKnown((k) => ({ ...k, [m.id]: m }))
  const pick = (m: MediaView) => {
    remember(m)
    onChange(multiple ? (value.includes(m.id) ? value : [...value, m.id]) : [m.id])
    if (!multiple) setOpen(false)
  }
  const move = (i: number, d: -1 | 1) => {
    const next = [...value]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    onChange(next)
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold text-earth-deep">{label}</span>
      <div className="flex flex-wrap gap-3">
        {value.map((id, i) => {
          const m = known[id]
          return (
            <figure key={id} className={`group relative w-32 overflow-hidden rounded-xl border bg-cream ${i === 0 && multiple ? 'border-terracotta ring-2 ring-terracotta/25' : 'border-line'}`}>
              <div className="relative aspect-square">
                {m ? (
                  <Image src={m.url} alt={m.alt} fill sizes="128px" className="object-cover" style={i === 0 && focus ? { objectPosition: focus } : undefined} />
                ) : (
                  <span className="grid h-full place-items-center"><Spinner /></span>
                )}
              </div>
              {i === 0 && multiple && <figcaption className="absolute top-1.5 left-1.5 rounded-md bg-earth-deep/85 px-1.5 py-0.5 text-[0.6875rem] font-semibold text-white">Ảnh đại diện</figcaption>}
              <div className="flex items-center justify-between bg-white px-1">
                {multiple ? (
                  <span className="flex">
                    <IconButton icon="chevron-left" label="Lên trước" disabled={i === 0} onClick={() => move(i, -1)} className="!size-8" />
                    <IconButton icon="chevron-right" label="Ra sau" disabled={i === value.length - 1} onClick={() => move(i, 1)} className="!size-8" />
                  </span>
                ) : (
                  <span />
                )}
                <IconButton icon="trash" label="Bỏ ảnh này" onClick={() => onChange(value.filter((x) => x !== id))} className="!size-8 hover:!text-rose-deep" />
              </div>
            </figure>
          )
        })}
        {(multiple || value.length === 0) && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            data-invalid={error ? true : undefined}
            className={`grid aspect-square w-32 place-items-center rounded-xl border-2 border-dashed text-sm font-semibold transition-colors ${error ? 'border-vermilion text-rose-deep' : 'border-line-strong text-earth hover:border-earth hover:bg-sand-soft'}`}
          >
            <span className="flex flex-col items-center gap-1.5">
              <Icon name="plus" size={22} />
              {value.length ? 'Thêm ảnh' : 'Chọn ảnh'}
            </span>
          </button>
        )}
        {!multiple && value.length > 0 && (
          <Button size="sm" variant="ghost" className="self-end" onClick={() => setOpen(true)}>
            Đổi ảnh
          </Button>
        )}
      </div>
      {hint && !error && <p className="text-[0.8125rem] text-muted">{hint}</p>}
      {error && <p role="alert" className="text-[0.8125rem] font-medium text-rose-deep">{error}</p>}
      {open && <LibraryDialog selected={value} multiple={multiple} onPick={pick} onClose={() => setOpen(false)} />}
    </div>
  )
}

/** Bề ngang tối thiểu để ảnh không bị phóng to (mờ) ở ô lớn nhất của web (ảnh đầu trang, ô cao của lưới cửa hàng) */
const MIN_WIDTH = 1400

/** Hộp thư viện ảnh (dùng lại trong trình sửa trên giao diện) */
export function LibraryDialog({ selected, multiple, onPick, onClose }: { selected: string[]; multiple?: boolean; onPick: (m: MediaView) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const toast = useToast()
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Awaited<ReturnType<typeof listMediaAction>> | null>(null)
  const [uploading, setUploading] = useState(0)

  const load = useCallback((qq: string, p: number) => listMediaAction(qq, p).then(setData), [])
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  useEffect(() => {
    const t = setTimeout(() => load(q, page), q ? 250 : 0)
    return () => clearTimeout(t)
  }, [q, page, load])

  const upload = async (files: FileList | null) => {
    if (!files?.length) return
    setUploading(files.length)
    for (const f of Array.from(files)) {
      try {
        const m = await uploadImage(f, altFromName(f.name))
        onPick(m)
        if (m.width && m.width < MIN_WIDTH) toast.error(`“${f.name}” chỉ rộng ${m.width}px, hiện ở ô lớn sẽ bị mờ. Nên dùng ảnh rộng từ ${MIN_WIDTH}px.`)
        else toast.success(`Đã tải “${f.name}”. Nhớ sửa mô tả ảnh trong Thư viện ảnh cho đúng.`)
      } catch (e) {
        toast.error(`${f.name}: ${(e as Error).message}`)
      }
      setUploading((n) => n - 1)
    }
    setPage(1)
    load(q, 1)
  }

  return (
    <dialog ref={ref} onClose={onClose} className="m-auto flex h-[min(46rem,calc(100dvh-2rem))] w-[min(60rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl bg-white p-0 text-ink shadow-[var(--shadow-pop)]" aria-label="Chọn ảnh">
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
        <h2 className="mr-auto text-lg font-semibold">Thư viện ảnh</h2>
        <label className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-[10px] bg-earth px-4 text-sm font-semibold text-white hover:bg-earth-deep ${uploading ? 'pointer-events-none opacity-60' : ''}`}>
          {uploading ? <Spinner /> : <Icon name="upload" size={18} />}
          {uploading ? `Đang tải ${uploading} ảnh…` : 'Tải ảnh mới'}
          <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => upload(e.target.files)} />
        </label>
        <IconButton icon="x" label="Đóng" onClick={() => ref.current?.close()} />
      </div>
      <div className="border-b border-line px-5 py-3">
        <input className="control" placeholder="Tìm theo mô tả ảnh…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} aria-label="Tìm ảnh" />
        <p className="mt-2 text-[0.8125rem] text-muted">Nên dùng ảnh gốc rộng từ {MIN_WIDTH}px. Ảnh nhỏ hơn sẽ bị phóng to và mờ trên web.</p>
      </div>
      <div className="flex-1 overflow-y-auto p-5">
        {!data ? (
          <div className="grid h-40 place-items-center"><Spinner className="size-6" /></div>
        ) : data.items.length === 0 ? (
          <p className="py-10 text-center text-muted">Chưa có ảnh nào{q ? ' khớp tìm kiếm' : ''}.</p>
        ) : (
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {data.items.map((m) => {
              const on = selected.includes(m.id)
              return (
                <li key={m.id}>
                  <button type="button" onClick={() => onPick(m)} aria-pressed={on} title={m.alt} className={`relative block aspect-square w-full overflow-hidden rounded-xl border-2 transition ${on ? 'border-terracotta' : 'border-transparent hover:border-sand'}`}>
                    <Image src={m.url} alt={m.alt} fill sizes="160px" className="object-cover" />
                    {on && <span className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full bg-terracotta text-white"><Icon name="check" size={14} strokeWidth={2.6} /></span>}
                  </button>
                  <p className="mt-1 line-clamp-1 text-xs text-muted">{m.alt}</p>
                  {m.width > 0 && m.width < MIN_WIDTH && <p className="text-xs font-semibold text-terracotta-deep">Ảnh nhỏ · {m.width}px</p>}
                </li>
              )
            })}
          </ul>
        )}
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3">
        <span className="text-sm text-muted">{data ? `Trang ${data.page}/${data.pages} · ${data.total} ảnh` : ''}</span>
        <div className="flex gap-2">
          <Button size="sm" disabled={!data || page <= 1} onClick={() => setPage((p) => p - 1)} icon="chevron-left">Trước</Button>
          <Button size="sm" disabled={!data || page >= data.pages} onClick={() => setPage((p) => p + 1)} iconRight="chevron-right">Sau</Button>
          {multiple && <Button size="sm" variant="primary" onClick={() => ref.current?.close()}>Xong</Button>}
        </div>
      </div>
    </dialog>
  )
}
