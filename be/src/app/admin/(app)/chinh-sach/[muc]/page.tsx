import { redirect } from 'next/navigation'

/** Trang sửa riêng từng mục đã bỏ (16/12/2026: Chính sách là 1 trang) – link cũ về trang sửa chung */
export default function OldPolicySectionPage() {
  redirect('/admin/chinh-sach')
}
