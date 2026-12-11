import type { z } from 'zod'
import { AppError } from '@/lib/errors'
import { fieldErrors } from './common'

/** Parse bằng zod; sai → AppError kèm lỗi từng ô */
export function parse<S extends z.ZodType>(schema: S, input: unknown): z.output<S> {
  const r = schema.safeParse(input)
  if (r.success) return r.data
  throw new AppError('Vui lòng kiểm tra lại các ô được đánh dấu.', 400, fieldErrors(r.error))
}
