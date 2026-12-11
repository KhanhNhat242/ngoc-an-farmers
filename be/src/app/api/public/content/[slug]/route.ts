import type { ContentSlug } from '@/lib/types'
import { verifyPreviewToken } from '@/lib/previewToken'
import { publicContent } from '@/services/public'

const SLUGS: ContentSlug[] = ['home-hero', 'about-page', 'policy-page']

/**
 * Banner trang chủ / trang Giới thiệu / trang Chính sách. Chưa nhập nội dung → 404 (fe dùng bản tĩnh dự phòng).
 * ?preview=<vé>: trả bản nháp cho trang xem trước của trình sửa trên giao diện (vé sai/hết hạn → 401).
 */
export async function GET(req: Request, ctx: RouteContext<'/api/public/content/[slug]'>) {
  const { slug } = await ctx.params
  if (!SLUGS.includes(slug as ContentSlug)) return Response.json({ error: 'Không có trang này' }, { status: 404 })
  const preview = new URL(req.url).searchParams.get('preview')
  if (preview !== null && !verifyPreviewToken(slug, preview)) {
    return Response.json({ error: 'Phiên xem trước đã hết hạn. Tải lại trang quản trị.' }, { status: 401 })
  }
  const data = await publicContent(slug as ContentSlug, { draft: preview !== null })
  if (data === null) return Response.json({ error: 'Chưa có nội dung' }, { status: 404 })
  return Response.json(data, { headers: { 'cache-control': 'no-store' } })
}
