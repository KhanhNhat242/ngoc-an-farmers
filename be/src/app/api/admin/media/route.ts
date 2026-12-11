import { getCurrentUser } from '@/lib/auth/current'
import { AppError } from '@/lib/errors'
import { MAX_UPLOAD_BYTES } from '@/lib/storage'
import { uploadMedia } from '@/services/media'

/**
 * Tải ảnh lên thư viện (multipart: file, alt). Dùng Route Handler thay Server Action
 * vì Server Action giới hạn body 1 MB. Kiểm tra đăng nhập + quyền trong service.
 */
export async function POST(req: Request) {
  const user = await getCurrentUser()
  if (!user) return Response.json({ error: 'Phiên đăng nhập đã hết, vui lòng đăng nhập lại.' }, { status: 401 })
  // Chặn gửi từ trang khác (CSRF): chỉ nhận yêu cầu cùng nguồn
  const origin = req.headers.get('origin')
  if (origin && new URL(origin).host !== req.headers.get('host')) return Response.json({ error: 'Nguồn không hợp lệ' }, { status: 403 })
  try {
    const form = await req.formData()
    const file = form.get('file')
    if (!(file instanceof File)) throw new AppError('Chưa chọn ảnh.', 400)
    if (file.size > MAX_UPLOAD_BYTES) throw new AppError('Ảnh quá lớn (tối đa 10 MB).', 413)
    const media = await uploadMedia(user, { data: Buffer.from(await file.arrayBuffer()), name: file.name }, form.get('alt'))
    return Response.json(media, { status: 201 })
  } catch (err) {
    if (err instanceof AppError) {
      const msg = err.fieldErrors ? Object.values(err.fieldErrors)[0] : err.message
      return Response.json({ error: msg }, { status: err.status })
    }
    console.error('[media] tải ảnh lỗi', err)
    return Response.json({ error: 'Không tải được ảnh, vui lòng thử lại.' }, { status: 500 })
  }
}
