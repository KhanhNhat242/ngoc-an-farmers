import { z } from 'zod'
import { ADDRESS_MIN, ADDRESS_SHORT_MSG, DELIVERY_SLOTS, GIFT_ADDONS, VN_PHONE_RE } from '@/lib/shared'
import { ORDER_CHANNELS, ORDER_STATUSES, values } from '@/lib/options'
import { optionalText, requiredText } from './common'

const phone = z
  .string({ error: 'Vui lòng nhập số điện thoại' })
  .transform((v) => v.replace(/[\s.-]/g, ''))
  .refine((v) => VN_PHONE_RE.test(v), 'Số điện thoại Việt Nam chưa đúng (10 số, ví dụ 0912 345 678)')

const optionalPhone = z
  .string()
  .optional()
  .transform((v) => v?.replace(/[\s.-]/g, '') || undefined)
  .refine((v) => !v || VN_PHONE_RE.test(v), 'Số điện thoại Việt Nam chưa đúng (10 số, ví dụ 0912 345 678)')

const items = z
  .array(
    z.object({
      slug: z.string().min(1).max(120),
      qty: z.coerce.number().int('Số lượng phải là số nguyên').min(1, 'Số lượng từ 1 đến 999').max(999, 'Số lượng từ 1 đến 999'),
      // Nâng cấp quà tặng khách chọn (REQUIREMENTS 14.14) – chỉ hợp lệ với sản phẩm Quà tặng, kiểm tra ở service
      addons: z
        .array(
          z.object({
            id: z.enum(GIFT_ADDONS.map((a) => a.id) as [string, ...string[]], { error: 'Hạng mục nâng cấp không hợp lệ' }),
            qty: z.coerce.number().int().min(1).max(5).default(1),
          }),
        )
        .max(GIFT_ADDONS.length)
        .optional(),
    }),
  )
  .min(1, 'Đơn hàng chưa có sản phẩm.')
  .max(50, 'Tối đa 50 dòng sản phẩm')

/** Thông tin giao hàng (dùng chung cho đơn web, đơn tạo tay, sửa đơn) */
export const deliverySchema = z.object({
  name: requiredText(80, 'Vui lòng nhập họ tên'),
  phone,
  recipientName: optionalText(80),
  recipientPhone: optionalPhone,
  address: requiredText(240, 'Vui lòng nhập địa chỉ giao hàng').refine((v) => !v || v.length >= ADDRESS_MIN, ADDRESS_SHORT_MSG),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Chọn ngày giao'),
  slot: z.coerce
    .number({ error: 'Chọn khung giờ giao' })
    .refine((v) => (DELIVERY_SLOTS as readonly number[]).includes(v), 'Khung giờ giao không hợp lệ'),
  message: optionalText(250),
  note: optionalText(200),
})

/** Đơn từ website (POST /api/public/orders). fe gửi slug + số lượng; giá luôn lấy từ DB. */
export const webOrderSchema = deliverySchema.extend({
  // fe cũ gửi recipient dạng object
  recipient: z.object({ name: optionalText(80), phone: optionalPhone }).optional(),
  items,
  /** Mã chống trùng do fe tạo cho mỗi lần đặt: gửi lại cùng mã (bấm nhiều lần, mạng chậm) → trả đơn đã tạo, không tạo đơn mới */
  idempotencyKey: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_-]{8,64}$/, 'Mã chống trùng không hợp lệ')
    .optional(),
})

/** Đơn nhân viên nhập tay (khách gọi điện, nhắn Zalo, mua tại cửa hàng) */
export const manualOrderSchema = deliverySchema.extend({
  channel: z.enum(values(ORDER_CHANNELS)).refine((c) => c !== 'web', 'Chọn kênh đặt'),
  items,
  internalNote: optionalText(1000),
})

export const statusSchema = z.enum(values(ORDER_STATUSES), { error: 'Trạng thái không hợp lệ' })
