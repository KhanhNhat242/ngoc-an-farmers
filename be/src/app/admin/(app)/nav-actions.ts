'use server'

import { getCurrentUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { countNewOrders } from '@/services/orders'

/**
 * Số đơn Mới cho menu quản trị (gọi định kỳ từ Sidebar). Chưa đăng nhập / không có quyền → null
 * (không redirect: hàm chạy ngầm, không được tự chuyển trang).
 */
export async function newOrderCountAction(): Promise<number | null> {
  const user = await getCurrentUser()
  if (!user || !can(user, 'order.read')) return null
  return countNewOrders(user)
}
