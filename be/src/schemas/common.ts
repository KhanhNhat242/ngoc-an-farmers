import { z } from 'zod'

/** Chuỗi đã cắt khoảng trắng; rỗng → undefined (ô không bắt buộc) */
export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Tối đa ${max} ký tự`)
    .optional()
    .transform((v) => (v ? v : undefined))

export const requiredText = (max: number, msg = 'Vui lòng nhập') =>
  z.string({ error: msg }).trim().min(1, msg).max(max, `Tối đa ${max} ký tự`)

export const objectIdString = z.string().regex(/^[a-f0-9]{24}$/i, 'Mã không hợp lệ')

export const slugString = z
  .string()
  .trim()
  .min(1, 'Vui lòng nhập slug')
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Chỉ dùng chữ thường không dấu, số và dấu gạch ngang')

export const email = z.string().trim().toLowerCase().email('Email chưa đúng định dạng').max(120)

export const password = z
  .string()
  .min(10, 'Mật khẩu tối thiểu 10 ký tự')
  .max(128, 'Mật khẩu tối đa 128 ký tự')

/** Gom lỗi zod theo tên ô (đường dẫn nối bằng dấu chấm: "alsoIn.0.sub") */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_'
    out[key] ??= issue.message
  }
  return out
}
