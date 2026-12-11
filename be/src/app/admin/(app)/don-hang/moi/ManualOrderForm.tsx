'use client'

import { useEffect, useState } from 'react'
import { Button, IconButton } from '@/components/ui/Button'
import { Card } from '@/components/ui/Layout'
import { SelectField, TextAreaField } from '@/components/ui/Field'
import { Icon } from '@/components/ui/Icon'
import { useSave } from '@/components/ui/useSave'
import { DeliveryFields, type Delivery } from '@/components/admin/DeliveryFields'
import { formatPrice } from '@/lib/shared'
import { ORDER_CHANNELS } from '@/lib/options'
import { createOrderAction, searchProductsAction } from '../actions'

type Hit = Awaited<ReturnType<typeof searchProductsAction>>[number]
type Line = Hit & { qty: number }

export function ManualOrderForm() {
  const { save, pending, errors } = useSave()
  const [d, setD] = useState<Delivery>({ name: '', phone: '', recipientName: '', recipientPhone: '', address: '', date: '', slot: '', message: '', note: '' })
  const [channel, setChannel] = useState<string>('phone')
  const [internalNote, setInternalNote] = useState('')
  const [lines, setLines] = useState<Line[]>([])
  const [q, setQ] = useState('')
  const [hits, setHits] = useState<Hit[]>([])

  useEffect(() => {
    if (!q.trim()) return
    const t = setTimeout(() => searchProductsAction(q).then(setHits), 250)
    return () => clearTimeout(t)
  }, [q])

  const add = (h: Hit) => {
    setLines((ls) => (ls.some((l) => l.slug === h.slug) ? ls.map((l) => (l.slug === h.slug ? { ...l, qty: l.qty + 1 } : l)) : [...ls, { ...h, qty: 1 }]))
    setQ('')
    setHits([])
  }
  const total = lines.reduce((s, l) => s + (l.price ?? 0) * l.qty, 0)

  return (
    <form
      className="grid gap-6 xl:grid-cols-[1fr_24rem]"
      onSubmit={(e) => {
        e.preventDefault()
        save(() => createOrderAction({ ...d, channel, internalNote, items: lines.map((l) => ({ slug: l.slug, qty: l.qty })) }))
      }}
    >
      <Card title="Khách và giao hàng">
        <DeliveryFields value={d} onChange={setD} errors={errors} />
      </Card>
      <div className="flex flex-col gap-6">
        <Card title="Sản phẩm">
          <div className="relative">
            <Icon name="search" size={18} className="pointer-events-none absolute top-3 left-3 text-muted" />
            <input className="control pl-10" placeholder="Tìm sản phẩm để thêm…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Tìm sản phẩm" />
            {q.trim() && hits.length > 0 && (
              <ul className="absolute inset-x-0 top-full z-10 mt-1 max-h-72 overflow-auto rounded-xl border border-line bg-white py-1 shadow-[var(--shadow-pop)]">
                {hits.map((h) => (
                  <li key={h.slug}>
                    <button type="button" disabled={h.price === null} onClick={() => add(h)} className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm hover:bg-sand-soft disabled:opacity-50">
                      <span>{h.name}</span>
                      <span className="shrink-0 text-muted tabular-nums">{h.price === null ? 'Liên hệ báo giá' : formatPrice(h.price)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {errors.items && <p className="mt-2 text-sm font-medium text-rose-deep">{errors.items}</p>}
          <ul className="mt-3 divide-y divide-line">
            {lines.map((l, i) => (
              <li key={l.slug} className="flex items-center gap-3 py-3">
                <span className="min-w-0 flex-1 text-sm">
                  <span className="block font-medium">{l.name}</span>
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
