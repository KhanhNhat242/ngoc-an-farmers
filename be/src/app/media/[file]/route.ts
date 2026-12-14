import fs from 'fs/promises'
import path from 'path'
import { mediaDir } from '@/lib/storage'

/** Phục vụ ảnh lưu cục bộ (khi chưa cấu hình Cloudinary). Tên file có hậu tố ngẫu nhiên → cache lâu được. */
export async function GET(_req: Request, ctx: RouteContext<'/media/[file]'>) {
  const { file } = await ctx.params
  if (!/^[a-z0-9-]+\.(webp|jpg|jpeg|png|gif|avif)$/i.test(file)) return new Response('Not found', { status: 404 })
  try {
    const data = await fs.readFile(path.join(/* turbopackIgnore: true */ mediaDir(), file))
    const ext = path.extname(file).slice(1).toLowerCase()
    return new Response(new Uint8Array(data), {
      headers: {
        'content-type': ext === 'jpg' ? 'image/jpeg' : `image/${ext}`,
        'cache-control': 'public, max-age=31536000, immutable',
      },
    })
  } catch {
    return new Response('Not found', { status: 404 })
  }
}
