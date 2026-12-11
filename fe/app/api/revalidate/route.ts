import { timingSafeEqual } from 'crypto'
import { revalidateTag } from 'next/cache'
import { CMS_TAGS } from '@/lib/cmsTags'

/**
 * CMS (be/src/hooks/revalidateFe.ts) gọi khi dữ liệu đổi: POST { tag } kèm header x-revalidate-secret.
 * expire: 0 → lần truy cập kế tiếp đọc dữ liệu mới ngay (không phục vụ bản cũ) – theo docs revalidateTag (Route Handler).
 */
const same = (a: string, b: string) => {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET
  const given = request.headers.get('x-revalidate-secret') ?? ''
  if (!secret || !same(given, secret)) return Response.json({ ok: false }, { status: 401 })

  const body = (await request.json().catch(() => null)) as { tag?: unknown } | null
  const tag = body?.tag
  if (typeof tag !== 'string' || !(CMS_TAGS as readonly string[]).includes(tag))
    return Response.json({ ok: false, error: 'tag không hợp lệ' }, { status: 400 })

  revalidateTag(tag, { expire: 0 })
  return Response.json({ ok: true, tag })
}
