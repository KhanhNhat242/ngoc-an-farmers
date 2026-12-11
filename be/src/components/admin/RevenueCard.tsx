import { Card } from '@/components/ui/Layout'
import { dateKeyVN, formatPrice } from '@/lib/format'
import type { RevenueBucket } from '@/services/orders'

/** "2026-12-07" → "07/12" */
const short = (key: string) => dateKeyVN(key).slice(0, 5)

type Column = { key: string; label: string; sub: string; revenue: number; orders: number }

/**
 * Biểu đồ cột dọc (HTML thuần): tổng doanh thu ghi ngay trên đầu cột bằng màu chữ, nhãn + số đơn dưới trục.
 * Một chuỗi số liệu → một màu (terracotta), không cần chú giải; bảng sr-only cho trình đọc màn hình.
 */
function ColumnChart({ title, columns }: { title: string; columns: Column[] }) {
  const max = Math.max(...columns.map((c) => c.revenue), 1)
  return (
    <figure className="min-w-0 rounded-xl border border-line bg-ivory p-4">
      <figcaption className="text-sm font-semibold text-earth-deep">{title}</figcaption>
      <div aria-hidden className="mt-4 grid grid-cols-4 gap-2 sm:gap-4">
        {columns.map((c) => (
          <div
            key={c.key}
            className="group flex h-52 min-w-0 flex-col justify-end border-b-2 border-line-strong"
            title={`${c.label} (${c.sub}): ${formatPrice(c.revenue)} · ${c.orders} đơn`}
          >
            <span className="mb-1.5 text-center text-[0.75rem] font-semibold whitespace-nowrap text-ink tabular-nums sm:text-[0.8125rem]">
              {formatPrice(c.revenue)}
            </span>
            {c.revenue > 0 && (
              <div
                className="mx-auto w-full max-w-16 rounded-t-[4px] bg-terracotta transition-opacity group-hover:opacity-80"
                style={{ height: `${Math.max(2, (c.revenue / max) * 80)}%` }}
              />
            )}
          </div>
        ))}
      </div>
      <div aria-hidden className="mt-2 grid grid-cols-4 gap-2 text-center sm:gap-4">
        {columns.map((c) => (
          <div key={c.key} className="min-w-0">
            <p className="text-[0.8125rem] font-semibold text-ink">{c.label}</p>
            <p className="text-xs text-muted tabular-nums">{c.sub}</p>
            <p className="text-xs text-muted tabular-nums">{c.orders} đơn</p>
          </div>
        ))}
      </div>
      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Kỳ</th>
            <th scope="col">Doanh thu</th>
            <th scope="col">Số đơn</th>
          </tr>
        </thead>
        <tbody>
          {columns.map((c) => (
            <tr key={c.key}>
              <th scope="row">
                {c.label} ({c.sub})
              </th>
              <td>{formatPrice(c.revenue)}</td>
              <td>{c.orders} đơn</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

/**
 * Khối Doanh thu ở Tổng quan (REQUIREMENTS F14c, chỉ Quản trị viên): 2 biểu đồ cột –
 * tuần/tháng/quý/năm và hôm nay + 3 ngày trước; mỗi cột ghi tổng doanh thu trên đầu cột.
 */
export function RevenueCard({ days, periods }: { days: RevenueBucket[]; periods: RevenueBucket[] }) {
  return (
    <Card className="mt-6" title="Doanh thu" description="Tổng tạm tính của đơn Hoàn tất theo ngày giao (giá hàng, chưa gồm phí giao, chưa trừ ưu đãi).">
      <div className="grid gap-4 lg:grid-cols-2">
        <ColumnChart
          title="Theo kỳ"
          columns={periods.map((p) => ({ key: p.key, label: p.label, sub: `${short(p.from)}–${short(p.to)}`, revenue: p.revenue, orders: p.orders }))}
        />
        <ColumnChart
          title="Hôm nay và 3 ngày trước"
          columns={days.map((d) => ({ key: d.key, label: d.label, sub: short(d.key), revenue: d.revenue, orders: d.orders }))}
        />
      </div>
    </Card>
  )
}
