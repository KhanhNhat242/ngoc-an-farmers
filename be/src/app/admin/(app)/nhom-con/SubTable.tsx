'use client'

import { useState } from 'react'
import { Button, IconButton } from '@/components/ui/Button'
import { useConfirm } from '@/components/ui/Confirm'
import { useSave } from '@/components/ui/useSave'
import { createSubAction, deleteSubAction, updateSubAction } from './actions'

type Sub = { slug: string; name: string; category: string; order: number; used: number }

function Row({ s }: { s: Sub }) {
  const [name, setName] = useState(s.name)
  const [order, setOrder] = useState(String(s.order))
  const { pending, errors, save } = useSave()
  const del = useSave()
  const confirm = useConfirm()
  const dirty = name !== s.name || order !== String(s.order)
  return (
    <li className="grid grid-cols-[1fr_5rem] items-start gap-2 border-t border-line py-3 first:border-t-0 sm:grid-cols-[1fr_6rem_auto]">
      <div>
        <input className="control" aria-label="Tên nhóm con" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={errors.name ? true : undefined} maxLength={80} />
        <p className="mt-1 text-xs text-muted">
          {s.slug} · {s.used} sản phẩm
        </p>
        {errors.name && <p className="text-[0.8125rem] text-rose-deep">{errors.name}</p>}
      </div>
      <input className="control" aria-label="Thứ tự" inputMode="numeric" value={order} onChange={(e) => setOrder(e.target.value.replace(/\D/g, ''))} />
      <div className="col-span-2 flex gap-1 sm:col-span-1">
        <Button size="sm" variant="earth" disabled={!dirty} loading={pending} onClick={() => save(() => updateSubAction(s.slug, { name, order }))}>
          Lưu
        </Button>
        <IconButton
          icon="trash"
          label={`Xóa ${s.name}`}
          disabled={del.pending}
          className="hover:!text-rose-deep"
          onClick={async () => {
            if (await confirm({ title: `Xóa nhóm con “${s.name}”?`, message: s.used ? `Còn ${s.used} sản phẩm thuộc nhóm con này nên chưa xóa được.` : 'Không khôi phục được.', confirmLabel: 'Xóa', danger: true }))
              del.save(() => deleteSubAction(s.slug))
          }}
        />
      </div>
    </li>
  )
}

function AddRow({ category }: { category: string }) {
  const [name, setName] = useState('')
  const { pending, errors, save } = useSave()
  return (
    <form
      className="mt-3 flex flex-wrap items-start gap-2 border-t border-dashed border-line-strong pt-3"
      onSubmit={(e) => {
        e.preventDefault()
        save(() => createSubAction({ name, category, order: 99 }), { onOk: () => setName('') })
      }}
    >
      <div className="min-w-0 flex-1">
        <input className="control" placeholder="Tên nhóm con mới" aria-label="Tên nhóm con mới" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} aria-invalid={errors.name ? true : undefined} />
        {errors.name && <p className="mt-1 text-[0.8125rem] text-rose-deep">{errors.name}</p>}
      </div>
      <Button type="submit" size="sm" icon="plus" loading={pending} disabled={!name.trim()}>
        Thêm
      </Button>
    </form>
  )
}

export function SubTable({ groups }: { groups: { slug: string; name: string; subs: Sub[] }[] }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {groups.map((g) => (
        <section key={g.slug} className="card p-5">
          <h2 className="mb-2 font-display text-lg font-semibold">{g.name}</h2>
          {g.subs.length ? (
            <ul>
              {g.subs.map((s) => (
                <Row key={`${s.slug}-${s.name}-${s.order}`} s={s} />
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Nhóm này chưa chia nhóm con.</p>
          )}
          <AddRow category={g.slug} />
        </section>
      ))}
    </div>
  )
}
