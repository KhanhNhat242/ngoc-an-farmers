import { ABOUT_TEXTS } from '@/data/aboutTexts'
import { categories } from '@/data/categories'
import { occasions } from '@/data/occasions'
import { products, showcasePool } from '@/data/products'
import { ALL_SLIDES } from '@/data/heroSlides'
import { TRUST_MARKS } from '@/data/trustMarks'
import { PHOTOS } from '@/data/storeGallery'
import { USP_TEXTS } from '@/data/usps'
import { POLICY_LEAD, POLICY_SECTIONS, POLICY_TITLE } from '@/config/policyContent'
import { categoryRef, heroRef, sectionRef } from '@/config/demo'
import type { CatalogData } from '@/lib/catalog'
import type { AboutContent, HeroSlide, PolicyContent } from '@/types/content'

/**
 * Dữ liệu tĩnh trong data/ và config/: dùng khi chưa đặt CMS_URL (chạy demo không cần CMS).
 * Đây cũng là nguồn xuất seed cho CMS (scripts/export-seed.ts).
 */
export const staticCatalog = (): CatalogData => ({ categories, occasions, products, showcasePool })

export const staticHeroSlides = (): HeroSlide[] =>
  ALL_SLIDES.map((s) => {
    const cat = categories.find((c) => c.id === s.cat)!
    return {
      cat: s.cat,
      tab: s.tab,
      title: s.title,
      sub: s.sub,
      desc: s.desc,
      cta: s.cta,
      image: heroRef(s.cat)?.src ?? s.image ?? cat.image,
      alt: heroRef(s.cat)?.alt ?? categoryRef(s.cat)?.alt ?? s.alt,
      focus: s.focus,
      loai: s.loai,
      // Ảnh tham khảo demo không phải ảnh cần ghi nguồn
      credit: heroRef(s.cat) ? undefined : s.credit,
    }
  })

export const staticAbout = (): AboutContent => ({
  hero: {
    titleLine1: 'Hàng Việt chất lượng',
    titleLine2: 'cho người Việt',
    // Lĩnh vực kinh doanh (rút gọn từ nội dung khách gửi 08/12/2026)
    businessLines: ['Hoa & trái cây tươi', 'Dinh dưỡng, OCOP', 'Nông sản sạch, phát thải thấp', 'Cây xanh'],
    highlight: 'quà tặng, mâm cúng lễ',
    image: {
      src: sectionRef('about-hero')?.src ?? '/images/photos/about-farmer.webp',
      alt: sectionRef('about-hero')?.alt ?? 'Người nông dân Ngọc An cầm giỏ nông sản Việt vừa thu hoạch',
    },
  },
  usp: {
    title: 'Ba giá trị chúng tôi giữ gìn',
    lead: 'Mỗi món hàng đến tay khách đều được Ngọc An chọn với cùng một tiêu chí: hàng Việt, tươi lành, trao gửi trọn vẹn.',
    imageLarge: {
      src: '/images/photos/hero.webp',
      alt: 'Nia trái cây Việt: xoài, thanh long, măng cụt, chôm chôm, bưởi bên bình cúc vạn thọ',
    },
    imageSmall: { src: '/images/photos/homemade-drinks.webp', alt: 'Nước ép, sinh tố và yaourt nhà làm của Ngọc An' },
    items: USP_TEXTS,
  },
  gallery: PHOTOS.map((p) => ({ src: p.src, alt: p.alt })),
  trust: TRUST_MARKS,
  texts: ABOUT_TEXTS,
})

export const staticPolicy = (): PolicyContent => ({ title: POLICY_TITLE, lead: POLICY_LEAD, sections: POLICY_SECTIONS })
