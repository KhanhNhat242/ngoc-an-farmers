import type { Catalog } from '@/lib/catalog'
import type { Product } from '@/types'

/**
 * Tìm sản phẩm không phân biệt dấu: "lan ho diep" = "lan hồ điệp", "nho" khớp cả "Nho" lẫn "nhỏ".
 * Mọi từ khóa phải có mặt (AND). Xếp hạng: khớp đúng dấu trong tên > khớp tên > khớp mô tả ngắn / nhóm.
 */
export const foldVi = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()

export const MAX_QUERY = 80

export const cleanQuery = (raw: string | null | undefined) => {
  const q = (raw ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_QUERY)
  return q || null
}

const tokens = (q: string) => foldVi(q).split(' ').filter(Boolean)

/** 0 = không khớp; càng lớn càng liên quan */
export function searchScore(p: Product, q: string, catalog: Pick<Catalog, 'categoryById' | 'subcategoryById'>) {
  const words = tokens(q)
  if (!words.length) return 1
  const name = foldVi(p.name)
  const groups = [
    p.category && catalog.categoryById[p.category]?.name,
    p.sub && catalog.subcategoryById[p.sub]?.name,
    ...(p.alsoIn ?? []).map((m) => (m.sub ? catalog.subcategoryById[m.sub]?.name : catalog.categoryById[m.category]?.name)),
  ]
  const hay = foldVi([p.name, p.short, ...groups].filter(Boolean).join(' '))
  if (!words.every((w) => hay.includes(w))) return 0
  let score = 1
  if (words.every((w) => name.includes(w))) score += 2
  // Gõ có dấu và tên chứa đúng cụm đó (vd. "nho" → "Nho xanh" xếp trên "Bình hoa nhỏ")
  if (p.name.toLowerCase().includes(q.toLowerCase().trim())) score += 2
  return score
}
