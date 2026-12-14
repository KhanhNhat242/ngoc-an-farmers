import type { Metadata } from 'next'
import Link from 'next/link'
import { ButtonLink } from '@/components/ui/Button'
import { NoAccess, EmptyState, PageHeader, Pagination } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { OrderStatusBadge } from '@/components/admin/OrderStatusBadge'
import { requireUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { dateKeyVN, dateTimeVN, formatPrice, shortDateTimeVN, slotLabel, str, withParams } from '@/lib/format'
import { labelOf, ORDER_CHANNELS, ORDER_STATUSES } from '@/lib/options'
import type { OrderStatus } from '@/lib/types'
import { listOrders, ORDER_SORTS, type OrderSort } from '@/services/orders'
import { QuickStatus } from './QuickStatus'
import { AutoFilterForm, FilterDate } from '@/components/admin/AutoFilterForm'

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
        description="Tổng trên đơn là tạm tính, chưa gồm phí giao. Gọi hoặc nhắn Zalo cho khách để xác nhận rồi đổi trạng thái."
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

      {/* Hàng flex xuống dòng: ô tìm (≥ 10rem) và ô ngày cùng hàng, ô tìm chiếm phần còn lại; thiếu chỗ thì sắp xếp xuống hàng dưới */}
      {/* Lọc tự áp dụng khi chọn/gõ (AutoFilterForm, QA 13/12) */}
      <AutoFilterForm action="/admin/don-hang" className="card mb-4 flex flex-wrap items-center gap-3 p-4">
        {status && <input type="hidden" name="status" value={status} />}
        <label className="relative min-w-[10rem] flex-[999_1_12rem]">
          <span className="sr-only">Tìm đơn</span>
          <Icon name="search" size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={q} placeholder="Mã đơn, tên, SĐT" className="control pl-10" />
        </label>
        <div className="flex-[0_0_10.75rem] sm:max-w-44">
          <FilterDate name="date" defaultValue={date} label="Ngày giao (dd/mm/yyyy)" />
        </div>
        <label className="flex-[1_1_10rem] sm:max-w-48">
          <span className="sr-only">Sắp xếp</span>
          <select name="sort" defaultValue={sort ?? 'moi-nhat'} className="control" aria-label="Sắp xếp">
            {ORDER_SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-[1_1_6rem] gap-2 sm:flex-none">
          {(q || date || sort) && (
            <Link href={href({ q: undefined, date: undefined, sort: undefined, page: undefined })} className="inline-flex min-h-11 items-center px-3 text-sm font-medium text-terracotta-deep hover:underline">
              Xóa lọc
            </Link>
          )}
        </div>
      </AutoFilterForm>

      <div className="card overflow-x-auto">
        {items.length === 0 ? (
          <EmptyState icon="orders" title="Không có đơn nào">{q || status || date ? 'Thử đổi bộ lọc.' : 'Đơn khách đặt trên website sẽ hiện ở đây.'}</EmptyState>
        ) : (
          <table className="w-full text-left text-[0.9375rem]">
            <thead className="hidden border-b border-line bg-ivory text-[0.8125rem] font-semibold text-muted md:table-header-group">
              <tr>
                <th className="hidden w-14 py-3 pl-5 text-right lg:table-cell">STT</th>
                <th className="px-3 py-3 lg:px-5">Mã đơn</th>
                <th className="px-3 py-3">Khách</th>
                <th className="px-3 py-3">Giao</th>
                <th className="px-3 py-3 text-right">Tạm tính</th>
                <th className="px-4 py-3 lg:px-5">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map((o, i) => {
                const link = `/admin/don-hang/${o._id.toHexString()}`
                const stt = (page - 1) * perPage + i + 1
                return (
                  <tr key={link} className="relative grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 px-4 py-3.5 hover:bg-ivory md:table-row md:p-0">
                    <td className="hidden py-2.5 pl-5 text-right text-muted tabular-nums lg:table-cell">{stt}</td>
                    {/* Mã đơn luôn 1 dòng; giờ đặt + nguồn gom 1 dòng nhỏ (QA 13/12: mã bị bẻ 3 dòng ở ~800px) */}
                    <td className="md:px-3 md:py-2.5 lg:px-5">
                      <span className="mr-1.5 text-muted tabular-nums md:hidden">{stt}.</span>
                      <Link href={link} className="font-semibold whitespace-nowrap text-earth-deep tabular-nums after:absolute after:inset-0 hover:underline">
                        {o.code}
                      </Link>
                      <span className="block text-xs text-muted tabular-nums md:whitespace-nowrap" title={dateTimeVN(o.createdAt)}>
                        {shortDateTimeVN(o.createdAt)} · {labelOf(ORDER_CHANNELS, o.channel)}
                      </span>
                    </td>
                    <td className="col-start-1 min-w-0 md:px-3 md:py-2.5">
                      <span className="block truncate font-medium md:max-w-[8rem] lg:max-w-[10rem] xl:max-w-[14rem]" title={o.customer.name}>{o.customer.name}</span>
                      <span className="block text-sm whitespace-nowrap text-muted tabular-nums">{o.customer.phone}</span>
                    </td>
                    <td className="col-start-1 text-sm md:px-3 md:py-2.5">
                      <span className="font-medium whitespace-nowrap tabular-nums md:block">{dateKeyVN(o.deliveryDate)}</span>
                      <span className="whitespace-nowrap text-muted md:block">
                        <span className="md:hidden"> · </span>
                        {slotLabel(o.slot)}
                      </span>
                    </td>
                    <td className="col-start-2 row-start-2 self-center text-right font-semibold whitespace-nowrap tabular-nums md:px-3 md:py-2.5">{formatPrice(o.subtotal)}</td>
                    <td className="col-start-2 row-start-1 justify-self-end whitespace-nowrap md:px-4 md:py-2.5 lg:px-5">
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
