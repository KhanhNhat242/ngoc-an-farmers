import type { PreviewInfo } from '@/components/admin/VisualEditor'
import { createPreviewToken } from '@/lib/previewToken'
import type { ContentSlug } from '@/lib/types'

const PAGE: Record<ContentSlug, PreviewInfo['page']> = { 'home-hero': 'trang-chu', 'about-page': 'gioi-thieu', 'policy-page': 'chinh-sach' }

/** Thông tin khung "Sửa trên giao diện" cho trang nội dung; null kèm lý do khi chưa dùng được */
export function contentPreview(slug: ContentSlug, hasContent: boolean, query?: string): { preview: PreviewInfo | null; previewOff?: string } {
  const feUrl = process.env.FE_URL
  if (!feUrl) return { preview: null, previewOff: 'Đặt FE_URL trong be/.env (địa chỉ website, vd. http://localhost:3000) để sửa trực tiếp trên giao diện.' }
  if (!hasContent)
    return {
      preview: null,
      previewOff: 'Trang này chưa có nội dung trong CMS (web đang dùng nội dung mặc định). Chạy "npm run seed" trong thư mục be để chép nội dung đang có trên web vào CMS, rồi sửa trực tiếp trên giao diện.',
    }
  return { preview: { feUrl, token: createPreviewToken(slug), page: PAGE[slug], ...(query ? { query } : {}) } }
}
