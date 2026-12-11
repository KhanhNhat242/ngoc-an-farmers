import { AppError } from '@/lib/errors'
import { verifyApiKey } from '@/services/apiKeys'
import { createWebOrder } from '@/services/orders'

/**
 * Tạo đơn từ website (fe/app/dat-hang/actions.ts). Header x-api-key = CMS_API_KEY trong be/.env.
 * 201 { code } | 400 { error, fields? } (câu tiếng Việt cho khách) | 401 | 500
 */
export async function POST(req: Request) {
  if (!verifyApiKey(req.headers.get('x-api-key'))) {
    return Response.json({ error: 'API key không hợp lệ' }, { status: 401 })
  }
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Dữ liệu gửi lên không hợp lệ' }, { status: 400 })
  }
  try {
    const order = await createWebOrder(body)
    return Response.json({ code: order.code }, { status: 201 })
  } catch (err) {
    if (err instanceof AppError && err.status < 500) {
      const first = err.fieldErrors ? Object.values(err.fieldErrors)[0] : undefined
      return Response.json({ error: first ?? err.message, fields: err.fieldErrors }, { status: 400 })
    }
    console.error('[orders] tạo đơn lỗi', err)
    return Response.json({ error: 'Lỗi hệ thống' }, { status: 500 })
  }
}
