/**
 * Báo fe xóa cache theo tag (fe/app/api/revalidate/route.ts) khi dữ liệu CMS đổi.
 * Thiếu FE_URL / REVALIDATE_SECRET thì bỏ qua (fe tự làm mới theo cacheLife).
 * Lỗi chỉ ghi log, không chặn việc lưu trong admin.
 */
export const FE_TAGS = ['catalog', 'home-hero', 'about-page', 'policy-page'] as const
export type FeTag = (typeof FE_TAGS)[number]

export async function revalidateFe(...tags: FeTag[]) {
  const url = process.env.FE_URL
  const secret = process.env.REVALIDATE_SECRET
  if (!url || !secret) return
  await Promise.all(
    [...new Set(tags)].map(async (tag) => {
      try {
        const res = await fetch(new URL('/api/revalidate', url), {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-revalidate-secret': secret },
          body: JSON.stringify({ tag }),
          signal: AbortSignal.timeout(5000),
        })
        if (!res.ok) console.warn(`[revalidate] "${tag}" lỗi HTTP ${res.status}`)
      } catch (err) {
        console.warn(`[revalidate] không gọi được fe cho "${tag}": ${(err as Error).message}`)
      }
    }),
  )
}

/** URL công khai của CMS (link trong email, URL ảnh lưu cục bộ gửi cho fe) */
export const cmsPublicUrl = () => (process.env.CMS_PUBLIC_URL || 'http://localhost:3001').replace(/\/$/, '')

/** URL ảnh tuyệt đối cho fe: Cloudinary đã tuyệt đối; ảnh cục bộ "/media/…" → nối CMS_PUBLIC_URL */
export const absoluteUrl = (url: string) => (url.startsWith('/') ? `${cmsPublicUrl()}${url}` : url)
