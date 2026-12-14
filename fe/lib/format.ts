const vnd = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

/** 350000 -> "350.000 ₫" */
export const formatPrice = (value: number) => vnd.format(value)

/** Giá hiển thị; null (chưa có giá, vd. trái cây demo) → "Liên hệ báo giá" */
export const priceText = (value: number | null) => (value === null ? 'Liên hệ báo giá' : vnd.format(value))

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

/** SĐT di động Việt Nam: 0 hoặc +84, đầu số 3/5/7/8/9, đủ 10 số (bỏ khoảng trắng trước khi kiểm) */
export const VN_PHONE_RE = /^(0|\+84)(3|5|7|8|9)\d{8}$/

/** Địa chỉ giao tối thiểu – khớp be/src/lib/shared.ts (QA 13/12: địa chỉ "a" vẫn đặt được) */
export const ADDRESS_MIN = 10
export const ADDRESS_SHORT_MSG = 'Địa chỉ quá ngắn – ghi rõ số nhà, đường, phường/xã'
