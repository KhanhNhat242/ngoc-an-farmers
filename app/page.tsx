import Hero from '@/components/home/Hero'
import { USE_REFERENCE_IMAGES } from '@/config/demo'
import { CategoriesSection, GiftsSection, VietOcopSection } from '@/components/home/HomeSections'
import { ShowcaseSection, SignatureSection, ThucDuongSection } from '@/components/home/ShowcaseSections'

/**
 * Trang chủ: Hero · 6 nhóm · khối sản phẩm tượng trưng theo từng nhóm (data/showcase.ts) · Hàng Việt nổi bật · Quà & mâm lễ · Footer (layout)
 * Nền luân phiên: ivory → cream → ivory → … (fadeFrom = tone của khối phía trên)
 */
/** Khối Sản phẩm tiêu biểu chỉ có khi bật demo → nền khối Hoa tươi chuyển tiếp từ đúng màu phía trên */
const SIGNATURE_ON = USE_REFERENCE_IMAGES

export default function HomePage() {
  return (
    <>
      <Hero />
      <CategoriesSection />
      <SignatureSection fadeFrom="ivory" />
      <ShowcaseSection category="hoa-tuoi" tone="cream" fadeFrom={SIGNATURE_ON ? 'sand' : 'ivory'} />
      <ShowcaseSection category="trai-cay-tuoi" tone="ivory" fadeFrom="cream" splitBySub maxTiles={4} />
      <ThucDuongSection tone="cream" fadeFrom="ivory" />
      <ShowcaseSection category="qua-tang" tone="ivory" fadeFrom="cream" maxTiles={4} />
      <ShowcaseSection category="dung-cu-trong-cay" tone="cream" fadeFrom="ivory" maxTiles={4} />
      <ShowcaseSection category="thuc-duong" onlyWithSub tone="ivory" fadeFrom="cream" maxTiles={4} />
      <VietOcopSection tone="cream" fadeFrom="ivory" />
      <GiftsSection tone="ivory" fadeFrom="cream" />
    </>
  )
}
