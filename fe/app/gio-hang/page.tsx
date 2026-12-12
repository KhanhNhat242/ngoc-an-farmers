import type { Metadata } from 'next'
import { Section } from '@/components/common/Section'
import PageBanner from '@/components/common/PageBanner'
import CartView from '@/components/cart/CartView'

export const metadata: Metadata = {
  title: 'Giỏ hàng',
  description: 'Kiểm tra sản phẩm, số lượng trong giỏ hàng Ngọc An Farmers Market trước khi chọn ngày giờ giao.',
  robots: { index: false },
}

export default function CartPage() {
  return (
    <>
      <PageBanner
        title="Giỏ hàng của bạn"
        lead="Kiểm tra lại sản phẩm, số lượng rồi chọn ngày giờ giao ở bước tiếp theo."
        crumbs={[{ href: '/', label: 'Trang chủ' }, { label: 'Giỏ hàng' }]}
      />
      <Section tone="ivory" fadeFrom="cream" padding="pt-8 pb-16 lg:pt-12 lg:pb-26">
        <div className="container-x">
          <CartView />
        </div>
      </Section>
    </>
  )
}
