import { getCurrentUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { countNewOrders } from '@/services/orders'

/**
 * Số đơn Mới cho menu quản trị (Sidebar gọi khi chuyển trang và mỗi 60 giây).
 * Dùng Route Handler thay Server Action: Server Action chạy lần lượt từng cái trên client
 * nên gọi định kỳ sẽ làm lượt chuyển trang phải chờ.
 */
export async function GET() {
  const user = await getCurrentUser()
  if (!user || !can(user, 'order.read')) return Response.json({ count: null }, { status: user ? 403 : 401 })
  return Response.json({ count: await countNewOrders(user) }, { headers: { 'Cache-Control': 'no-store' } })
}
