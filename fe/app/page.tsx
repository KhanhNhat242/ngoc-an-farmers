import type { Metadata } from 'next'
import { getHeroSlides } from '@/lib/cms'
import { HomeView } from '@/components/home/HomeView'
import JsonLd from '@/components/seo/JsonLd'
import { storeLd, websiteLd } from '@/lib/jsonLd'
import { siteConfig } from '@/config/site'

export const metadata: Metadata = {
  // ≤ 65 ký tự (QA SEO 13/12)
  title: { absolute: `${siteConfig.name} – Hoa tươi, trái cây Việt, quà tặng TP.HCM` },
  description:
    'Đặt hoa tươi, trái cây Việt, đặc sản OCOP, giỏ quà tặng, mâm lễ và cây xanh tại TP. Hồ Chí Minh. Ngọc An xác nhận đơn qua điện thoại, Zalo trước khi giao.',
  alternates: { canonical: '/' },
}

/** Trang chủ – bố cục ở components/home/HomeView.tsx */
export default async function HomePage() {
  return (
    <>
      <JsonLd data={[storeLd(), websiteLd()]} />
      <HomeView slides={await getHeroSlides()} />
    </>
  )
}
