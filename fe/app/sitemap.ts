import type { MetadataRoute } from 'next'
import { getCatalog, getPolicyContent } from '@/lib/cms'
import { policySectionHref } from '@/config/policy'
import { siteUrl } from '@/lib/seo'
import { categoryHref } from '@/lib/productFilters'

/**
 * sitemap.xml – trang chủ, danh sách sản phẩm (+ từng nhóm), mọi sản phẩm đang bán, Giới thiệu, Liên hệ, từng mục Chính sách.
 * Không đưa giỏ hàng, đặt hàng, xem trước, quản trị (đã chặn ở robots.txt).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl()
  const [{ categories, products }, { sections }] = await Promise.all([getCatalog(), getPolicyContent()])
  const url = (path: string) => `${base}${path}`

  return [
    { url: url('/'), changeFrequency: 'daily', priority: 1 },
    { url: url('/san-pham'), changeFrequency: 'daily', priority: 0.9 },
    ...categories.map((c) => ({
      url: url(categoryHref(c.id)),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    })),
    ...products.map((p) => ({
      url: url(`/san-pham/${p.slug}`),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
      images: p.images.slice(0, 1).map((src) => (src.startsWith('http') ? src : url(src))),
    })),
    { url: url('/gioi-thieu'), changeFrequency: 'monthly', priority: 0.6 },
    { url: url('/lien-he'), changeFrequency: 'monthly', priority: 0.6 },
    ...sections.map((s) => ({
      url: url(policySectionHref(s.id)),
      changeFrequency: 'monthly' as const,
      priority: 0.4,
    })),
  ]
}
