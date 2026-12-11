import type { Role } from '@/lib/types'
import { forbidden } from '@/lib/errors'

/**
 * Phân quyền (REQUIREMENTS F14a):
 * - admin: toàn quyền.
 * - staff: chỉ dùng các khu vực (mục menu) Quản trị viên đã chọn trong `access`; không xóa, không quản lý tài khoản/API key.
 * Mỗi quyền gắn với các khu vực mở nó; quyền không gắn khu vực nào là của riêng Quản trị viên.
 */

/** Khu vực = mục menu nhân viên có thể được giao (Tổng quan luôn có, Tài khoản/Cài đặt chỉ Quản trị viên) */
export const AREAS = [
  { id: 'orders', label: 'Đơn hàng', group: 'Bán hàng', note: 'Xem, đổi trạng thái, tạo đơn tay' },
  { id: 'products', label: 'Sản phẩm', group: 'Danh mục', note: 'Thêm, sửa, ẩn sản phẩm' },
  { id: 'categories', label: 'Nhóm hàng', group: 'Danh mục', note: 'Sửa 6 nhóm hàng' },
  { id: 'subcategories', label: 'Nhóm con', group: 'Danh mục', note: 'Thêm, sửa, xóa nhóm con' },
  { id: 'occasions', label: 'Dịp tặng', group: 'Danh mục', note: 'Thêm, sửa, xóa dịp tặng' },
  { id: 'media', label: 'Thư viện ảnh', group: 'Danh mục', note: 'Tải ảnh, sửa mô tả ảnh' },
  { id: 'banner', label: 'Banner trang chủ', group: 'Nội dung web', note: 'Sửa banner trên web' },
  { id: 'about', label: 'Trang Giới thiệu', group: 'Nội dung web', note: 'Sửa trang Giới thiệu' },
  { id: 'policy', label: 'Trang Chính sách', group: 'Nội dung web', note: 'Sửa trang Chính sách' },
] as const

export type AreaId = (typeof AREAS)[number]['id']
export const AREA_IDS = AREAS.map((a) => a.id) as AreaId[]

/** Nhân viên tạo trước khi có phân quyền theo mục: giữ đúng quyền cũ */
export const DEFAULT_STAFF_AREAS: AreaId[] = ['orders', 'products', 'categories', 'media']

const CONTENT_AREAS = ['banner', 'about', 'policy'] as const

const TABLE = {
  'order.read': ['orders'],
  'order.write': ['orders'],
  'order.delete': [],
  // Chọn trạng thái bất kỳ (bỏ qua bước, quay lại bước trước). Nhân viên chỉ đi từng bước hoặc Hủy.
  'order.status.any': [],
  // Khối Doanh thu ở Tổng quan: chỉ Quản trị viên
  'revenue.read': [],
  'product.write': ['products'],
  'product.delete': [],
  'category.write': ['categories'],
  'subcategory.write': ['subcategories'],
  'occasion.write': ['occasions'],
  // Tải ảnh: cần cho thư viện ảnh và mọi form có gắn ảnh
  'media.write': ['media', 'products', 'categories', ...CONTENT_AREAS],
  // Trang Thư viện ảnh (menu, sửa mô tả ảnh)
  'media.library': ['media'],
  'media.delete': [],
  'content.home-hero': ['banner'],
  'content.about-page': ['about'],
  'content.policy-page': ['policy'],
  'user.manage': [],
} as const satisfies Record<string, readonly AreaId[]>

export type Permission = keyof typeof TABLE

/** Người đang thao tác (đã đăng nhập). access chỉ có nghĩa với staff. */
export type Actor = { id: string; name: string; email: string; role: Role; access: AreaId[] }

/** Lọc danh sách khu vực đã lưu (bỏ giá trị lạ); staff chưa có danh sách → mặc định cũ */
export function normalizeAccess(role: Role, access: readonly string[] | undefined | null): AreaId[] {
  if (role === 'admin') return [...AREA_IDS]
  if (!access) return [...DEFAULT_STAFF_AREAS]
  return AREA_IDS.filter((id) => access.includes(id))
}

export const can = (actor: Pick<Actor, 'role' | 'access'> | null | undefined, perm: Permission) => {
  if (!actor) return false
  if (actor.role === 'admin') return true
  return (TABLE[perm] as readonly AreaId[]).some((a) => actor.access.includes(a))
}

export function assertCan(actor: Actor, perm: Permission) {
  if (!can(actor, perm)) throw forbidden()
}

export const ROLE_LABEL: Record<Role, string> = { admin: 'Quản trị viên', staff: 'Nhân viên' }
