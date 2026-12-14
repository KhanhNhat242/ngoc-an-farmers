'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Layout'
import { useConfirm } from '@/components/ui/Confirm'
import { useSave } from '@/components/ui/useSave'
import { DeliveryFields, type Delivery } from '@/components/admin/DeliveryFields'
import { QuickStatus } from '../QuickStatus'
import type { OrderStatus } from '@/lib/types'
import { deleteOrderAction, saveDeliveryAction, saveNoteAction } from '../actions'

/**
 * Xử lý đơn. Đổi trạng thái dùng chung QuickStatus với danh sách đơn (một cách ở mọi nơi):
 * chọn trạng thái là đổi ngay, chỉ hỏi lại khi Hủy hoặc bỏ qua bước (quy tắc ở services/orders.ts › setOrderStatus).
 */
export function OrderPanel({
  id,
  code,
  status,
  note,
  delivery,
  canDelete,
  canAnyStatus,
}: {
  id: string
  code: string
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

  return (
    <>
      <Card title="Xử lý đơn">
        <p className="mb-1.5 text-sm font-semibold text-earth-deep">Trạng thái</p>
        <QuickStatus variant="block" id={id} code={code} status={status} canAnyStatus={canAnyStatus} />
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
