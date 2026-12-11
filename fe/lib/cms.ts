import { cacheLife, cacheTag } from 'next/cache'
import { buildCatalog, type CatalogData } from '@/lib/catalog'
import { staticAbout, staticCatalog, staticHeroSlides, staticPolicy } from '@/lib/staticContent'
import { withAboutTexts } from '@/data/aboutTexts'
import type { AboutContent, HeroSlide, PolicyContent } from '@/types/content'

/**
 * Đọc dữ liệu từ CMS (be/, CMS tự xây) – REQUIREMENTS F14.
 * - Chưa đặt CMS_URL → dùng dữ liệu tĩnh data/, config/ (chạy demo không cần CMS).
 * - Có CMS_URL → đọc GET /api/public/catalog và /api/public/content/<slug>. CMS trả sẵn đúng kiểu fe dùng
 *   (be/src/services/public.ts), URL ảnh tuyệt đối. Trang nội dung chưa nhập trong CMS (404) → dùng bản tĩnh.
 *   CMS lỗi khác thì ném lỗi (không lặng lẽ hiện dữ liệu cũ trên web thật).
 * Cache bằng 'use cache' + cacheTag; CMS gọi POST /api/revalidate khi dữ liệu đổi (be/src/lib/revalidate.ts),
 * nên tag ở đây phải khớp tag bên be: catalog, home-hero, about-page, policy-page.
 * Chỉ gọi ở server (server component, generateMetadata…). Client lấy danh mục qua useCatalog().
 */

const CMS_URL = process.env.CMS_URL?.replace(/\/$/, '')

/** GET JSON từ CMS; 404 → null */
async function cms<T>(path: string): Promise<T | null> {
  const res = await fetch(`${CMS_URL}${path}`, { signal: AbortSignal.timeout(15_000) })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`CMS ${path}: HTTP ${res.status}`)
  return (await res.json()) as T
}

/* ───────────── Danh mục: nhóm, nhóm con, dịp, sản phẩm ───────────── */

export async function getCatalogData(): Promise<CatalogData> {
  'use cache'
  cacheTag('catalog')
  cacheLife('hours')
  if (!CMS_URL) return staticCatalog()
  const data = await cms<CatalogData>('/api/public/catalog')
  if (!data) throw new Error('CMS /api/public/catalog: HTTP 404')
  return data
}

/** Danh mục kèm bảng tra cứu (categoryById, getProductBySlug…) – dùng ở server component */
export async function getCatalog() {
  return buildCatalog(await getCatalogData())
}

/* ───────────── Banner trang chủ ───────────── */

/** Slide hero; bỏ slide của nhóm chưa có sản phẩm (không dẫn tới trang lọc rỗng) */
export async function getHeroSlides(): Promise<HeroSlide[]> {
  'use cache'
  cacheTag('home-hero', 'catalog')
  cacheLife('hours')

  const { products } = await getCatalogData()
  const hasProducts = (cat: string) => products.some((p) => p.category === cat)
  const slides = (CMS_URL && (await cms<HeroSlide[]>('/api/public/content/home-hero'))) || staticHeroSlides()
  return slides.filter((s) => hasProducts(s.cat))
}

/* ───────────── Trang Giới thiệu ───────────── */

export async function getAboutContent(): Promise<AboutContent> {
  'use cache'
  cacheTag('about-page')
  cacheLife('hours')
  if (!CMS_URL) return staticAbout()
  const data = await cms<AboutContent>('/api/public/content/about-page')
  return data ? aboutWithFallback(data) : staticAbout()
}

/** Ảnh bắt buộc mà CMS không còn (đã xóa) → giữ ảnh tĩnh để không vỡ bố cục */
function aboutWithFallback(data: AboutContent): AboutContent {
  const fallback = staticAbout()
  return {
    ...data,
    texts: withAboutTexts(data.texts),
    hero: { ...data.hero, image: data.hero.image.src ? data.hero.image : fallback.hero.image },
    usp: {
      ...data.usp,
      imageLarge: data.usp.imageLarge.src ? data.usp.imageLarge : fallback.usp.imageLarge,
      imageSmall: data.usp.imageSmall.src ? data.usp.imageSmall : fallback.usp.imageSmall,
    },
  }
}

/* ───────────── Trang Chính sách bán hàng ───────────── */

export async function getPolicyContent(): Promise<PolicyContent> {
  'use cache'
  cacheTag('policy-page')
  cacheLife('hours')
  if (!CMS_URL) return staticPolicy()
  return (await cms<PolicyContent>('/api/public/content/policy-page')) ?? staticPolicy()
}

/* ───────────── Trang xem trước cho trình sửa trên giao diện của CMS ───────────── */

type PreviewMap = { 'home-hero': HeroSlide[]; 'about-page': AboutContent; 'policy-page': PolicyContent }
export type PreviewResult<S extends keyof PreviewMap> = { ok: true; data: PreviewMap[S] } | { ok: false; message: string }

/**
 * Đọc bản nháp từ CMS bằng vé xem trước (CMS cấp, gắn với 1 trang, có hạn). Không cache.
 * Chỉ dùng ở app/xem-truoc; web thật luôn đọc bản đã lưu ở các hàm trên.
 */
export async function getPreviewContent<S extends keyof PreviewMap>(slug: S, token: string): Promise<PreviewResult<S>> {
  if (!CMS_URL) return { ok: false, message: 'Website chưa nối CMS (thiếu CMS_URL).' }
  const res = await fetch(`${CMS_URL}/api/public/content/${slug}?preview=${encodeURIComponent(token)}`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
  })
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null
    return { ok: false, message: body?.error ?? `CMS trả lỗi HTTP ${res.status}.` }
  }
  const data = (await res.json()) as PreviewMap[S]
  return { ok: true, data: (slug === 'about-page' ? aboutWithFallback(data as AboutContent) : data) as PreviewMap[S] }
}
