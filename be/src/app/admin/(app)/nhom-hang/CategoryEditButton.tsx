'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Button, IconButton } from '@/components/ui/Button'
import { useConfirm } from '@/components/ui/Confirm'
import { CategoryForm, type CategoryValue } from './[slug]/CategoryForm'

/** Nút "Sửa" trên thẻ nhóm hàng: mở popup sửa ngay tại trang danh sách, không chuyển trang */
export function CategoryEditButton({ slug, name, order, initial }: { slug: string; name: string; order: number; initial: CategoryValue }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button icon="edit" onClick={() => setOpen(true)} aria-label={`Sửa nhóm ${name}`}>
        Sửa
      </Button>
      {open && <CategoryDialog slug={slug} name={name} order={order} initial={initial} onClose={() => setOpen(false)} />}
    </>
  )
}

function CategoryDialog({ slug, name, order, initial, onClose }: { slug: string; name: string; order: number; initial: CategoryValue; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const dirty = useRef(false)
  const confirm = useConfirm()
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  const onDirty = useCallback((d: boolean) => {
    dirty.current = d
  }, [])
  // Đóng khi còn thay đổi chưa lưu → hỏi lại trước
  const requestClose = async () => {
    if (dirty.current && !(await confirm({ title: 'Bỏ thay đổi chưa lưu?', message: 'Các ô bạn vừa sửa sẽ không được lưu.', confirmLabel: 'Bỏ thay đổi' }))) return
    ref.current?.close()
  }
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        requestClose()
      }}
      onClose={onClose}
      aria-labelledby={`cat-${slug}-title`}
      className="m-auto flex max-h-[calc(100dvh-2rem)] w-[min(48rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl bg-white p-0 text-ink shadow-[var(--shadow-pop)]"
    >
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        <div className="mr-auto min-w-0">
          <h2 id={`cat-${slug}-title`} className="font-display text-xl font-semibold">
            Sửa nhóm: {name}
          </h2>
          <p className="text-[0.8125rem] text-muted">Nhóm thứ {order} trên website (thứ tự cố định). Mã nhóm: {slug}.</p>
        </div>
        <IconButton icon="x" label="Đóng" onClick={requestClose} />
      </div>
      <CategoryForm slug={slug} initial={initial} inDialog onDirty={onDirty} onSaved={() => ref.current?.close()} onCancel={requestClose} />
    </dialog>
  )
}
