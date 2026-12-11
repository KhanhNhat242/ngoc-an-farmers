'use client'

import { useEffect, useRef, useState } from 'react'
import { Button, IconButton } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/Layout'
import { TextField } from '@/components/ui/Field'
import { useConfirm } from '@/components/ui/Confirm'
import { useSave } from '@/components/ui/useSave'
import { useToast } from '@/components/ui/Toast'
import { createOccasionAction, deleteOccasionAction, updateOccasionAction } from '../nhom-con/actions'

type Occ = { slug: string; label: string; note: string; solemn: boolean; order: number; used: number }
// solemn (dịp thờ cúng) không sửa trên giao diện nữa: dịp cũ giữ nguyên giá trị, dịp mới = false
type Value = { label: string; note: string; solemn: boolean; order: string }

/* ───────── Popup thêm / sửa dịp ───────── */

function OccasionDialog({ occ, nextOrder, onClose }: { occ?: Occ; nextOrder: number; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const confirm = useConfirm()
  const { pending, errors, save } = useSave()
  const initial: Value = occ ? { label: occ.label, note: occ.note, solemn: occ.solemn, order: String(occ.order) } : { label: '', note: '', solemn: false, order: String(nextOrder) }
  const [v, setV] = useState(initial)
  const dirty = JSON.stringify(v) !== JSON.stringify(initial)

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  const requestClose = async () => {
    if (dirty && !(await confirm({ title: 'Bỏ thay đổi chưa lưu?', message: 'Các ô bạn vừa sửa sẽ không được lưu.', confirmLabel: 'Bỏ thay đổi' }))) return
    ref.current?.close()
  }

  const titleId = `occ-dialog-${occ?.slug ?? 'new'}`
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        requestClose()
      }}
      onClose={onClose}
      aria-labelledby={titleId}
      className="m-auto flex max-h-[calc(100dvh-2rem)] w-[min(36rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl bg-white p-0 text-ink shadow-[var(--shadow-pop)]"
    >
      <form
        noValidate
        className="flex min-h-0 flex-1 flex-col"
        onSubmit={(e) => {
          e.preventDefault()
          const done = { onOk: () => ref.current?.close() }
          if (occ) save(() => updateOccasionAction(occ.slug, v), done)
          else save(() => createOccasionAction(v), done)
        }}
      >
        <div className="flex items-center gap-3 border-b border-line px-5 py-4">
          <div className="mr-auto min-w-0">
            <h2 id={titleId} className="font-display text-xl font-semibold">
              {occ ? `Sửa dịp: ${occ.label}` : 'Thêm dịp mới'}
            </h2>
            {occ && <p className="text-[0.8125rem] text-muted">Mã dịp: {occ.slug} (cố định) · {occ.used} sản phẩm</p>}
          </div>
          <IconButton icon="x" label="Đóng" onClick={requestClose} />
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-[1fr_7rem]">
            <TextField label="Tên dịp" required value={v.label} onValue={(x) => setV({ ...v, label: x })} maxLength={60} placeholder="Vd. Sinh nhật" error={errors.label} />
            <TextField label="Thứ tự" inputMode="numeric" value={v.order} onValue={(x) => setV({ ...v, order: x.replace(/\D/g, '') })} hint="Số nhỏ đứng trước" error={errors.order} />
          </div>
          <TextField label="Ghi chú ngắn" required value={v.note} onValue={(x) => setV({ ...v, note: x })} maxLength={120} placeholder="Vd. Hoa, bánh, giỏ trái cây" hint="Hiện dưới tên dịp trên website." error={errors.note} />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-ivory px-5 py-3">
          <Button onClick={requestClose}>Hủy</Button>
          <Button type="submit" variant="primary" icon={occ ? 'check' : 'plus'} loading={pending} disabled={!v.label.trim() || (!!occ && !dirty)}>
            {occ ? 'Lưu thay đổi' : 'Thêm dịp'}
          </Button>
        </div>
      </form>
    </dialog>
  )
}

/* ───────── Bảng dịp ───────── */

const COLS = 'sm:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,1.6fr)_6.5rem_10rem]'

function Row({ o, onEdit }: { o: Occ; onEdit: () => void }) {
  const del = useSave()
  const confirm = useConfirm()
  const toast = useToast()
  return (
    <li className={`grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-3 gap-y-1 px-4 py-3 sm:px-5 ${COLS}`}>
      <span className="row-span-2 grid size-9 place-items-center rounded-full bg-sand-soft text-sm font-semibold text-earth-deep tabular-nums sm:row-span-1" title="Thứ tự hiển thị">
        {o.order}
      </span>
      <span className="flex min-w-0 flex-wrap items-center gap-2">
        <span className="font-semibold text-ink">{o.label}</span>
      </span>
      <span className="col-start-2 text-sm text-muted sm:col-start-auto">{o.note}</span>
      <span className="col-start-2 text-sm sm:col-start-auto sm:text-right">
        <span className="font-semibold tabular-nums">{o.used}</span> <span className="text-muted">sản phẩm</span>
      </span>
      <span className="col-start-3 row-span-2 row-start-1 flex items-center justify-end gap-2 sm:col-start-auto sm:row-span-1 sm:row-start-auto">
        <Button size="sm" icon="edit" onClick={onEdit} aria-label={`Sửa dịp ${o.label}`}>
          <span className="hidden sm:inline">Sửa</span>
        </Button>
        <Button
          size="sm"
          variant="danger"
          icon="trash"
          loading={del.pending}
          aria-label={`Xóa dịp ${o.label}`}
          onClick={async () => {
            if (o.used) {
              toast.error(`Chưa xóa được “${o.label}”: còn ${o.used} sản phẩm gắn dịp này. Bỏ dịp khỏi các sản phẩm đó trước.`)
              return
            }
            if (await confirm({ title: `Xóa dịp “${o.label}”?`, message: 'Không khôi phục được.', confirmLabel: 'Xóa dịp', danger: true })) del.save(() => deleteOccasionAction(o.slug))
          }}
        >
          <span className="hidden sm:inline">Xóa</span>
        </Button>
      </span>
    </li>
  )
}

export function OccasionTable({ items }: { items: Occ[] }) {
  // null: đóng; 'new': thêm; còn lại: slug dịp đang sửa
  const [open, setOpen] = useState<string | null>(null)
  const editing = open && open !== 'new' ? items.find((o) => o.slug === open) : undefined
  const nextOrder = Math.max(0, ...items.map((o) => o.order)) + 1
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <p className="mr-auto text-sm text-muted">
          {items.length} dịp
        </p>
        <Button variant="primary" icon="plus" onClick={() => setOpen('new')}>
          Thêm dịp
        </Button>
      </div>

      {items.length ? (
        <div className="card overflow-hidden">
          <div className={`hidden gap-x-3 border-b border-line bg-ivory px-5 py-2.5 text-xs font-semibold tracking-wide text-earth-deep uppercase sm:grid ${COLS}`} aria-hidden="true">
            <span>Thứ tự</span>
            <span>Tên dịp</span>
            <span>Ghi chú</span>
            <span className="text-right">Sản phẩm</span>
            <span className="text-right">Thao tác</span>
          </div>
          <ul className="divide-y divide-line">
            {items.map((o) => (
              <Row key={o.slug} o={o} onEdit={() => setOpen(o.slug)} />
            ))}
          </ul>
        </div>
      ) : (
        <EmptyState icon="occasion" title="Chưa có dịp nào">Bấm “Thêm dịp” để tạo dịp đầu tiên.</EmptyState>
      )}

      {open && <OccasionDialog key={open} occ={editing} nextOrder={nextOrder} onClose={() => setOpen(null)} />}
    </div>
  )
}
