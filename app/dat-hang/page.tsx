import type { Metadata } from 'next'
import { Section } from '@/components/common/Section'
import PageBanner from '@/components/common/PageBanner'
import CheckoutForm from '@/components/cart/CheckoutForm'

export const metadata: Metadata = {
  title: 'Đặt hàng',
  robots: { index: false },
}

export default function CheckoutPage() {
  return (
    <>
      <PageBanner
        title="Chọn ngày giờ giao, gửi lời yêu thương"
        lead="Không cần thanh toán online – Ngọc An xác nhận đơn qua điện thoại hoặc Zalo trước khi giao."
        crumbs={[
          { href: '/', label: 'Trang chủ' },
          { href: '/gio-hang', label: 'Giỏ hàng' },
          { label: 'Đặt hàng' },
        ]}
      />
      <Section tone="ivory" fadeFrom="cream" padding="pt-8 pb-16 lg:pt-12 lg:pb-26">
        <div className="container-x">
          <CheckoutForm />
        </div>
      </Section>
    </>
  )
}
