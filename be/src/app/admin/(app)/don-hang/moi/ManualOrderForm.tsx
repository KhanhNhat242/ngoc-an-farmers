'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Button, IconButton } from '@/components/ui/Button'
import { Card } from '@/components/ui/Layout'
import { SelectField, TextAreaField } from '@/components/ui/Field'
import { useSave } from '@/components/ui/useSave'
import { DeliveryFields, type Delivery } from '@/components/admin/DeliveryFields'
import { formatPrice } from '@/lib/shared'
import { ORDER_CHANNELS } from '@/lib/options'
import { createOrderAction } from '../actions'
import { ProductPicker, type PickerGroup, type PickerItem } from './ProductPicker'

type Line = PickerItem & { qty: number }

export function ManualOrderForm({ groups }: { groups: PickerGroup[] }) {
  const { save, pending, errors } = useSave()
  const [d, setD] = useState<Delivery>({ name: '', phone: '', recipientName: '', recipientPhone: '', address: '', date: '', slot: '', message: '', note: '' })
  const [channel, setChannel] = useState<string>('phone')
  const [internalNote, setInternalNote] = useState('')
  const [lines, setLines] = useState<Line[]>([])

  const add = (h: PickerItem) =>
    setLines((ls) => (ls.some((l) => l.slug === h.slug) ? ls.map((l) => (l.slug === h.slug ? { ...l, qty: l.qty + 1 } : l)) : [...ls, { ...h, qty: 1 }]))
  const picked = new Map(lines.map((l) => [l.slug, l.qty]))
  const total = lines.reduce((s, l) => s + (l.price ?? 0) * l.qty, 0)

  return (
    <form
      className="grid gap-6 xl:grid-cols-[1fr_24rem]"
      onSubmit={(e) => {
        e.preventDefault()
        save(() => createOrderAction({ ...d, channel, internalNote, items: lines.map((l) => ({ slug: l.slug, qty: l.qty })) }))
      }}
    >
      <div className="flex min-w-0 flex-col gap-6">
        <Card title="Khách và giao hàng">
          <DeliveryFields value={d} onChange={setD} errors={errors} />
        </Card>
        <Card title="Chọn sản phẩm" description="Chọn nhóm, nhóm con rồi bấm sản phẩm để thêm vào đơn.">
          <ProductPicker groups={groups} picked={picked} onAdd={add} />
        </Card>
      </div>
      <div className="flex flex-col gap-6 xl:sticky xl:top-6 xl:self-start">
        <Card title={`Sản phẩm đã chọn${lines.length ? ` (${lines.length})` : ''}`}>
          {lines.length === 0 && <p className="text-sm text-muted">Chưa có sản phẩm. Chọn ở khung &quot;Chọn sản phẩm&quot;.</p>}
          {errors.items && <p className="mt-2 text-sm font-medium text-rose-deep">{errors.items}</p>}
          <ul className="divide-y divide-line">
            {lines.map((l, i) => (
              <li key={l.slug} className="flex items-center gap-3 py-3 first:pt-0">
                <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-sand-soft">
                  {l.image && <Image src={l.image} alt="" fill sizes="44px" className="object-cover" />}
                </span>
                <span className="min-w-0 flex-1 text-sm">
                  <span className="line-clamp-2 block font-medium leading-snug">{l.name}</span>
                  <span className="text-muted tabular-nums">{formatPrice(l.price ?? 0)} / {l.unit}</span>
                </span>
                <input
                  type="number"
                  min={1}
                  max={999}
                  value={l.qty}
                  onChange={(e) => setLines((ls) => ls.map((x, j) => (j === i ? { ...x, qty: Math.max(1, Number(e.target.value) || 1) } : x)))}
                  className="control !min-h-10 w-20 text-center"
                  aria-label={`Số lượng ${l.name}`}
                />
                <IconButton icon="x" label={`Bỏ ${l.name}`} onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} />
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-center justify-between border-t border-line pt-3">
            <span className="font-semibold">Tạm tính</span>
            <span className="font-display text-lg font-semibold tabular-nums">{formatPrice(total)}</span>
          </div>
        </Card>
        <Card>
          <div className="flex flex-col gap-4">
            <SelectField label="Kênh đặt" value={channel} onValue={setChannel} options={ORDER_CHANNELS.filter((c) => c.value !== 'web')} error={errors.channel} />
            <TextAreaField label="Ghi chú nội bộ" rows={2} value={internalNote} onValue={setInternalNote} maxLength={1000} />
            <Button type="submit" variant="primary" loading={pending} icon="check">
              Tạo đơn
            </Button>
          </div>
        </Card>
      </div>
    </form>
  )
}
