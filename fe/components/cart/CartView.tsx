'use client'

import Image from 'next/image'
import { imageCropStyle } from '@/lib/catalog'
import Link from 'next/link'
import { useCart, useHydrated } from '@/lib/cart'
import { formatPrice, nb, priceText } from '@/lib/format'
import { useCatalog } from '@/components/providers/CatalogProvider'
import { IconArrowRight, IconCart, IconTrash } from '@/components/common/Icons'
import QtyStepper from './QtyStepper'
import GiftAddonNote from './GiftAddonNote'

export default function CartView() {
  const hydrated = useHydrated()
  const { items, count, total, setQty, remove } = useCart()
  const { categoryById } = useCatalog()

  if (!hydrated) return <CartSkeleton />

  if (items.length === 0) return <EmptyCart />

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_24rem] lg:gap-10 xl:grid-cols-[1fr_26rem]">
      <ul className="card divide-y divide-line" aria-label="Sản phẩm trong giỏ">
        {items.map(({ product: p, qty, lineTotal, key, addons, unitPrice }) => (
          <li key={key} className="flex gap-4 p-4 sm:gap-5 sm:p-5">
            <Link
              href={`/san-pham/${p.slug}`}
              className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-cream sm:h-28 sm:w-28"
            >
              <Image src={p.images[0]} alt={p.name} fill sizes="112px" className="object-cover" style={imageCropStyle(p)} />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[0.8125rem] font-semibold uppercase tracking-[0.14em] text-terracotta-deep">
                    {categoryById[p.category].name}
                  </p>
                  <Link
                    href={`/san-pham/${p.slug}`}
                    className="mt-0.5 block font-display text-[1.05rem] font-semibold leading-snug text-earth-deep hover:text-terracotta-deep sm:text-[1.15rem]"
                  >
                    {nb(p.name)}
                  </Link>
                  <p className="mt-1 text-[0.9375rem] text-muted">
                    {priceText(p.price)} / {p.unit}
                    {addons.length > 0 && <> · gồm nâng cấp: {formatPrice(unitPrice)} / {p.unit}</>}
                  </p>
                  <GiftAddonNote addons={addons} className="mt-0.5" />
                </div>
                <button
                  type="button"
                  onClick={() => remove(key)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-cream hover:text-cta"
                  aria-label={`Xóa ${p.name} khỏi giỏ`}
                >
                  <IconTrash className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                <QtyStepper value={qty} onChange={(v) => setQty(key, v)} label={`Số lượng ${p.name}`} />
                <p className="text-[1.05rem] font-bold text-earth-deep">{formatPrice(lineTotal)}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="card p-5 sm:p-6 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]" aria-label="Tóm tắt đơn hàng">
        <h2 className="font-display text-[1.3rem] font-semibold">Tóm tắt đơn hàng</h2>
        <dl className="mt-5 space-y-3 text-[0.95rem]">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Tạm tính ({count} sản phẩm)</dt>
            <dd className="font-semibold text-earth-deep">{formatPrice(total)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Phí giao hàng</dt>
            <dd className="text-right text-earth-deep">Ngọc An báo khi xác nhận</dd>
          </div>
        </dl>
        <div className="mt-5 flex items-baseline justify-between border-t border-line pt-5">
          <span className="font-semibold text-earth-deep">Tổng tham khảo</span>
          <span className="text-[1.5rem] font-bold text-earth-deep">{formatPrice(total)}</span>
        </div>
        <Link href="/dat-hang" className="btn btn-primary mt-6 w-full">
          Tiến hành đặt hàng <IconArrowRight className="h-5 w-5" />
        </Link>
        <Link href="/san-pham" className="btn btn-ghost mt-3 w-full">
          Tiếp tục mua sắm
        </Link>
        <p className="mt-4 text-[0.9375rem] leading-relaxed text-muted">
          {nb('Không cần thanh toán online. Ngọc An gọi hoặc nhắn Zalo xác nhận đơn, phí giao trước khi giao hàng.')}
        </p>
      </aside>
    </div>
  )
}

export function EmptyCart() {
  return (
    <div className="card mx-auto flex max-w-[34rem] flex-col items-center px-6 py-14 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-sand/35 text-earth">
        <IconCart className="h-9 w-9" />
      </span>
      <h2 className="mt-5 font-display text-[1.5rem] font-semibold">Giỏ hàng đang trống</h2>
      <p className="mt-2 max-w-[24rem] text-muted">{nb('Chọn hoa, trái cây hay mâm lễ ưng ý rồi quay lại đây để đặt hàng nhé.')}</p>
      <Link href="/san-pham" className="btn btn-primary mt-7">
        Khám phá sản phẩm <IconArrowRight className="h-5 w-5" />
      </Link>
    </div>
  )
}

export function CartSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_24rem] lg:gap-10" aria-busy="true" aria-label="Đang tải giỏ hàng">
      <div className="card h-72 animate-pulse bg-cream/60" />
      <div className="card h-72 animate-pulse bg-cream/60" />
    </div>
  )
}
