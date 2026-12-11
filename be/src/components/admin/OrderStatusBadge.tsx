import { Badge } from '@/components/ui/Layout'
import { ORDER_STATUSES } from '@/lib/options'
import type { OrderStatus } from '@/lib/types'

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const s = ORDER_STATUSES.find((o) => o.value === status)!
  return (
    <Badge tone={s.tone} dot>
      {s.label}
    </Badge>
  )
}
