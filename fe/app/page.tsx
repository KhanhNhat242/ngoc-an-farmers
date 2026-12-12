import type { Metadata } from 'next'
import { getHeroSlides } from '@/lib/cms'
import { HomeView } from '@/components/home/HomeView'

export const metadata: Metadata = {
  title: { absolute: 'Ngọc An Farmers Market – Hoa tươi, trái cây Việt, quà tặng tại TP.HCM' },
  description:
    'Đặt hoa tươi, trái cây Việt, đặc sản OCOP, giỏ quà tặng, mâm lễ và cây xanh tại TP. Hồ Chí Minh. Ngọc An xác nhận đơn qua điện thoại, Zalo trước khi giao.',
  alternates: { canonical: '/' },
}

/** Trang chủ – bố cục ở components/home/HomeView.tsx */
export default async function HomePage() {
  return <HomeView slides={await getHeroSlides()} />
}
