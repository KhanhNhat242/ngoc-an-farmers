import { redirect } from 'next/navigation'
import { getPolicyContent } from '@/lib/cms'
import { policySectionHref } from '@/config/policy'

/**
 * F10 – Chính sách bán hàng không có trang tổng (khách yêu cầu 11/12/2026): mỗi mục là 1 trang riêng ([muc]/page.tsx),
 * /chinh-sach-ban-hang chuyển tới mục đầu tiên (link "Chính sách bán hàng" ở footer, giỏ hàng, form đặt hàng vẫn dùng được).
 */
export default async function PolicyPage() {
  const { sections } = await getPolicyContent()
  redirect(sections[0] ? policySectionHref(sections[0].id) : '/')
}
