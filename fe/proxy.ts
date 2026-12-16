import { NextResponse, type NextRequest } from 'next/server'
import { POLICY_SECTIONS } from '@/config/policyContent'
import type { CategoryId } from '@/types'

/**
 * Trả HTTP 404 thật cho link sai (QA SEO 13/12). Với cacheComponents, notFound() trong trang chạy sau khi
 * phần khung đã gửi kèm mã 200 (chỉ thêm noindex) – muốn 404 phải chặn ở đây, trước khi trang render
 * (node_modules/next/dist/docs/01-app/02-guides/streaming.md, mục "The HTTP contract").
 * Không chắc (CMS lỗi/chậm) thì cho qua: trang vẫn tự notFound() + noindex.
 */

/** 6 nhóm cố định (REQUIREMENTS mục 5) – `satisfies` báo lỗi nếu CategoryId đổi mà quên sửa ở đây */
const CATEGORY_IDS = new Set(
  Object.keys({
    'hoa-tuoi': 1,
    'trai-cay-tuoi': 1,
    'thuc-duong': 1,
    'qua-tang': 1,
    'nha-ngoc-an': 1,
    'dung-cu-trong-cay': 1,
  } satisfies Record<CategoryId, 1>),
)

const CMS_URL = process.env.CMS_URL?.replace(/\/$/, '')
const POLICY_TTL = 60_000
let policyIds: { ids: Set<string>; at: number } | null = null

/** Mã các mục chính sách (CMS đặt), nhớ 60 giây; lỗi → null (cho qua) */
async function getPolicyIds(): Promise<Set<string> | null> {
  if (policyIds && Date.now() - policyIds.at < POLICY_TTL) return policyIds.ids
  try {
    let sections: { id: string }[] = POLICY_SECTIONS
    if (CMS_URL) {
      const res = await fetch(`${CMS_URL}/api/public/content/policy-page`, { signal: AbortSignal.timeout(3_000) })
      if (res.ok) sections = ((await res.json()) as { sections: { id: string }[] }).sections
      else if (res.status !== 404) return null
    }
    policyIds = { ids: new Set(sections.map((s) => s.id)), at: Date.now() }
    return policyIds.ids
  } catch {
    return null
  }
}

/** Đường dẫn không có route nào → Next render app/not-found.tsx với mã 404 */
const notFound = (req: NextRequest) => NextResponse.rewrite(new URL('/_khong-tim-thay', req.url))

export async function proxy(req: NextRequest) {
  let path: string
  try {
    path = decodeURIComponent(req.nextUrl.pathname)
  } catch {
    return notFound(req)
  }
  const [, root, a, b] = path.split('/')
  if (root === 'san-pham' && a === 'nhom' && b !== undefined) {
    return CATEGORY_IDS.has(b) ? NextResponse.next() : notFound(req)
  }
  // Chính sách là 1 trang (16/12): link cũ /chinh-sach-ban-hang/<mã mục> → neo #<mã mục>; mã sai → 404
  if (root === 'chinh-sach-ban-hang' && a) {
    const ids = await getPolicyIds()
    if ((ids && !ids.has(a)) || b !== undefined) return notFound(req)
    const to = new URL('/chinh-sach-ban-hang', req.url)
    to.hash = a
    return NextResponse.redirect(to, 308)
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/san-pham/nhom/:nhom', '/chinh-sach-ban-hang/:muc'],
}
