import { siteConfig } from '@/config/site'

/**
 * SEO cơ bản: URL gốc của web (sitemap, robots, canonical, Open Graph) và cắt mô tả meta.
 * TODO(xac-nhan): đặt NEXT_PUBLIC_SITE_URL = tên miền thật khi go-live. Chưa đặt thì trên Vercel dùng tên miền production
 * của project (VERCEL_PROJECT_PRODUCTION_URL), chạy máy dùng localhost.
 */
export function siteUrl(): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (env) return env.replace(/\/+$/, '')
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  if (vercel) return `https://${vercel}`
  return 'http://localhost:3000'
}

/** Mô tả meta ≤ ~160 ký tự, cắt ở ranh giới từ, bỏ xuống dòng/khoảng trắng thừa */
export function metaDescription(text: string | undefined | null, max = 160): string | undefined {
  const s = (text ?? '').replace(/\s+/g, ' ').trim()
  if (!s) return undefined
  if (s.length <= max) return s
  const cut = s.slice(0, max - 1)
  const at = cut.lastIndexOf(' ')
  return `${(at > max * 0.6 ? cut.slice(0, at) : cut).replace(/[\s,;:–-]+$/, '')}…`
}

/** Tiêu đề trang ≤ 60 ký tự (Google cắt tiêu đề dài, QA SEO 13/12) */
export const TITLE_MAX = 60

/** Cắt ở ranh giới từ, thêm "…" */
function clip(text: string, max: number): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  const at = cut.lastIndexOf(' ')
  return `${(at > max * 0.5 ? cut.slice(0, at) : cut).replace(/[\s,;:–-]+$/, '')}…`
}

/**
 * Tiêu đề trang chi tiết: thử lần lượt "chính – phụ | Tên đầy đủ", "chính | Tên đầy đủ", "chính – phụ | Tên ngắn",
 * "chính | Tên ngắn"; vẫn quá dài thì cắt phần chính. Trả `absolute` (bỏ qua mẫu "%s | Tên" ở layout).
 */
export function pageTitle(main: string, extra?: string): { absolute: string } {
  const full = ` | ${siteConfig.name}`
  const short = ` | ${siteConfig.shortName}`
  const tries = [extra && `${main} – ${extra}${full}`, `${main}${full}`, extra && `${main} – ${extra}${short}`, `${main}${short}`]
  const fit = tries.find((t): t is string => !!t && t.length <= TITLE_MAX)
  return { absolute: fit ?? `${clip(main, TITLE_MAX - short.length)}${short}` }
}
