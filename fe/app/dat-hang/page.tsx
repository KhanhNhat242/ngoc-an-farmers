import type { Metadata } from 'next'
import PageBanner from '@/components/common/PageBanner'
import CheckoutForm from '@/components/cart/CheckoutForm'

export const metadata: Metadata = {
  title: 'Đặt hàng',
  description: 'Điền thông tin người nhận, chọn ngày và khung giờ giao. Ngọc An xác nhận đơn qua điện thoại hoặc Zalo trước khi giao.',
  robots: { index: false },
}

export default function CheckoutPage() {
  return (
    <>
      {/* Đặt thành công thì CheckoutForm ẩn banner, chỉ còn thẻ xác nhận */}
      <CheckoutForm
        banner={
          <PageBanner
            title="Chọn ngày giờ giao, gửi lời yêu thương"
            lead="Không cần thanh toán online – Ngọc An xác nhận đơn qua điện thoại hoặc Zalo trước khi giao."
            crumbs={[
              { href: '/', label: 'Trang chủ' },
              { href: '/gio-hang', label: 'Giỏ hàng' },
              { label: 'Đặt hàng' },
            ]}
          />
        }
      />
    </>
  )
}
