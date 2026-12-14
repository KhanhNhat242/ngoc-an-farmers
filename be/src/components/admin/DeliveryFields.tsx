'use client'

import { Field, SelectField, TextAreaField, TextField } from '@/components/ui/Field'
import { DateInput } from '@/components/ui/DateInput'
import { DELIVERY_SLOTS, slotLabel } from '@/lib/shared'

export type Delivery = {
  name: string
  phone: string
  recipientName: string
  recipientPhone: string
  address: string
  date: string
  slot: string
  message: string
  note: string
}

/** Ô thông tin khách + giao hàng (dùng cho đơn tạo tay và sửa đơn) */
export function DeliveryFields({ value: d, onChange, errors }: { value: Delivery; onChange: (d: Delivery) => void; errors: Record<string, string> }) {
  const set = (k: keyof Delivery) => (v: string) => onChange({ ...d, [k]: v })
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField label="Tên khách" required value={d.name} onValue={set('name')} error={errors.name} maxLength={80} autoComplete="off" />
      <TextField label="SĐT khách" required value={d.phone} onValue={set('phone')} error={errors.phone} inputMode="tel" maxLength={16} />
      <TextField label="Người nhận" hint="Để trống nếu khách tự nhận" value={d.recipientName} onValue={set('recipientName')} error={errors.recipientName} maxLength={80} />
      <TextField label="SĐT người nhận" value={d.recipientPhone} onValue={set('recipientPhone')} error={errors.recipientPhone} inputMode="tel" maxLength={16} />
      <TextAreaField label="Địa chỉ giao" required className="sm:col-span-2" rows={2} value={d.address} onValue={set('address')} error={errors.address} maxLength={240} />
      <Field label="Ngày giao" required error={errors.date}>
        {(p) => <DateInput value={d.date} onValue={set('date')} required {...p} />}
      </Field>
      <SelectField
        label="Khung giờ giao"
        required
        value={d.slot}
        onValue={set('slot')}
        error={errors.slot}
        placeholder="Chọn khung giờ"
        options={DELIVERY_SLOTS.map((h) => ({ value: String(h), label: slotLabel(h) }))}
      />
      <TextAreaField label="Lời nhắn / nội dung thiệp" rows={2} value={d.message} onValue={set('message')} error={errors.message} maxLength={250} />
      <TextAreaField label="Ghi chú của khách" rows={2} value={d.note} onValue={set('note')} error={errors.note} maxLength={200} />
    </div>
  )
}
