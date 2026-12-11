import { formatPrice, slotLabel, TIME_ZONE } from './shared'

export { formatPrice, slotLabel }

/** dd/mm/yyyy từ "YYYY-MM-DD" (ngày giao) */
export const dateKeyVN = (key: string) => key.split('-').reverse().join('/')

/** dd/mm/yyyy HH:mm theo giờ Việt Nam */
export const dateTimeVN = (d: Date | string) =>
  new Intl.DateTimeFormat('vi-VN', { timeZone: TIME_ZONE, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(d))

export const priceOrContact = (v: number | null) => (v === null ? 'Liên hệ báo giá' : formatPrice(v))

/** Dựng URL giữ bộ lọc hiện tại */
export const withParams = (base: string, params: Record<string, string | number | undefined>) => {
  const q = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') q.set(k, String(v))
  const s = q.toString()
  return s ? `${base}?${s}` : base
}

export const str = (v: string | string[] | undefined) => (typeof v === 'string' ? v : undefined)
