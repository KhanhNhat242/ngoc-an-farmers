'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { formatPrice } from '@/lib/shared'
import { browseProductsAction } from '../actions'

export type PickerGroup = { slug: string; name: string; subs: { slug: string; name: string }[] }
export type PickerItem = Awaited<ReturnType<typeof browseProductsAction>>['items'][number]

const chip = (on: boolean) =>
  `inline-flex min-h-10 shrink-0 items-center rounded-full border px-3.5 text-sm font-medium transition-colors ${
    on ? 'border-earth bg-earth text-white' : 'border-line-strong bg-white text-earth-deep hover:bg-sand-soft'
  }`

/**
 * Chọn sản phẩm cho đơn tạo tay: lọc theo nhóm → nhóm con → (tùy chọn) từ khóa, bấm thẻ để thêm 1 vào đơn.
 * Sản phẩm "Liên hệ báo giá" không thêm được (đơn cần giá).
 */
export function ProductPicker({
  groups,
  picked,
  onAdd,
}: {
  groups: PickerGroup[]
  /** slug → số lượng đã chọn (hiện số trên thẻ) */
  picked: Map<string, number>
  onAdd: (item: PickerItem) => void
}) {
  const [category, setCategory] = useState('')
  const [sub, setSub] = useState('')
  const [q, setQ] = useState('')
  const [items, setItems] = useState<PickerItem[]>([])
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 })
  const [loading, setLoading] = useState(true)
  const req = useRef(0)

  const load = (page: number, append: boolean) => {
    const id = ++req.current
    setLoading(true)
    browseProductsAction({ category, sub, q, page }).then((r) => {
      if (id !== req.current) return
      setItems((prev) => (append ? [...prev, ...r.items] : r.items))
      setMeta({ total: r.total, page: r.page, pages: r.pages })
      setLoading(false)
    })
  }

  // Đổi nhóm / nhóm con / từ khóa → tải lại trang 1 (từ khóa chờ 250 ms)
  useEffect(() => {
    const t = setTimeout(() => load(1, false), q ? 250 : 0)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, sub, q])

  const group = groups.find((g) => g.slug === category)

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <Icon name="search" size={18} className="pointer-events-none absolute top-3 left-3 text-muted" />
        <input
          className="control pl-10"
          placeholder={group ? `Tìm trong ${group.name}…` : 'Tìm theo tên sản phẩm…'}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Tìm sản phẩm"
        />
      </div>

      <div role="group" aria-label="Nhóm sản phẩm" className="flex flex-wrap gap-2">
        <button type="button" className={chip(!category)} aria-pressed={!category} onClick={() => (setCategory(''), setSub(''))}>
          Tất cả
        </button>
        {groups.map((g) => (
          <button
            key={g.slug}
            type="button"
            className={chip(category === g.slug)}
            aria-pressed={category === g.slug}
            onClick={() => (setCategory(g.slug), setSub(''))}
          >
            {g.name}
          </button>
        ))}
      </div>

      {group && group.subs.length > 0 && (
        <div role="group" aria-label={`Nhóm con của ${group.name}`} className="-mt-1 flex flex-wrap items-center gap-2 rounded-xl bg-sand-soft/60 p-2">
          <button type="button" className={chip(!sub)} aria-pressed={!sub} onClick={() => setSub('')}>
            Tất cả {group.name.toLowerCase()}
          </button>
          {group.subs.map((s) => (
            <button key={s.slug} type="button" className={chip(sub === s.slug)} aria-pressed={sub === s.slug} onClick={() => setSub(s.slug)}>
              {s.name}
            </button>
          ))}
        </div>
      )}

      <p className="text-[0.8125rem] text-muted" aria-live="polite">
        {loading && items.length === 0 ? 'Đang tải…' : `${meta.total} sản phẩm · bấm vào sản phẩm để thêm vào đơn`}
      </p>

      {!loading && items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line-strong px-4 py-8 text-center text-sm text-muted">Không có sản phẩm phù hợp.</p>
      ) : (
        <ul className={`grid grid-cols-2 gap-3 sm:grid-cols-3 2xl:grid-cols-4 ${loading ? 'opacity-60' : ''}`}>
          {items.map((p) => {
            const qty = picked.get(p.slug) ?? 0
            const noPrice = p.price === null
            return (
              <li key={p.slug}>
                <button
                  type="button"
                  disabled={noPrice}
                  onClick={() => onAdd(p)}
                  aria-label={noPrice ? `${p.name} – liên hệ báo giá, không thêm được` : `Thêm ${p.name}`}
                  className={`group flex h-full w-full flex-col overflow-hidden rounded-xl border bg-white text-left transition-colors disabled:cursor-not-allowed disabled:opacity-55 ${
                    qty ? 'border-earth ring-1 ring-earth' : 'border-line hover:border-earth'
                  }`}
                >
                  <span className="relative block aspect-[4/3] bg-sand-soft">
                    {p.image ? (
                      <Image src={p.image} alt="" fill sizes="(min-width: 1536px) 12rem, (min-width: 640px) 16rem, 45vw" className="object-cover" />
                    ) : (
                      <Icon name="photo" size={28} className="absolute inset-0 m-auto text-muted" />
                    )}
                    {qty > 0 && (
                      <span className="absolute top-2 right-2 inline-flex min-w-7 items-center justify-center rounded-full bg-earth px-2 py-0.5 text-xs font-bold text-white">
                        ×{qty}
                      </span>
                    )}
                  </span>
                  <span className="flex flex-1 flex-col gap-1 p-2.5">
                    <span className="line-clamp-2 text-sm leading-snug font-medium text-ink">{p.name}</span>
                    <span className="mt-auto flex items-center justify-between gap-2 text-sm">
                      <span className={noPrice ? 'text-xs text-muted' : 'font-semibold text-earth-deep tabular-nums'}>
                        {noPrice ? 'Liên hệ báo giá' : formatPrice(p.price ?? 0)}
                      </span>
                      {!noPrice && (
                        <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-sand-soft text-earth-deep transition-colors group-hover:bg-earth group-hover:text-white">
                          <Icon name="plus" size={16} />
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {meta.page < meta.pages && (
        <button
          type="button"
          onClick={() => load(meta.page + 1, true)}
          disabled={loading}
          className="mx-auto inline-flex min-h-11 items-center rounded-full border border-line-strong px-5 text-sm font-semibold text-earth-deep hover:bg-sand-soft disabled:opacity-60"
        >
          {loading ? 'Đang tải…' : `Xem thêm (${meta.total - items.length})`}
        </button>
      )}
    </div>
  )
}
