import { GIFT_PERKS } from '@/config/giftPackages'
import { nb } from '@/lib/format'
import { IconCheck } from '@/components/common/Icons'

/** Ưu đãi quà tặng (REQUIREMENTS 14.15) ở trang chi tiết sản phẩm Quà tặng – chỉ hiển thị, không tự giảm vào tạm tính */
export default function GiftPerks() {
  return (
    <section aria-labelledby="gift-perks-title" className="mt-6 rounded-[var(--radius-card)] border border-earth/30 bg-sand-soft p-4 sm:p-5">
      <h2 id="gift-perks-title" className="font-display text-[1.15rem] font-semibold text-earth-deep">
        Ưu đãi quà tặng
      </h2>
      <ul className="mt-3 grid gap-3">
        {GIFT_PERKS.map((p) => (
          <li key={p.title} className="flex gap-3">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-earth text-ivory">
              <IconCheck className="h-3.5 w-3.5" />
            </span>
            <p className="text-[0.9375rem] leading-relaxed text-earth-deep">
              <b className="font-semibold">{p.title}: </b>
              {nb(p.text)}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[0.8125rem] text-earth">{nb('Ngọc An áp dụng ưu đãi khi xác nhận đơn.')}</p>
    </section>
  )
}
