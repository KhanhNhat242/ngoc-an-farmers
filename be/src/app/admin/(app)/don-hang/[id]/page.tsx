import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { NoAccess, Card, PageHeader } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { buttonClass } from '@/components/ui/Button'
import { OrderStatusBadge } from '@/components/admin/OrderStatusBadge'
import { requireUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { AppError } from '@/lib/errors'
import { dateKeyVN, dateTimeVN, formatPrice, slotLabel } from '@/lib/format'
import { giftAddonLabel } from '@/lib/shared'
import { labelOf, ORDER_CHANNELS, ORDER_STATUSES } from '@/lib/options'
import { getOrder } from '@/services/orders'
import { OrderPanel } from './OrderPanel'

export const metadata: Metadata = { title: 'Chi tiết đơn' }

export default async function OrderDetail({ params }: PageProps<'/admin/don-hang/[id]'>) {
  const user = await requireUser()
  if (!can(user, 'order.read')) return <NoAccess />
  const { id } = await params
  const o = await getOrder(user, id).catch((e) => {
    if (e instanceof AppError && e.status === 404) notFound()
    throw e
  })
  const phone = o.customer.phone
  const info = (label: string, value: React.ReactNode) => (
    <div className="flex flex-col gap-0.5">
      <dt className="text-[0.8125rem] font-medium text-muted">{label}</dt>
      <dd className="text-[0.9375rem] text-ink">{value}</dd>
    </div>
  )

  return (
    <>
      <PageHeader
        back={{ href: '/admin/don-hang', label: 'Đơn hàng' }}
        title={
          <span className="flex flex-wrap items-center gap-3">
            {o.code} <OrderStatusBadge status={o.status} />
          </span>
        }
        description={`Đặt lúc ${dateTimeVN(o.createdAt)} qua ${labelOf(ORDER_CHANNELS, o.channel)}.`}
        actions={
          <>
            <a href={`tel:${phone}`} className={buttonClass('secondary')}>
              <Icon name="phone" size={18} /> Gọi khách
            </a>
            <a href={`https://zalo.me/${phone.replace(/^\+84/, '0')}`} target="_blank" rel="noreferrer" className={buttonClass('secondary')}>
              <Icon name="chat" size={18} /> Zalo
            </a>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="flex flex-col gap-6">
          <Card title="Giao hàng">
            <dl className="grid gap-4 sm:grid-cols-2">
              {info('Khách đặt', <>{o.customer.name} · <a className="font-medium text-terracotta-deep tabular-nums" href={`tel:${phone}`}>{phone}</a></>)}
              {info('Người nhận', o.recipient?.name || o.recipient?.phone ? `${o.recipient?.name ?? ''} ${o.recipient?.phone ?? ''}`.trim() : 'Khách tự nhận')}
              {info('Ngày giờ giao', <span className="font-semibold">{dateKeyVN(o.deliveryDate)} · {slotLabel(o.slot)}</span>)}
              {info('Địa chỉ', o.address)}
              {o.message && info('Lời nhắn / thiệp', <span className="whitespace-pre-line">{o.message}</span>)}
              {o.note && info('Ghi chú của khách', <span className="whitespace-pre-line">{o.note}</span>)}
            </dl>
          </Card>
          <Card title="Sản phẩm" description="Giá chốt tại thời điểm đặt. Tạm tính chưa gồm phí giao, chưa trừ ưu đãi." bodyClass="">
            <ul className="divide-y divide-line">
              {o.items.map((i, idx) => (
                <li key={`${i.slug}-${idx}`} className="flex items-center gap-4 px-5 py-3 sm:px-6">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{i.name}</span>
                    {/* Nâng cấp quà tặng khách chọn (REQUIREMENTS 14.14), phụ thu tính cho 1 sản phẩm */}
                    {i.addons?.length ? (
                      <span className="mt-0.5 block text-sm text-earth-deep">
                        Nâng cấp: {i.addons.map(giftAddonLabel).join(' · ')}
                      </span>
                    ) : null}
                    <span className="text-sm text-muted tabular-nums">
                      {formatPrice(i.unitPrice)}
                      {i.addons?.length ? ` + ${formatPrice(i.addons.reduce((s, a) => s + a.total, 0))} nâng cấp` : ''} × {i.quantity} {i.unit}
                    </span>
                  </span>
                  <span className="font-semibold tabular-nums">{formatPrice(i.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between border-t border-line bg-ivory px-5 py-4 sm:px-6">
              <span className="font-semibold">Tạm tính</span>
              <span className="font-display text-xl font-semibold text-earth-deep tabular-nums">{formatPrice(o.subtotal)}</span>
            </div>
          </Card>
        </div>
        <div className="flex flex-col gap-6">
          <OrderPanel
            id={id}
            code={o.code}
            status={o.status}
            note={o.internalNote ?? ''}
            canDelete={can(user, 'order.delete')}
            canAnyStatus={can(user, 'order.status.any')}
            delivery={{
              name: o.customer.name,
              phone: o.customer.phone,
              recipientName: o.recipient?.name ?? '',
              recipientPhone: o.recipient?.phone ?? '',
              address: o.address,
              date: o.deliveryDate,
              slot: String(o.slot),
              message: o.message ?? '',
              note: o.note ?? '',
            }}
          />
          <Card title="Lịch sử trạng thái">
            <ol className="relative flex flex-col gap-4 border-l-2 border-line pl-5">
              {[...o.statusHistory].reverse().map((h, i) => (
                <li key={i} className="relative">
                  <span className={`absolute top-1.5 -left-[1.6rem] size-3 rounded-full ring-4 ring-white ${i === 0 ? 'bg-terracotta' : 'bg-line-strong'}`} />
                  <p className="text-sm font-semibold">{labelOf(ORDER_STATUSES, h.status)}</p>
                  <p className="text-[0.8125rem] text-muted">
                    {dateTimeVN(h.at)} · {h.by?.name ?? 'Khách đặt trên web'}
                  </p>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </>
  )
}
