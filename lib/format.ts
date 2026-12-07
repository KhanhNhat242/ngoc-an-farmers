const vnd = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

/** 350000 -> "350.000 ₫" */
export const formatPrice = (value: number) => vnd.format(value)

/**
 * Chống "rớt 1 chữ" ở dòng cuối: nối 2 từ cuối bằng khoảng trắng không ngắt (NBSP).
 * Áp dụng cho MỌI tiêu đề / đoạn văn hiển thị (AGENTS.md – quy ước chữ).
 */
export const nb = (text: string) => {
  const t = text.trim()
  const i = t.lastIndexOf(' ')
  if (i <= 0) return t
  return `${t.slice(0, i)} ${t.slice(i + 1)}`
}

export const cx = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(' ')
