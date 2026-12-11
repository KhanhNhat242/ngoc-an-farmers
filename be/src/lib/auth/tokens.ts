import { createHash } from 'crypto'

/** Token chỉ lưu bản băm SHA-256 trong DB: lộ DB cũng không dùng lại được phiên / API key */
export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex')
