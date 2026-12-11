import { unstable_rethrow } from 'next/navigation'
import { AppError } from './errors'

/** Kết quả Server Action trả về form client */
export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string> }

/**
 * Chạy thao tác trong Server Action: lỗi nghiệp vụ (AppError) → trả câu tiếng Việt + lỗi từng ô;
 * lỗi khác → ghi log, trả câu chung. redirect()/notFound() của Next vẫn được ném tiếp.
 */
export async function run<T>(fn: () => Promise<T>, message?: string): Promise<ActionResult<T>> {
  try {
    const data = await fn()
    return { ok: true, data, message }
  } catch (err) {
    unstable_rethrow(err)
    if (err instanceof AppError) return { ok: false, message: err.message, fieldErrors: err.fieldErrors }
    console.error('[action]', err)
    return { ok: false, message: 'Có lỗi hệ thống, vui lòng thử lại. Nếu vẫn lỗi, báo cho đội kỹ thuật.' }
  }
}
