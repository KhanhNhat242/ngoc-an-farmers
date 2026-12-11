import type { MediaView } from '@/services/media'

/** Tải 1 ảnh lên thư viện (Route Handler /api/admin/media) */
export async function uploadImage(file: File, alt: string): Promise<MediaView> {
  const fd = new FormData()
  fd.set('file', file)
  fd.set('alt', alt)
  const res = await fetch('/api/admin/media', { method: 'POST', body: fd })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body.error ?? 'Không tải được ảnh')
  return body as MediaView
}

/** Gợi ý alt từ tên file: "bo-hoa-hong.jpg" → "Bo hoa hong" (người dùng sửa lại cho đúng tiếng Việt có dấu) */
export const altFromName = (name: string) => {
  const s = name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim()
  return s ? s[0].toUpperCase() + s.slice(1) : 'Ảnh'
}
