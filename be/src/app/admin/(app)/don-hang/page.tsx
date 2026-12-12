import type { Metadata } from 'next'
import Link from 'next/link'
import { ButtonLink } from '@/components/ui/Button'
import { NoAccess, EmptyState, PageHeader, Pagination } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { OrderStatusBadge } from '@/components/admin/OrderStatusBadge'
import { requireUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { dateKeyVN, dateTimeVN, formatPrice, slotLabel, str, withParams } from '@/lib/format'
import { labelOf, ORDER_CHANNELS, ORDER_STATUSES } from '@/lib/options'
import type { OrderStatus } from '@/lib/types'
import { listOrders, ORDER_SORTS, type OrderSort } from '@/services/orders'
import { QuickStatus } from './QuickStatus'

export const metadata: Metadata = { title: 'Đơn hàng' }

export default async function OrdersPage({ searchParams }: PageProps<'/admin/don-hang'>) {
  const user = await requireUser()
  if (!can(user, 'order.read')) return <NoAccess />
  const sp = await searchParams
  const q = str(sp.q)
  const status = ORDER_STATUSES.some((s) => s.value === sp.status) ? (sp.status as OrderStatus) : undefined
  const date = /^\d{4}-\d{2}-\d{2}$/.test(str(sp.date) ?? '') ? str(sp.date) : undefined
  const sort = ORDER_SORTS.find((s) => s.value === sp.sort && s.value !== 'moi-nhat')?.value as OrderSort | undefined
  const page = Number(str(sp.page)) || 1
  const { items, total, pages, perPage } = await listOrders(user, { q, status, date, sort, page })
  // Đổi trạng thái nhanh trên dòng (quy tắc giống trang chi tiết đơn)
  const canWrite = can(user, 'order.write')
  const canAnyStatus = can(user, 'order.status.any')
  const href = (p: Record<string, string | number | undefined>) => withParams('/admin/don-hang', { q, status, date, sort, ...p })

  return (
    <>
      <PageHeader
        title="Đơn hàng"
        description="Tổng trên đơn là tạm tính, chưa gồm phí giao. Gọi hoặc nhắn Zalo cho khách để xác nhận rồi đổi trạng thái (bấm nhãn trạng thái để đổi nhanh)."
        actions={<ButtonLink href="/admin/don-hang/moi" variant="primary" icon="plus">Tạo đơn</ButtonLink>}
      />

      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="tablist" aria-label="Lọc theo trạng thái">
        {[{ value: undefined, label: 'Tất cả' }, ...ORDER_STATUSES].map((s) => {
          const on = status === s.value
          return (
            <Link
              key={s.label}
              href={href({ status: s.value, page: undefined })}
              aria-current={on ? 'true' : undefined}
              className={`inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 text-sm font-semibold transition-colors ${on ? 'border-earth bg-earth text-white' : 'border-line-strong bg-white text-earth-deep hover:border-earth'}`}
            >
              {s.label}
            </Link>
          )
        })}
      </div>

      <form className="card mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_11rem_12rem_auto]" role="search">
        {status && <input type="hidden" name="status" value={status} />}
        <label className="relative">
          <span className="sr-only">Tìm đơn</span>
          <Icon name="search" size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={q} placeholder="Mã đơn, tên hoặc SĐT khách" className="control pl-10" />
        </label>
        <label>
          <span className="sr-only">Ngày giao</span>
          <input type="date" name="date" defaultValue={date} className="control" aria-label="Ngày giao" />
        </label>
        <label>
          <span className="sr-only">Sắp xếp</span>
          <select name="sort" defaultValue={sort ?? 'moi-nhat'} className="control" aria-label="Sắp xếp">
            {ORDER_SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <div className="flex gap-2">
          <button className="inline-flex min-h-11 flex-1 items-center justify-center rounded-[10px] bg-earth px-5 font-semibold text-white hover:bg-earth-deep">Lọc</button>
          {(q || date || sort) && (
            <Link href={href({ q: undefined, date: undefined, sort: undefined, page: undefined })} className="inline-flex min-h-11 items-center px-3 text-sm font-medium text-terracotta-deep hover:underline">
              Xóa lọc
            </Link>
          )}
        </div>
      </form>

      <div className="card overflow-hidden">
        {items.length === 0 ? (
          <EmptyState icon="orders" title="Không có đơn nào">{q || status || date ? 'Thử đổi bộ lọc.' : 'Đơn khách đặt trên website sẽ hiện ở đây.'}</EmptyState>
        ) : (
          <table className="w-full text-left text-[0.9375rem]">
            <thead className="hidden border-b border-line bg-ivory text-[0.8125rem] font-semibold text-muted md:table-header-group">
              <tr>
                <th className="w-14 py-3 pl-5 text-right">STT</th>
                <th className="px-5 py-3">Mã đơn</th>
                <th className="px-3 py-3">Khách</th>
                <th className="px-3 py-3">Giao</th>
                <th className="px-3 py-3 text-right">Tạm tính</th>
                <th className="px-5 py-3">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map((o, i) => {
                const link = `/admin/don-hang/${o._id.toHexString()}`
                const stt = (page - 1) * perPage + i + 1
                return (
                  <tr key={link} className="relative grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 px-4 py-3.5 hover:bg-ivory md:table-row md:p-0">
                    <td className="hidden py-3.5 pl-5 text-right text-muted tabular-nums md:table-cell">{stt}</td>
                    <td className="md:px-5 md:py-3.5">
                      <span className="mr-1.5 text-muted tabular-nums md:hidden">{stt}.</span>
                      <Link href={link} className="font-semibold text-earth-deep after:absolute after:inset-0 hover:underline">
                        {o.code}
                      </Link>
                      <span className="block text-xs text-muted">
                        {dateTimeVN(o.createdAt)} · {labelOf(ORDER_CHANNELS, o.channel)}
                      </span>
                    </td>
                    <td className="col-start-1 md:px-3 md:py-3.5">
                      <span className="block font-medium">{o.customer.name}</span>
                      <span className="block text-sm text-muted tabular-nums">{o.customer.phone}</span>
                    </td>
                    <td className="col-start-1 text-sm md:px-3 md:py-3.5">
                      <span className="font-medium tabular-nums">{dateKeyVN(o.deliveryDate)}</span>
                      <span className="text-muted"> · {slotLabel(o.slot)}</span>
                    </td>
                    <td className="col-start-2 row-start-2 self-center text-right font-semibold tabular-nums md:px-3 md:py-3.5">{formatPrice(o.subtotal)}</td>
                    <td className="col-start-2 row-start-1 justify-self-end md:px-5 md:py-3.5">
                      {canWrite ? <QuickStatus id={o._id.toHexString()} code={o.code} status={o.status} canAnyStatus={canAnyStatus} /> : <OrderStatusBadge status={o.status} />}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
      <Pagination page={page} pages={pages} total={total} href={(p) => href({ page: p })} />
    </>
  )
}
