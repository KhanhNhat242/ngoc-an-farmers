import type { Product } from '@/types'
import { cx } from '@/lib/format'
import ProductCard from './ProductCard'

/**
 * Lưới sản phẩm: 2 cột mobile (gap 16) → 3 cột tablet → 4 cột desktop (gap 24–28).
 * "Giá tham khảo" ghi 1 lần cho cả lưới thay vì lặp trên từng thẻ (REQUIREMENTS Q6).
 */
export default function ProductGrid({ products, className }: { products: Product[]; className?: string }) {
  return (
    <div className={className}>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6 xl:gap-7">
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
