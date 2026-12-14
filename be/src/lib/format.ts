import { formatPrice, slotLabel, TIME_ZONE } from './shared'

export { formatPrice, slotLabel }

/** dd/mm/yyyy từ "YYYY-MM-DD" (ngày giao) */
export const dateKeyVN = (key: string) => key.split('-').reverse().join('/')

/** dd/mm/yyyy HH:mm theo giờ Việt Nam */
export const dateTimeVN = (d: Date | string) =>
  new Intl.DateTimeFormat('vi-VN', { timeZone: TIME_ZONE, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(d))

/** "13/12 09:30" – giờ đặt gọn cho danh sách đơn (năm xem ở trang chi tiết) */
export const shortDateTimeVN = (d: Date | string) => {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })
      .formatToParts(new Date(d))
      .map((x) => [x.type, x.value]),
  )
  return `${p.day}/${p.month} ${p.hour}:${p.minute}`
}

export const priceOrContact = (v: number | null) => (v === null ? 'Liên hệ báo giá' : formatPrice(v))

/** Dựng URL giữ bộ lọc hiện tại */
export const withParams = (base: string, params: Record<string, string | number | undefined>) => {
  const q = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') q.set(k, String(v))
  const s = q.toString()
  return s ? `${base}?${s}` : base
}

export const str = (v: string | string[] | undefined) => (typeof v === 'string' ? v : undefined)
