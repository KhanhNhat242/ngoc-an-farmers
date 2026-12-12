'use client'

import { useRouter } from 'next/navigation'
import { useState, type ReactNode } from 'react'
import { useCart } from '@/lib/cart'
import { formatPrice } from '@/lib/format'
import { giftAddonsTotal } from '@/config/giftAddons'
import AddToCartButton from './AddToCartButton'
import { GiftAddonSlot, useGiftAddons } from './GiftAddonsState'
import QtyStepper from '@/components/cart/QtyStepper'

/**
 * gift: sản phẩm Quà tặng → khung chọn nâng cấp (REQUIREMENTS 14.14). Màn lớn khung nằm dưới ảnh (trang chi tiết),
 * màn nhỏ nằm ngay trên nút mua; lựa chọn dùng chung qua GiftAddonsProvider.
 */
export default function BuyBox({
  slug,
  name,
  price,
  unit,
  gift,
  side,
}: {
  slug: string
  name: string
  price: number
  unit: string
  gift?: boolean
  /** Nút phụ đặt cạnh "Mua ngay" (vd. Đặt nhanh qua Zalo) */
  side?: ReactNode
}) {
  const [qty, setQty] = useState(1)
  const [addons] = useGiftAddons()
  const { add } = useCart()
  const router = useRouter()
  const addonsTotal = giftAddonsTotal(addons)

  return (
    <>
      {gift && (
        <div className="lg:hidden">
          <GiftAddonSlot />
        </div>
      )}
      {addons.length > 0 && (
        <p className="mt-3 text-[0.9375rem] text-earth-deep" aria-live="polite">
          Giá 1 {unit} kèm nâng cấp: <b className="tabular-nums">{formatPrice(price + addonsTotal)}</b>
          {qty > 1 && (
            <>
              {' '}
              · {qty} {unit}: <b className="tabular-nums">{formatPrice((price + addonsTotal) * qty)}</b>
            </>
          )}
        </p>
      )}
      {/* Màn nhỏ: [số lượng | Thêm vào giỏ] rồi [Mua ngay | Zalo], mỗi hàng 2 nút chia đều; từ sm xếp 1 hàng, hết chỗ xuống dòng */}
      <div className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] gap-3 sm:flex sm:flex-wrap sm:items-center">
        <QtyStepper value={qty} onChange={setQty} label={`Số lượng ${name}`} size="lg" />
        <AddToCartButton slug={slug} name={name} qty={qty} addons={addons} className="px-4! sm:px-8!" />
        <div className="col-span-2 grid grid-cols-2 gap-3 sm:contents">
          <button
            type="button"
            className="btn btn-outline px-3! sm:px-6!"
            onClick={() => {
              add(slug, qty, addons)
              router.push('/dat-hang')
            }}
          >
            Mua ngay
          </button>
          {side}
        </div>
      </div>
    </>
  )
}
