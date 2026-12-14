'use server'

/**
 * Gửi đơn từ form đặt hàng lên CMS (REQUIREMENTS F14c).
 * POST /api/public/orders với header x-api-key (CMS_API_KEY, trùng be/.env, chỉ được tạo đơn) – CMS_API_KEY chỉ có ở server, không lộ ra trình duyệt.
 * CMS tự tính lại giá, kiểm tra khung giờ ≥ 120 phút; web không thu thông tin thanh toán (AGENTS §4, §7).
 */

export type OrderInput = {
  name: string
  phone: string
  address: string
  /** YYYY-MM-DD theo giờ Việt Nam */
  date: string
  slot: number
  message?: string
  note?: string
  /** addons: nâng cấp quà tặng (REQUIREMENTS 14.14) – CMS tự tính lại phụ thu */
  items: { slug: string; qty: number; addons?: { id: string; qty: number }[] }[]
  /** Mã chống trùng của lần đặt này: CMS nhận lại cùng mã → trả đơn đã tạo, không tạo đơn thứ 2 */
  idempotencyKey?: string
}

/** offline = CMS không phản hồi → vẫn cho khách gửi đơn qua Zalo; ngược lại là lỗi dữ liệu, khách sửa form */
export type OrderResult = { ok: true; code: string } | { ok: false; offline: boolean; error: string }

const OFFLINE = 'Hệ thống đặt hàng đang bận. Vui lòng bấm "Gửi đơn qua Zalo" để Ngọc An nhận đơn.'

export async function submitOrder(input: OrderInput): Promise<OrderResult> {
  const base = process.env.CMS_URL
  const key = process.env.CMS_API_KEY
  if (!base || !key) return { ok: false, offline: true, error: OFFLINE }

  try {
    const res = await fetch(`${base.replace(/\/$/, '')}/api/public/orders`, {
      method: 'POST',
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
      headers: { 'content-type': 'application/json', 'x-api-key': key },
      body: JSON.stringify({
        name: input.name,
        phone: input.phone,
        address: input.address,
        date: input.date,
        slot: input.slot,
        message: input.message || undefined,
        note: input.note || undefined,
        items: input.items.map((i) => ({ slug: i.slug, qty: i.qty, ...(i.addons?.length ? { addons: i.addons.map((a) => ({ id: a.id, qty: a.qty })) } : {}) })),
        idempotencyKey: input.idempotencyKey,
      }),
    })
    const body = (await res.json().catch(() => null)) as { code?: string; error?: string } | null
    if (res.status === 201 && body?.code) return { ok: true, code: body.code }
    // Lỗi nghiệp vụ (giờ giao, SĐT, sản phẩm hết bán…) CMS trả câu tiếng Việt
    if (res.status === 400 && body?.error) return { ok: false, offline: false, error: body.error }
    return { ok: false, offline: true, error: OFFLINE }
  } catch {
    return { ok: false, offline: true, error: OFFLINE }
  }
}
