import Link from 'next/link'
import { GIFT_PACKAGES, GIFT_PACKAGE_SIZE, type PriceBand } from '@/config/giftPackages'
import { cx, formatPrice, nb } from '@/lib/format'
import { filtersHref, type ProductFilters } from '@/lib/productFilters'

/** "Đơn dưới 500.000 ₫" · "Đơn 500.000 ₫ – dưới 1.200.000 ₫" · "Đơn từ 2.500.000 ₫" */
const bandLabel = ({ from, to }: PriceBand) =>
  to === undefined
    ? `Đơn từ ${formatPrice(from)}`
    : from === 0
      ? `Đơn dưới ${formatPrice(to)}`
      : `Đơn ${formatPrice(from)} – dưới ${formatPrice(to)}`

/**
 * Bảng 4 gói quà tặng (REQUIREMENTS 14.13) trên trang /san-pham?nhom=qua-tang.
 * Chọn 1 gói (lọc `loai`) → chỉ hiện gói đó. Phí gói chỉ để tham khảo, không cộng vào tạm tính.
 */
export default function GiftPackages({ filters: f }: { filters: ProductFilters }) {
  const list = GIFT_PACKAGES.filter((g) => !f.loai || g.id === f.loai)
  if (list.length === 0) return null
  return (
    <section aria-labelledby="gift-packages-title" className="mb-6 lg:mb-8">
      <h2 id="gift-packages-title" className="font-display text-[1.25rem] font-semibold text-earth-deep sm:text-[1.375rem]">
        {f.loai ? list[0].name : 'Gói quà tặng'}
      </h2>
      <p className="mt-1 max-w-[38rem] text-[0.9375rem] text-muted">
        {nb(
          `Sản phẩm được xếp vào gói theo giá. Mọi gói dùng giỏ, hộp ${GIFT_PACKAGE_SIZE}. Phí gói chưa gồm trong tạm tính, Ngọc An báo khi xác nhận đơn.`,
        )}
      </p>
      <ul className={cx('mt-4 grid gap-4', list.length > 1 && 'sm:grid-cols-2 2xl:grid-cols-4')}>
        {list.map((g) => {
          const active = f.loai === g.id
          return (
            <li
              key={g.id}
              className={cx('flex flex-col rounded-[var(--radius-card)] border bg-ivory p-4 sm:p-5', active ? 'border-earth' : 'border-line')}
            >
              <h3 className="font-display text-[1.125rem] font-semibold text-earth-deep">{g.name}</h3>
              <p className="text-[0.875rem] text-muted">{bandLabel(g)}</p>
              <dl className="mt-3 grid gap-2 text-[0.9375rem] leading-relaxed">
                <div>
                  <dt className="text-[0.8125rem] font-semibold text-terracotta-deep">Quy cách</dt>
                  <dd className="text-ink">{nb(g.container)}</dd>
                </div>
                <div>
                  <dt className="text-[0.8125rem] font-semibold text-terracotta-deep">Vật tư & phụ kiện</dt>
                  <dd>
                    <ul className="list-disc pl-5 text-ink">
                      {g.materials.map((m) => (
                        <li key={m}>{nb(m)}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.8125rem] font-semibold text-terracotta-deep">Phù hợp</dt>
                  <dd className="text-ink">{nb(g.fits)}</dd>
                </div>
              </dl>
              <div className="mt-auto border-t border-line pt-3">
                <p className="text-[0.8125rem] font-semibold text-terracotta-deep">Phí gói</p>
                {g.fees.length === 1 ? (
                  <p className="font-semibold text-earth-deep">{formatPrice(g.fees[0].price)}</p>
                ) : (
                  <ul className="grid gap-0.5 text-[0.9375rem]">
                    {g.fees.map((fee) => (
                      <li key={fee.from} className="flex flex-wrap justify-between gap-x-3">
                        <span className="text-muted">{bandLabel(fee)}</span>
                        <b className="text-earth-deep">{formatPrice(fee.price)}</b>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {!active && (
                <Link
                  href={filtersHref({ ...f, loai: g.id })}
                  scroll={false}
                  className="btn btn-outline mt-4 w-full"
                  aria-label={`Xem sản phẩm ${g.name}`}
                >
                  Xem sản phẩm
                </Link>
              )}
            </li>
          )
        })}
      </ul>
      {f.loai && (
        <Link href={filtersHref({ ...f, loai: null })} scroll={false} className="btn btn-ghost mt-3">
          Xem cả 4 gói
        </Link>
      )}
    </section>
  )
}
