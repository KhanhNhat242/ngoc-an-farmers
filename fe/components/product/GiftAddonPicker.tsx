'use client'

import { GIFT_ADDONS, giftAddonUnitPrice, type GiftAddonPick } from '@/config/giftAddons'
import { cx, formatPrice, nb } from '@/lib/format'
import QtyStepper from '@/components/cart/QtyStepper'

/**
 * Chọn nâng cấp quà tặng (REQUIREMENTS 14.14) ở trang chi tiết sản phẩm Quà tặng.
 * Phụ thu tính cho 1 sản phẩm; "Phụ kiện khác" báo giá sau, không cộng tạm tính.
 */
export default function GiftAddonPicker({
  value,
  onChange,
  wide,
}: {
  value: GiftAddonPick[]
  onChange: (v: GiftAddonPick[]) => void
  /** Khung trải hết chiều ngang trang: xếp các lựa chọn thành nhiều cột, hết chỗ thì xuống dòng */
  wide?: boolean
}) {
  const picked = (id: string) => value.find((p) => p.id === id)
  const toggle = (id: GiftAddonPick['id']) =>
    onChange(picked(id) ? value.filter((p) => p.id !== id) : [...value, { id, qty: 1 }])
  const setQty = (id: GiftAddonPick['id'], qty: number) => onChange(value.map((p) => (p.id === id ? { ...p, qty } : p)))

  return (
    <fieldset className="mt-6 rounded-[var(--radius-card)] border border-line bg-cream/60 p-4 sm:p-5">
      <legend className="sr-only">Nâng cấp quà tặng</legend>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="font-display text-[1.15rem] font-semibold text-earth-deep">Nâng cấp quà tặng</p>
        <p className="text-[0.8125rem] text-muted">Tùy chọn · phụ thu tính cho 1 sản phẩm</p>
      </div>
      <ul className={cx('mt-3 grid gap-2', wide && 'grid-cols-[repeat(auto-fill,minmax(22rem,1fr))] gap-x-4')}>
        {GIFT_ADDONS.map((a) => {
          const pick = picked(a.id)
          const unit = giftAddonUnitPrice(a, value)
          return (
            <li key={a.id}>
              <label
                className={cx(
                  'flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 transition-colors',
                  pick ? 'border-earth bg-ivory' : 'border-transparent hover:bg-ivory/70',
                )}
              >
                <input
                  type="checkbox"
                  checked={!!pick}
                  onChange={() => toggle(a.id)}
                  className="mt-0.5 size-[1.125rem] shrink-0 accent-earth"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.9375rem] font-semibold leading-snug text-earth-deep">{a.name}</span>
                  <span className="block text-[0.8125rem] leading-snug text-muted">{nb(a.detail)}</span>
                </span>
                <span className="shrink-0 text-right text-[0.9375rem] font-semibold tabular-nums text-earth-deep">
                  {unit === null ? (
                    <span className="text-[0.8125rem] font-medium text-muted">Báo giá sau</span>
                  ) : (
                    <>
                      +{formatPrice(unit)}
                      {a.perUnit && <span className="font-normal text-muted">/{a.perUnit}</span>}
                    </>
                  )}
                </span>
              </label>
              {pick && a.maxQty && (
                <div className="mt-1.5 flex items-center justify-end gap-3 pr-1">
                  <span className="text-[0.8125rem] text-muted">Số {a.perUnit}</span>
                  <QtyStepper value={pick.qty} onChange={(v) => setQty(a.id, v)} min={1} max={a.maxQty} label={`Số ${a.perUnit} ${a.name}`} />
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </fieldset>
  )
}
