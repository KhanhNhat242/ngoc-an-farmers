import { giftAddonById, giftAddonLabel, type GiftAddonPick } from '@/config/giftAddons'
import { cx } from '@/lib/format'

/** Dòng nhỏ "Nâng cấp: …" dưới tên sản phẩm trong giỏ / đơn (REQUIREMENTS 14.14) */
export default function GiftAddonNote({ addons, className }: { addons: readonly GiftAddonPick[]; className?: string }) {
  if (!addons.length) return null
  const quoteLater = addons.some((a) => giftAddonById(a.id)?.price === null)
  return (
    <span className={cx('block text-[0.8125rem] leading-snug text-muted', className)}>
      Nâng cấp: {addons.map(giftAddonLabel).join(' · ')}
      {quoteLater && ' (phụ kiện khác báo giá sau)'}
    </span>
  )
}

/** Chữ thuần cho tin nhắn Zalo */
export const giftAddonText = (addons: readonly GiftAddonPick[]) => (addons.length ? ` [Nâng cấp: ${addons.map(giftAddonLabel).join(', ')}]` : '')
