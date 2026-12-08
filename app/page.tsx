import Hero from '@/components/home/Hero'
import { CategoriesSection, GiftsSection, VietOcopSection } from '@/components/home/HomeSections'
import { ShowcaseSection, ThucDuongSection } from '@/components/home/ShowcaseSections'

/**
 * Trang chủ: Hero · 6 nhóm · khối sản phẩm tượng trưng theo từng nhóm (data/showcase.ts) · Hàng Việt nổi bật · Quà & mâm lễ · Footer (layout)
 * Nền luân phiên: ivory → cream → ivory → … (fadeFrom = tone của khối phía trên)
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <CategoriesSection />
      <ShowcaseSection category="hoa-tuoi" tone="cream" fadeFrom="ivory" solemnWords={['viếng', 'cúng']} />
      <ShowcaseSection category="trai-cay-tuoi" tone="ivory" fadeFrom="cream" />
      <ThucDuongSection tone="cream" fadeFrom="ivory" />
      <ShowcaseSection category="qua-tang" tone="ivory" fadeFrom="cream" solemnWords={['cúng']} />
      <ShowcaseSection category="dung-cu-trong-cay" tone="cream" fadeFrom="ivory" />
      <ShowcaseSection category="dinh-duong" tone="ivory" fadeFrom="cream" />
      <VietOcopSection tone="cream" fadeFrom="ivory" />
      <GiftsSection tone="ivory" fadeFrom="cream" />
    </>
  )
}
