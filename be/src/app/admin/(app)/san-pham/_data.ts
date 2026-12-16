import { listCategories, listOccasions, listSubcategories } from '@/services/taxonomy'

/** Danh sách chọn cho form sản phẩm */
export async function productFormOptions() {
  const [cats, subs, occs] = await Promise.all([listCategories(), listSubcategories(), listOccasions()])
  return {
    categories: cats.map((c) => ({ value: c.slug, label: c.name })),
    // Nhóm con nằm dưới nhóm con khác: thụt vào bằng "↳" (listSubcategories đã xếp theo thứ tự)
    subcategories: subs.map((s) => ({ value: s.slug, label: s.parent ? `↳ ${s.name}` : s.name, category: s.category })),
    occasions: occs.map((o) => ({ value: o.slug, label: o.label })),
  }
}
