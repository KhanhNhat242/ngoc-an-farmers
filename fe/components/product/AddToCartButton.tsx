'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useCart } from '@/lib/cart'
import { cx } from '@/lib/format'
import { toast } from '@/lib/toast'
import { IconCart, IconCheck } from '@/components/common/Icons'
import type { GiftAddonPick } from '@/config/giftAddons'

export default function AddToCartButton({
  slug,
  name,
  qty = 1,
  className,
  label = 'Thêm vào giỏ',
  compact,
  iconOnly,
  addons,
}: {
  slug: string
  name: string
  qty?: number
  className?: string
  label?: string
  compact?: boolean
  /** Chỉ hiện icon (vẫn có aria-label), vùng chạm 44×44 */
  iconOnly?: boolean
  /** Nâng cấp quà tặng đã chọn (REQUIREMENTS 14.14) */
  addons?: GiftAddonPick[]
}) {
  const { add } = useCart()
  const [done, setDone] = useState(false)

  return (
    <button
      type="button"
      className={cx(
        'btn btn-primary',
        // Thẻ 2 cột mobile chỉ rộng ~150px: chữ nhỏ hơn, không hiện icon giỏ dưới 640px (khách yêu cầu 09/12)
        compact && 'min-h-11! gap-1.5! px-3! py-2! text-[0.875rem]! sm:px-4! sm:text-[0.9375rem]!',
        iconOnly && 'h-11 w-11 min-h-11! shrink-0 p-0!',
        className,
      )}
      aria-label={iconOnly ? `${label} ${name} vào giỏ` : undefined}
      onClick={() => {
        add(slug, qty, addons)
        setDone(true)
        window.setTimeout(() => setDone(false), 1400)
        toast(
            <span>
              Đã thêm <b>{name}</b> vào giỏ.{' '}
              <Link href="/gio-hang" className="font-semibold text-terracotta-deep underline underline-offset-2">
                Xem giỏ
              </Link>
            </span>,
        )
      }}
    >
      {/* key đổi → icon chạy lại hiệu ứng trượt nhẹ (micro-interaction) */}
      <span key={String(done)} className={cx('qty-tick inline-flex', compact && 'max-sm:hidden')}>
        {done ? <IconCheck className="h-[1.15em] w-[1.15em]" /> : <IconCart className="h-[1.15em] w-[1.15em]" />}
      </span>
      {!iconOnly && (done ? 'Đã thêm' : label)}
    </button>
  )
}
