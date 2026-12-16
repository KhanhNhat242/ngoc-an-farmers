import { siteConfig } from '@/config/site'
import type { Product } from '@/types'
import { siteUrl } from '@/lib/seo'

/**
 * Dữ liệu cấu trúc schema.org (JSON-LD) cho Google: cửa hàng, sản phẩm, breadcrumb.
 * Chỉ dùng thông tin đã có trong config/site.ts, data/CMS – không thêm đánh giá, tọa độ chưa xác nhận (AGENTS §4).
 */
export type JsonLdObject = Record<string, unknown>

export const absUrl = (path: string) => (/^https?:\/\//.test(path) ? path : `${siteUrl()}${path.startsWith('/') ? '' : '/'}${path}`)

export const storeId = () => `${siteUrl()}/#store`

/** "Số 70, đường…, khu phố…, phường…, TP. Hồ Chí Minh" → PostalAddress (phần cuối = tỉnh/thành, kế cuối = phường) */
function postalAddress(full: string) {
  const parts = full.split(',').map((s) => s.trim()).filter(Boolean)
  const region = parts.pop()
  const locality = parts.pop()
  return {
    '@type': 'PostalAddress',
    streetAddress: parts.join(', '),
    addressLocality: locality,
    addressRegion: region,
    addressCountry: 'VN',
  }
}

/** Cửa hàng (LocalBusiness › Store) – trang chủ, trang Liên hệ; trang sản phẩm tham chiếu qua @id */
export function storeLd(): JsonLdObject {
  const { name, description, contact, links } = siteConfig
  return {
    '@context': 'https://schema.org',
    '@type': 'Store',
    '@id': storeId(),
    name,
    description,
    url: absUrl('/'),
    logo: absUrl('/images/brand/logo-ngoc-an.png'),
    image: absUrl('/images/photos/hero.webp'),
    telephone: `+84${contact.phoneRaw.replace(/^0/, '')}`,
    address: postalAddress(contact.address),
    hasMap: links.googleMaps,
    sameAs: [links.facebook, links.tiktok],
    currenciesAccepted: 'VND',
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: contact.hours.opens,
      closes: contact.hours.closes,
    },
  }
}

/** WebSite – trang chủ */
export function websiteLd(): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl()}/#website`,
    name: siteConfig.name,
    url: absUrl('/'),
    inLanguage: 'vi-VN',
    publisher: { '@id': storeId() },
  }
}

/** Breadcrumb – mục cuối là trang hiện tại */
export function breadcrumbLd(items: { name: string; path: string }[]): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: absUrl(it.path) })),
  }
}

/** Product + Offer. Sản phẩm "Liên hệ báo giá" (price null) không có Offer. */
export function productLd(p: Product, opts: { category?: string; description?: string }): JsonLdObject {
  const url = absUrl(`/san-pham/${p.slug}`)
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: p.name,
    url,
    sku: p.slug,
    image: p.images.map(absUrl),
    description: opts.description,
    ...(opts.category ? { category: opts.category } : {}),
    ...(p.price !== null
      ? {
          offers: {
            '@type': 'Offer',
            url,
            price: p.price,
            priceCurrency: 'VND',
            availability: 'https://schema.org/InStock',
            itemCondition: 'https://schema.org/NewCondition',
            seller: { '@id': storeId() },
          },
        }
      : {}),
  }
}
