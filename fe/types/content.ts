import type { CategoryId, SubcategoryId } from '@/types'
import type { PolicySection } from '@/config/policyContent'
import type { TrustMark } from '@/data/trustMarks'
import type { AboutTexts } from '@/data/aboutTexts'

/**
 * Nội dung trang do CMS quản lý (Globals HomeHero, AboutPage, PolicyPage – REQUIREMENTS F14d).
 * lib/cms.ts đọc từ CMS hoặc dựng từ dữ liệu tĩnh (data/, config/) khi chưa nối CMS.
 */
export type ImageRef = { src: string; alt: string }

/** Slide hero đã chọn sẵn ảnh (ảnh riêng của slide, hoặc ảnh nhóm) */
export type HeroSlide = {
  cat: CategoryId
  tab: string
  title: [string, string]
  sub: string
  desc: string
  cta: string
  image: string
  alt: string
  focus?: string
  loai?: SubcategoryId
  credit?: { text: string; href: string }
  /** Vị trí slide trong CMS – chỉ có ở bản nháp cho trình sửa trên giao diện */
  ref?: number
}

export type AboutContent = {
  hero: { titleLine1: string; titleLine2: string; businessLines: string[]; highlight?: string; image: ImageRef }
  usp: { title: string; lead?: string; imageLarge: ImageRef; imageSmall: ImageRef; items: { title: string; text: string }[] }
  /** Đúng 9 ảnh, xếp theo lưới cố định trong components/about/StoreGallery.tsx */
  gallery: ImageRef[]
  trust: TrustMark[]
  /** Chữ các khối phía dưới (CMS có thể thiếu ô → lib/cms.ts ghép mặc định data/aboutTexts.ts) */
  texts: AboutTexts
}

export type PolicyContent = { title: string; lead: string; sections: PolicySection[] }
