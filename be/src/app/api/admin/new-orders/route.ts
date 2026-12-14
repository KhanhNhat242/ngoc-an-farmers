import { getCurrentUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { countNewOrders, latestWebOrderCode } from '@/services/orders'

/**
 * Số đơn Mới + mã đơn website mới nhất cho menu quản trị (Sidebar gọi khi chuyển trang, mỗi 15 giây và khi quay lại tab).
 * Dùng Route Handler thay Server Action: Server Action chạy lần lượt từng cái trên client
 * nên gọi định kỳ sẽ làm lượt chuyển trang phải chờ.
 */
export async function GET() {
  const user = await getCurrentUser()
  if (!user || !can(user, 'order.read')) return Response.json({ count: null }, { status: user ? 403 : 401 })
  const [count, latest] = await Promise.all([countNewOrders(user), latestWebOrderCode(user)])
  return Response.json({ count, latest }, { headers: { 'Cache-Control': 'no-store' } })
}
