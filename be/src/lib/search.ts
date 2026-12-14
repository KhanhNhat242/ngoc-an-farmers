/**
 * Tìm kiếm trong trang quản trị: không phân biệt dấu, hoa thường; tự cắt/gộp khoảng trắng.
 * Không cần lưu thêm trường không dấu: từ khóa được đổi thành regex khớp mọi biến thể có dấu
 * (vd. "ho diep" → khớp "hồ điệp"), kể cả chữ lưu dạng tổ hợp (NFD).
 */
const GROUPS = ['aàáảãạăằắẳẵặâầấẩẫậ', 'eèéẻẽẹêềếểễệ', 'iìíỉĩị', 'oòóỏõọôồốổỗộơờớởỡợ', 'uùúủũụưừứửữự', 'yỳýỷỹỵ', 'dđ']
const CLASS: Record<string, string> = {}
for (const g of GROUPS) for (const ch of g) CLASS[ch] = `[${g}${g.toUpperCase()}]`

/** Bỏ dấu tiếng Việt, chữ thường, gộp khoảng trắng */
export const foldVi = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')

/**
 * Dấu tổ hợp (NFD) sau mỗi chữ. Phải là ký tự thật, không viết "\\u0300" trong chuỗi regex:
 * MongoDB dùng PCRE2, không hiểu \\u (lỗi "Regular expression is invalid").
 */
const MARKS = '[\u0300-\u036f]*'

const esc = (c: string) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Từ khóa → điều kiện $regex cho MongoDB (null khi từ khóa rỗng) */
export function viRegex(q: string | undefined | null): { $regex: string; $options: string } | null {
  const k = foldVi(q ?? '')
  if (!k) return null
  const src = [...k].map((c) => (c === ' ' ? '\\s+' : `${CLASS[c] ?? esc(c)}${MARKS}`)).join('')
  return { $regex: src, $options: 'i' }
}

/**
 * Từ khóa dạng số điện thoại (0xxx, +84xxx, 84xxx, có dấu cách/chấm/gạch) → phần số sau mã vùng để khớp mọi cách lưu.
 * Không phải SĐT → null.
 */
export function phoneCore(q: string | undefined | null): string | null {
  const d = (q ?? '').trim().replace(/[\s.()-]/g, '')
  if (!/^\+?\d{3,}$/.test(d)) return null
  const n = d.replace(/^\+/, '')
  if (n.startsWith('84') && n.length >= 11) return n.slice(2)
  if (n.startsWith('0')) return n.slice(1)
  return n
}
