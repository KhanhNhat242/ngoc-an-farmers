import Hero from '@/components/home/Hero'
import { getCatalog } from '@/lib/cms'
import type { HeroSlide } from '@/types/content'
import { CategoriesSection, GiftsSection, VietOcopSection } from '@/components/home/HomeSections'
import { ShowcaseSection, SignatureSection, ThucDuongSection } from '@/components/home/ShowcaseSections'

/**
 * Trang chủ: Hero · 6 nhóm · khối sản phẩm tượng trưng theo từng nhóm (data/showcase.ts) · Hàng Việt nổi bật · Quà & mâm lễ · Footer (layout)
 * `edit`: trang xem trước của trình sửa trên giao diện (banner sửa được).
 * Nền luân phiên: ivory → cream → ivory → … (fadeFrom = tone của khối phía trên)
 */
export async function HomeView({ slides, edit }: { slides: HeroSlide[]; edit?: boolean }) {
  const catalog = await getCatalog()
  /** Khối Sản phẩm nhà Ngọc An chỉ có khi nhóm có sản phẩm → nền khối Hoa tươi chuyển tiếp từ đúng màu phía trên */
  const SIGNATURE_ON = catalog.getProductsByCategory('nha-ngoc-an').length > 0
  return (
    <>
      <Hero slides={slides} edit={edit} />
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
