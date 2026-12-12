import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/seo'

/** robots.txt – cho phép mọi trang công khai; chặn trang quản trị (Multi-Zones), API, giỏ hàng, đặt hàng, xem trước CMS */
export default function robots(): MetadataRoute.Robots {
  const base = siteUrl()
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/', '/cms-static/', '/gio-hang', '/dat-hang', '/xem-truoc/'],
    },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  }
}
