/**
 * Lỗi nghiệp vụ có câu tiếng Việt cho người dùng. Service ném AppError;
 * Server Action / API bắt lại và trả `message` (+ lỗi từng ô nếu có).
 */
export class AppError extends Error {
  constructor(
    message: string,
    public status = 400,
    public fieldErrors?: Record<string, string>,
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export const notFound = (what = 'Dữ liệu') => new AppError(`${what} không tồn tại hoặc đã bị xóa.`, 404)
export const forbidden = () => new AppError('Bạn không có quyền thực hiện thao tác này.', 403)

/** Lỗi trùng khóa unique của MongoDB */
export const isDuplicateKey = (err: unknown) => (err as { code?: number })?.code === 11000
