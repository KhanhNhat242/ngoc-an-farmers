'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Layout'
import { useConfirm } from '@/components/ui/Confirm'
import { useSave } from '@/components/ui/useSave'
import { DeliveryFields, type Delivery } from '@/components/admin/DeliveryFields'
import { isFinalStatus, ORDER_NEXT, ORDER_STATUSES, skippedSteps } from '@/lib/options'
import type { OrderStatus } from '@/lib/types'
import { deleteOrderAction, saveDeliveryAction, saveNoteAction, setStatusAction } from '../actions'

const labelOf = (v: OrderStatus) => ORDER_STATUSES.find((s) => s.value === v)!.label

/**
 * Xử lý đơn (quy tắc ở services/orders.ts › setOrderStatus):
 * - Nhân viên: chỉ nút sang bước kế tiếp + "Hủy đơn" (khi đơn chưa Hoàn tất/Hủy).
 * - Quản trị viên: chọn trạng thái bất kỳ; bấm chip chỉ CHỌN, nút chính đổi thành "Chuyển sang …" (kèm cảnh báo bước bị bỏ qua) để xác nhận lần nữa.
 */
export function OrderPanel({
  id,
  status,
  note,
  delivery,
  canDelete,
  canAnyStatus,
}: {
  id: string
  status: OrderStatus
  note: string
  delivery: Delivery
  canDelete: boolean
  canAnyStatus: boolean
}) {
  const confirm = useConfirm()
  const st = useSave()
  const nt = useSave()
  const dl = useSave()
  const [text, setText] = useState(note)
  const [editing, setEditing] = useState(false)
  const [d, setD] = useState(delivery)
  // Trạng thái Quản trị viên đang chọn (chưa lưu); null = theo bước kế tiếp
  const [picked, setPicked] = useState<OrderStatus | null>(null)
  const next = ORDER_NEXT[status]
  const target = picked ?? next
  const skipped = target ? skippedSteps(status, target) : []

  const change = async (s: OrderStatus) => {
    if (s === 'huy' && !(await confirm({ title: 'Hủy đơn này?', message: canAnyStatus ? 'Đơn sẽ chuyển sang trạng thái Hủy. Có thể đổi lại sau nếu cần.' : 'Đơn sẽ chuyển sang trạng thái Hủy. Chỉ Quản trị viên đổi lại được.', confirmLabel: 'Hủy đơn', danger: true }))) return
    st.save(() => setStatusAction(id, s), { onOk: () => setPicked(null) })
  }

  return (
    <>
      <Card title="Xử lý đơn">
        {target ? (
          <Button variant={target === 'huy' ? 'danger' : 'primary'} className="w-full" loading={st.pending} onClick={() => change(target)} icon={target === 'huy' ? 'x' : 'check'}>
            Chuyển sang “{labelOf(target)}”
          </Button>
        ) : (
          <p className="text-sm text-muted">Đơn đã {labelOf(status).toLowerCase()}.{canAnyStatus ? ' Chọn trạng thái bên dưới nếu cần đổi lại.' : ''}</p>
        )}
        {skipped.length > 0 && (
          <p className="mt-2 text-[0.8125rem] text-amber-deep">Bỏ qua bước: {skipped.map(labelOf).join(', ')}. Bấm nút trên để xác nhận.</p>
        )}
        {picked && (
          <button type="button" className="mt-1 inline-flex min-h-11 items-center text-[0.8125rem] font-semibold text-terracotta-deep hover:underline" onClick={() => setPicked(null)}>
            Bỏ chọn{next ? ` (về bước kế tiếp “${labelOf(next)}”)` : ''}
          </button>
        )}

        {canAnyStatus ? (
          <>
            <p className="mt-4 mb-2 text-[0.8125rem] font-semibold text-muted">Hoặc chọn trạng thái khác</p>
            <div className="flex flex-wrap gap-2">
              {ORDER_STATUSES.map((s) => {
                const current = s.value === status
                const on = s.value === picked
                return (
                  <button
                    key={s.value}
                    type="button"
                    disabled={st.pending || current}
                    onClick={() => setPicked(on || s.value === next ? null : s.value)}
                    aria-pressed={on}
                    title={current ? 'Trạng thái hiện tại' : undefined}
                    className={`min-h-11 rounded-full border px-3 text-sm font-medium transition-colors ${
                      current
                        ? 'border-earth bg-earth text-white'
                        : on
                          ? 'border-terracotta-deep bg-sand-soft text-earth-deep ring-2 ring-terracotta-deep/30'
                          : 'border-line-strong bg-white text-earth-deep hover:border-earth disabled:opacity-50'
                    }`}
                  >
                    {s.label}
                  </button>
                )
              })}
            </div>
          </>
        ) : (
          !isFinalStatus(status) && (
            <Button variant="ghost" size="sm" className="mt-3" icon="x" disabled={st.pending} onClick={() => change('huy')}>
              Hủy đơn
            </Button>
          )
        )}
        <label htmlFor="internal-note" className="mt-6 mb-1.5 block text-sm font-semibold text-earth-deep">
          Ghi chú nội bộ
        </label>
        <textarea id="internal-note" className="control" rows={3} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder="Phí giao đã báo, giờ giao chốt, người giao…" />
        <Button size="sm" className="mt-2" loading={nt.pending} disabled={text === note} onClick={() => nt.save(() => saveNoteAction(id, text))}>
          Lưu ghi chú
        </Button>
      </Card>

      <Card title="Thông tin giao" actions={!editing && <Button size="sm" variant="ghost" icon="edit" onClick={() => setEditing(true)}>Sửa</Button>}>
        {editing ? (
          <>
            <DeliveryFields value={d} onChange={setD} errors={dl.errors} />
            <div className="mt-4 flex gap-2">
              <Button variant="primary" loading={dl.pending} onClick={() => dl.save(() => saveDeliveryAction(id, d), { onOk: () => setEditing(false) })}>
                Lưu
              </Button>
              <Button onClick={() => { setD(delivery); setEditing(false) }}>Bỏ</Button>
            </div>
          </>
        ) : (
          <p className="text-sm text-muted">Sửa khi khách đổi địa chỉ, người nhận hoặc giờ giao. Không sửa được sản phẩm và giá.</p>
        )}
      </Card>

      {canDelete && (
        <Button
          variant="danger"
          icon="trash"
          onClick={async () => {
            if (await confirm({ title: 'Xóa vĩnh viễn đơn này?', message: 'Không khôi phục được. Nếu khách hủy, nên chuyển trạng thái “Hủy” thay vì xóa.', confirmLabel: 'Xóa đơn', danger: true }))
              st.save(() => deleteOrderAction(id))
          }}
        >
          Xóa đơn
        </Button>
      )}
    </>
  )
}
