'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button, IconButton, Spinner } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { useConfirm } from '@/components/ui/Confirm'
import { useToast } from '@/components/ui/Toast'
import { useSave } from '@/components/ui/useSave'
import { altFromName, uploadImage } from '@/components/admin/upload'
import type { MediaView } from '@/services/media'
import { deleteMediaAction, listMediaAction, mediaUsageAction, updateAltAction } from './actions'

export function MediaLibrary({ canDelete }: { canDelete: boolean }) {
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Awaited<ReturnType<typeof listMediaAction>> | null>(null)
  const [sel, setSel] = useState<MediaView | null>(null)
  const [uploading, setUploading] = useState(0)
  const toast = useToast()
  const load = useCallback(() => listMediaAction(q, page).then(setData), [q, page])
  useEffect(() => {
    const t = setTimeout(load, q ? 250 : 0)
    return () => clearTimeout(t)
  }, [load, q])

  const upload = async (files: FileList | null) => {
    if (!files?.length) return
    setUploading(files.length)
    for (const f of Array.from(files)) {
      try {
        const m = await uploadImage(f, altFromName(f.name))
        setSel(m)
      } catch (e) {
        toast.error(`${f.name}: ${(e as Error).message}`)
      }
      setUploading((n) => n - 1)
    }
    toast.success('Đã tải ảnh lên. Hãy sửa mô tả ảnh (alt) cho đúng nội dung.')
    setPage(1)
    load()
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="card">
        <div className="flex flex-wrap gap-3 border-b border-line p-4">
          <input className="control min-w-0 flex-1" placeholder="Tìm theo mô tả ảnh…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} aria-label="Tìm ảnh" />
          <label className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[10px] bg-earth px-4 font-semibold text-white hover:bg-earth-deep ${uploading ? 'pointer-events-none opacity-60' : ''}`}>
            {uploading ? <Spinner /> : <Icon name="upload" size={18} />}
            {uploading ? `Đang tải ${uploading}…` : 'Tải ảnh lên'}
            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => upload(e.target.files)} />
          </label>
        </div>
        <div className="p-4">
          {!data ? (
            <div className="grid h-40 place-items-center"><Spinner className="size-6" /></div>
          ) : data.items.length === 0 ? (
            <EmptyState icon="image" title="Chưa có ảnh">Tải ảnh lên (JPG, PNG, WebP, tối đa 10 MB). Ảnh tự nén về WebP.</EmptyState>
          ) : (
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 xl:grid-cols-6">
              {data.items.map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => setSel(m)} aria-pressed={sel?.id === m.id} className={`relative block aspect-square w-full overflow-hidden rounded-xl border-2 ${sel?.id === m.id ? 'border-terracotta' : 'border-transparent hover:border-sand'}`}>
                    <Image src={m.url} alt={m.alt} fill sizes="180px" className="object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {data && data.pages > 1 && (
          <div className="flex items-center justify-between border-t border-line px-4 py-3 text-sm text-muted">
            Trang {data.page}/{data.pages} · {data.total} ảnh
            <span className="flex gap-2">
              <Button size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Trước</Button>
              <Button size="sm" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>Sau</Button>
            </span>
          </div>
        )}
      </div>
      <aside className="lg:sticky lg:top-6 lg:self-start">
        {sel ? <Detail key={sel.id} m={sel} canDelete={canDelete} onChanged={(m) => { setSel(m); load() }} onClose={() => setSel(null)} /> : (
          <div className="card p-6 text-center text-sm text-muted">Chọn một ảnh để xem chi tiết, sửa mô tả hoặc xem nơi đang dùng.</div>
        )}
      </aside>
    </div>
  )
}

function Detail({ m, canDelete, onChanged, onClose }: { m: MediaView; canDelete: boolean; onChanged: (m: MediaView | null) => void; onClose: () => void }) {
  const [alt, setAlt] = useState(m.alt)
  const [usage, setUsage] = useState<{ label: string; href: string }[] | null>(null)
  const { save, pending, errors } = useSave()
  const confirm = useConfirm()
  const ran = useRef(false)
  useEffect(() => {
    if (ran.current) return
    ran.current = true
    mediaUsageAction(m.id).then(setUsage)
  }, [m.id])

  return (
    <div className="card overflow-hidden">
      <div className="relative aspect-[4/3] bg-cream">
        <Image src={m.url} alt={m.alt} fill sizes="320px" className="object-contain" />
        <IconButton icon="x" label="Đóng" onClick={onClose} className="absolute top-2 right-2 bg-white/90" />
      </div>
      <div className="flex flex-col gap-4 p-5">
        <p className="text-xs text-muted tabular-nums">{m.width}×{m.height}px · {(m.size / 1024).toFixed(0)} KB</p>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="alt" className="text-sm font-semibold text-earth-deep">Mô tả ảnh (alt)</label>
          <textarea id="alt" className="control" rows={3} value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={200} aria-invalid={errors._ ? true : undefined} />
          <p className="text-[0.8125rem] text-muted">Tiếng Việt có dấu, mô tả đúng nội dung ảnh (đọc cho người khiếm thị, giúp SEO).</p>
        </div>
        <Button variant="primary" size="sm" loading={pending} disabled={alt === m.alt} onClick={() => save(() => updateAltAction(m.id, alt), { onOk: () => onChanged({ ...m, alt }) })}>
          Lưu mô tả
        </Button>
        <div>
          <p className="mb-1.5 text-sm font-semibold text-earth-deep">Đang dùng ở</p>
          {usage === null ? <Spinner /> : usage.length === 0 ? <p className="text-sm text-muted">Chưa dùng ở đâu.</p> : (
            <ul className="flex flex-col gap-1 text-sm">
              {usage.map((u) => (
                <li key={u.href + u.label}><Link href={u.href} className="text-terracotta-deep hover:underline">{u.label}</Link></li>
              ))}
            </ul>
          )}
        </div>
        {canDelete && (
          <Button
            variant="danger"
            size="sm"
            icon="trash"
            disabled={!usage || usage.length > 0}
            title={usage?.length ? 'Gỡ ảnh khỏi các nơi đang dùng trước khi xóa' : undefined}
            onClick={async () => {
              if (await confirm({ title: 'Xóa ảnh này?', message: 'Ảnh bị xóa khỏi thư viện và nơi lưu trữ, không khôi phục được.', confirmLabel: 'Xóa ảnh', danger: true }))
                save(() => deleteMediaAction(m.id), { onOk: () => onChanged(null) })
            }}
          >
            Xóa ảnh
          </Button>
        )}
      </div>
    </div>
  )
}
