import type { Product } from '@/types'
import { cx } from '@/lib/format'
import ProductCard from './ProductCard'

/**
 * Lưới sản phẩm: 2 cột mobile (gap 16) → 3 cột tablet → 4 cột desktop (gap 24–28).
 * layout="sidebar" (trang /san-pham có cột lọc bên trái): 2 → 3 cột, 4 cột từ 1536px.
 * "Giá tham khảo" ghi 1 lần cho cả lưới thay vì lặp trên từng thẻ (REQUIREMENTS Q6).
 */
export default function ProductGrid({
  products,
  className,
  layout = 'full',
}: {
  products: Product[]
  className?: string
  layout?: 'full' | 'sidebar'
}) {
  return (
    <div className={className}>
      <div
        className={cx(
          'grid grid-cols-2 gap-4 md:grid-cols-3',
          layout === 'full' ? 'lg:grid-cols-4 lg:gap-6 xl:gap-7' : 'lg:gap-5 xl:gap-6 2xl:grid-cols-4',
        )}
      >
        {products.map((p, i) => (
          <ProductCard key={p.id} product={p} index={i} />
        ))}
      </div>
      <p className={cx('mt-4 text-[0.875rem] text-muted', products.length === 0 && 'hidden')}>
        Giá trên web là giá tham khảo, có thể thay đổi theo mùa.
      </p>
    </div>
  )
}
