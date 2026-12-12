'use client'

import { useConfirm } from '@/components/ui/Confirm'
import { Icon } from '@/components/ui/Icon'
import { useSave } from '@/components/ui/useSave'
import { OrderStatusBadge } from '@/components/admin/OrderStatusBadge'
import { isFinalStatus, ORDER_NEXT, ORDER_STATUSES } from '@/lib/options'
import type { OrderStatus } from '@/lib/types'
import { setStatusAction } from './actions'

/**
 * Đổi trạng thái nhanh ngay trên danh sách đơn: nhãn trạng thái là ô chọn (select gốc của trình duyệt,
 * không bị khung bảng cắt). Quy tắc giống trang chi tiết (services/orders.ts › setOrderStatus):
 * Quản trị viên chọn trạng thái bất kỳ; nhân viên chỉ sang bước kế tiếp hoặc Hủy khi đơn chưa xong.
 */
export function QuickStatus({ id, code, status, canAnyStatus }: { id: string; code: string; status: OrderStatus; canAnyStatus: boolean }) {
  const confirm = useConfirm()
  const st = useSave()
  const next = ORDER_NEXT[status]
  const options = canAnyStatus
    ? ORDER_STATUSES.map((s) => s.value)
    : [status, ...(next ? [next] : []), ...(!isFinalStatus(status) ? (['huy'] as const) : [])]
  if (options.length < 2) return <OrderStatusBadge status={status} />

  const change = async (s: OrderStatus) => {
    if (s === status) return
    if (
      s === 'huy' &&
      !(await confirm({
        title: `Hủy đơn ${code}?`,
        message: canAnyStatus ? 'Đơn sẽ chuyển sang trạng thái Hủy. Có thể đổi lại sau nếu cần.' : 'Đơn sẽ chuyển sang trạng thái Hủy. Chỉ Quản trị viên đổi lại được.',
        confirmLabel: 'Hủy đơn',
        danger: true,
      }))
    )
      return
    st.save(() => setStatusAction(id, s))
  }

  return (
    // relative z-10: nằm trên link phủ cả dòng (bấm dòng mở chi tiết đơn)
    <label className={`group relative z-10 inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-full ${st.pending ? 'opacity-60' : ''}`}>
      <span className="sr-only">Đổi trạng thái đơn {code}</span>
      <OrderStatusBadge status={status} />
      <Icon name="chevron-down" size={16} className="text-muted transition-colors group-hover:text-earth-deep" />
      <select
        value={status}
        disabled={st.pending}
        onChange={(e) => void change(e.target.value as OrderStatus)}
        className="absolute inset-0 cursor-pointer opacity-0"
      >
        {options.map((v) => (
          <option key={v} value={v}>
            {ORDER_STATUSES.find((s) => s.value === v)!.label}
            {v === status ? ' (hiện tại)' : ''}
          </option>
        ))}
      </select>
    </label>
  )
}
