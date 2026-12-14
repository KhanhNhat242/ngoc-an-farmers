import Link from 'next/link'
import { Suspense, cache } from 'react'
import { ButtonLink } from '@/components/ui/Button'
import { Card, EmptyState, PageHeader } from '@/components/ui/Layout'
import { Icon, type IconName } from '@/components/ui/Icon'
import { OrderStatusBadge } from '@/components/admin/OrderStatusBadge'
import { requireUser } from '@/lib/auth/current'
import { can, type Actor } from '@/lib/auth/permissions'
import { dateKeyVN, formatPrice, slotLabel } from '@/lib/format'
import { orderStats, revenueStats } from '@/services/orders'
import { RevenueCard } from '@/components/admin/RevenueCard'
import { productStats } from '@/services/products'

/** Số liệu đơn dùng ở 2 khối (thẻ số + danh sách giao) – cache() để chỉ hỏi DB 1 lần mỗi lượt tải */
const getOrderStats = cache((user: Actor) => orderStats(user))

/**
 * Tổng quan: tiêu đề hiện ngay, từng khối số liệu tải song song và hiện khi xong (Suspense),
 * không chờ khối chậm nhất (QA 13/12: trang Tổng quan mở chậm ~2,3 s).
 */
export default async function Dashboard() {
  const user = await requireUser()
  // Nhân viên chỉ thấy số liệu của mục được giao (REQUIREMENTS F14a)
  const canOrders = can(user, 'order.read')
  const canProducts = can(user, 'product.write')
  const canRevenue = can(user, 'revenue.read')
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: 'numeric', hour12: false }).format(new Date()))
  const greet = hour < 11 ? 'Chào buổi sáng' : hour < 14 ? 'Chào buổi trưa' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối'

  return (
    <>
      <PageHeader
        title={`${greet}, ${user.name.trim()}`}
        description={canOrders || canProducts ? 'Tình hình đơn hàng và sản phẩm hôm nay.' : 'Chọn một mục trong menu để bắt đầu làm việc.'}
        actions={
          (canOrders || canProducts) && (
            <>
              {canOrders && (
                <ButtonLink href="/admin/don-hang/moi" icon="plus">
                  Tạo đơn
                </ButtonLink>
              )}
              {canProducts && (
                <ButtonLink href="/admin/san-pham/moi" variant="primary" icon="plus">
                  Thêm sản phẩm
                </ButtonLink>
              )}
            </>
          )
        }
      />
      {(canOrders || canProducts) && (
        <Suspense fallback={<StatsSkeleton n={(canOrders ? 3 : 0) + (canProducts ? 1 : 0)} />}>
          <Stats user={user} canOrders={canOrders} canProducts={canProducts} />
        </Suspense>
      )}
      {canOrders && (
        <Suspense fallback={<div className="card mt-6 h-64 bg-line/30 motion-safe:animate-pulse" aria-hidden="true" />}>
          <Upcoming user={user} />
        </Suspense>
      )}
      {canRevenue && (
        <Suspense fallback={<div className="card mt-6 h-80 bg-line/30 motion-safe:animate-pulse" aria-hidden="true" />}>
          <Revenue user={user} />
        </Suspense>
      )}
    </>
  )
}

function StatsSkeleton({ n }: { n: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="card h-[9.5rem] bg-line/30 motion-safe:animate-pulse" />
      ))}
    </div>
  )
}

async function Stats({ user, canOrders, canProducts }: { user: Actor; canOrders: boolean; canProducts: boolean }) {
  const [o, p] = await Promise.all([canOrders ? getOrderStats(user) : null, canProducts ? productStats() : null])
  const stats: { label: string; value: number; href: string; icon: IconName; accent?: boolean; note: string }[] = [
    ...(o
      ? [
          { label: 'Đơn mới cần xác nhận', value: o.newCount, href: '/admin/don-hang?status=moi', icon: 'orders' as const, accent: o.newCount > 0, note: 'Gọi/Zalo khách để chốt đơn' },
          { label: 'Giao hôm nay', value: o.todayCount, href: `/admin/don-hang?date=${o.today}`, icon: 'clock' as const, note: dateKeyVN(o.today) },
          { label: 'Giao ngày mai', value: o.tomorrowCount, href: `/admin/don-hang?date=${o.tomorrow}`, icon: 'calendar' as const, note: dateKeyVN(o.tomorrow) },
        ]
      : []),
    ...(p ? [{ label: 'Sản phẩm cần ảnh thật', value: p.needsPhoto, href: '/admin/san-pham?needsPhoto=1', icon: 'photo' as const, note: `${p.total} sản phẩm · ${p.hidden} đang ẩn` }] : []),
  ]

  return (
    <>
      {stats.length > 0 && (
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className={`card group flex flex-col gap-3 p-4 sm:p-5 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-pop)] ${s.accent ? 'ring-2 ring-terracotta/40' : ''}`}
          >
            <div className="flex items-center justify-between">
              <span className={`grid size-10 place-items-center rounded-xl ${s.accent ? 'bg-cta text-white' : 'bg-sand-soft text-terracotta-deep'}`}>
                <Icon name={s.icon} />
              </span>
              <Icon name="chevron-right" size={18} className="text-line-strong transition-colors group-hover:text-earth" />
            </div>
            <div>
              <p className="font-display text-[2.125rem] leading-none font-semibold text-earth-deep tabular-nums">{s.value}</p>
              <p className="mt-2 text-[0.9375rem] font-semibold text-ink">{s.label}</p>
              <p className="text-[0.8125rem] text-muted">{s.note}</p>
            </div>
          </Link>
        ))}
      </div>
      )}

    </>
  )
}

async function Upcoming({ user }: { user: Actor }) {
  const o = await getOrderStats(user)
  return (
    <>
      <Card className="mt-6" title="Đơn cần giao hôm nay và ngày mai" actions={<ButtonLink href="/admin/don-hang" size="sm" variant="ghost" iconRight="chevron-right">Tất cả đơn</ButtonLink>} bodyClass="">
        {o.upcoming.length === 0 ? (
          <EmptyState icon="calendar" title="Chưa có đơn cần giao">Đơn chưa hoàn tất có ngày giao hôm nay hoặc ngày mai sẽ hiện ở đây.</EmptyState>
        ) : (
          <ul className="divide-y divide-line">
            {o.upcoming.map((ord) => (
              <li key={ord._id.toHexString()}>
                <Link href={`/admin/don-hang/${ord._id.toHexString()}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3.5 hover:bg-ivory sm:px-6">
                  <span className="w-24 shrink-0 text-sm font-semibold text-earth-deep tabular-nums">
                    {ord.deliveryDate === o.today ? 'Hôm nay' : 'Ngày mai'}
                    <span className="block text-xs font-normal text-muted">{slotLabel(ord.slot)}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{ord.customer.name}</span>
                    <span className="block truncate text-sm text-muted">{ord.address}</span>
                  </span>
                  <span className="text-sm font-semibold tabular-nums">{formatPrice(ord.subtotal)}</span>
                  <OrderStatusBadge status={ord.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  )
}

async function Revenue({ user }: { user: Actor }) {
  const rev = await revenueStats(user)
  return <RevenueCard days={rev.days} periods={rev.periods} />
}
