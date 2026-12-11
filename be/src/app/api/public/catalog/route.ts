import { publicCatalog } from '@/services/public'

/** Danh mục cho fe: nhóm, dịp, sản phẩm đang hiện (fe cache theo tag "catalog") */
export async function GET() {
  return Response.json(await publicCatalog(), { headers: { 'cache-control': 'no-store' } })
}
