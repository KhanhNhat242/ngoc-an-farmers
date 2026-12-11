import type { IconName } from '@/components/ui/Icon'
import type { Permission } from '@/lib/auth/permissions'

export type NavItem = { href: string; label: string; icon: IconName; perm?: Permission }
export type NavGroup = { label: string; items: NavItem[] }

/** Menu trang quản trị. Mục có perm chỉ hiện với người có quyền đó. */
export const NAV: NavGroup[] = [
  {
    label: 'Bán hàng',
    items: [
      { href: '/admin', label: 'Tổng quan', icon: 'home' },
      { href: '/admin/don-hang', label: 'Đơn hàng', icon: 'orders', perm: 'order.read' },
    ],
  },
  {
    label: 'Danh mục',
    items: [
      { href: '/admin/san-pham', label: 'Sản phẩm', icon: 'product', perm: 'product.write' },
      { href: '/admin/nhom-hang', label: 'Nhóm hàng', icon: 'category', perm: 'category.write' },
      { href: '/admin/nhom-con', label: 'Nhóm con', icon: 'sub', perm: 'subcategory.write' },
      { href: '/admin/dip-tang', label: 'Dịp tặng', icon: 'occasion', perm: 'occasion.write' },
      { href: '/admin/thu-vien-anh', label: 'Thư viện ảnh', icon: 'image', perm: 'media.library' },
    ],
  },
  {
    label: 'Nội dung web',
    items: [
      { href: '/admin/banner', label: 'Banner trang chủ', icon: 'banner', perm: 'content.home-hero' },
      { href: '/admin/gioi-thieu', label: 'Trang Giới thiệu', icon: 'about', perm: 'content.about-page' },
      { href: '/admin/chinh-sach', label: 'Trang Chính sách', icon: 'policy', perm: 'content.policy-page' },
    ],
  },
  {
    label: 'Hệ thống',
    items: [
      { href: '/admin/tai-khoan', label: 'Tài khoản', icon: 'users', perm: 'user.manage' },
    ],
  },
]
