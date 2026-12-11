/** Khung giờ giao – giờ bắt đầu (24h), mỗi khung 2 tiếng. Dùng chung cho form đặt hàng và phiếu đặt số lượng lớn. */
export const DELIVERY_SLOTS = [8, 10, 12, 14, 16, 18] as const

/** 8 → "08:00 – 10:00" */
export const slotLabel = (h: number) => `${String(h).padStart(2, '0')}:00 – ${String(h + 2).padStart(2, '0')}:00`
