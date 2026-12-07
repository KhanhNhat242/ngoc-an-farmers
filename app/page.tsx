import Hero from '@/components/home/Hero'
import {
  CategoriesSection,
  GiftsSection,
  HomemadeSection,
  OccasionsSection,
  StorySection,
  VietOcopSection,
} from '@/components/home/HomeSections'

/**
 * Trang chủ – 8 khối theo bảng định mức (REQUIREMENTS / brief thiết kế):
 * 1 Hero · 2 7 nhóm · 3 Dịp · 4 Việt & OCOP · 5 Nhà Ngọc An · 6 Quà & mâm lễ · 7 Câu chuyện & USP · 8 Footer (layout)
 * Nền luân phiên: cream → ivory → cream → ivory → cream → ivory → sand → earth
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <CategoriesSection />
      {/* <OccasionsSection /> */}
      <VietOcopSection />
      <HomemadeSection />
      <GiftsSection />
      {/* <StorySection /> */}
    </>
  )
}
