'use client'

import { useConfirm } from '@/components/ui/Confirm'
import { Icon } from '@/components/ui/Icon'
import { useSave } from '@/components/ui/useSave'
import { OrderStatusBadge } from '@/components/admin/OrderStatusBadge'
import { isFinalStatus, ORDER_NEXT, ORDER_STATUSES, skippedSteps } from '@/lib/options'
import type { OrderStatus } from '@/lib/types'
import { setStatusAction } from './actions'

const labelOf = (v: OrderStatus) => ORDER_STATUSES.find((s) => s.value === v)!.label

/**
 * Đổi trạng thái đơn – MỘT cách dùng chung cho danh sách và trang chi tiết (QA 14/12/2026):
 * bấm nhãn trạng thái → chọn trạng thái mới → đổi ngay. Chỉ hỏi lại khi Hủy đơn hoặc bỏ qua bước.
 * Ô chọn là select gốc của trình duyệt (không bị khung bảng cắt).
 * Quy tắc như services/orders.ts › setOrderStatus: Quản trị viên chọn trạng thái bất kỳ;
 * nhân viên chỉ sang bước kế tiếp hoặc Hủy khi đơn chưa xong.
 * variant="block": ô rộng cả thẻ (trang chi tiết đơn).
 */
export function QuickStatus({
  id,
  code,
  status,
  canAnyStatus,
  variant = 'inline',
}: {
  id: string
  code: string
  status: OrderStatus
  canAnyStatus: boolean
  variant?: 'inline' | 'block'
}) {
  const confirm = useConfirm()
  const st = useSave()
  const next = ORDER_NEXT[status]
  const options = canAnyStatus
    ? ORDER_STATUSES.map((s) => s.value)
    : [status, ...(next ? [next] : []), ...(!isFinalStatus(status) ? (['huy'] as const) : [])]
  const block = variant === 'block'
  if (options.length < 2)
    return block ? (
      <p className="flex min-h-11 items-center gap-2 text-sm text-muted">
        <OrderStatusBadge status={status} /> Chỉ Quản trị viên đổi được trạng thái này.
      </p>
    ) : (
      <OrderStatusBadge status={status} />
    )

  const change = async (s: OrderStatus) => {
    if (s === status) return
    const skipped = skippedSteps(status, s)
    if (s === 'huy') {
      const ok = await confirm({
        title: `Hủy đơn ${code}?`,
        message: canAnyStatus ? 'Đơn sẽ chuyển sang trạng thái Hủy. Có thể đổi lại sau nếu cần.' : 'Đơn sẽ chuyển sang trạng thái Hủy. Chỉ Quản trị viên đổi lại được.',
        confirmLabel: 'Hủy đơn',
        danger: true,
      })
      if (!ok) return
    } else if (skipped.length) {
      const ok = await confirm({
        title: `Chuyển đơn ${code} sang “${labelOf(s)}”?`,
        message: `Đơn sẽ bỏ qua bước: ${skipped.map(labelOf).join(', ')}.`,
        confirmLabel: `Chuyển sang “${labelOf(s)}”`,
      })
      if (!ok) return
    }
    st.save(() => setStatusAction(id, s))
  }

  return (
    // relative z-10: nằm trên link phủ cả dòng (bấm dòng mở chi tiết đơn)
    <label
      className={`group relative z-10 inline-flex min-h-11 cursor-pointer items-center gap-1 ${
        block ? 'w-full justify-between rounded-[10px] border border-control bg-white px-3 hover:border-earth' : 'rounded-full'
      } ${st.pending ? 'opacity-60' : ''}`}
    >
      <span className="sr-only">Đổi trạng thái đơn {code}</span>
      <OrderStatusBadge status={status} />
      <span className="inline-flex items-center gap-1 text-[0.8125rem] font-medium text-muted group-hover:text-earth-deep">
        {block && 'Đổi trạng thái'}
        <Icon name="chevron-down" size={16} />
      </span>
      <select
        value={status}
        disabled={st.pending}
        onChange={(e) => void change(e.target.value as OrderStatus)}
        className="absolute inset-0 cursor-pointer opacity-0"
      >
        {options.map((v) => (
          <option key={v} value={v}>
            {labelOf(v)}
            {v === status ? ' (hiện tại)' : ''}
          </option>
        ))}
      </select>
    </label>
  )
}
