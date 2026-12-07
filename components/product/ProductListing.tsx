'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { categories, isCategoryId } from '@/data/categories'
import { occasions, isOccasionId } from '@/data/occasions'
import { products, sortProducts } from '@/data/products'
import type { CategoryId, OccasionId } from '@/types'
import ProductGrid from './ProductGrid'
import FilterBar from './FilterBar'

export default function ProductListing() {
  const sp = useSearchParams()
  const nhomRaw = sp.get('nhom')
  const dipRaw = sp.get('dip')
  const nhom: CategoryId | null = isCategoryId(nhomRaw) ? nhomRaw : null
  const dip: OccasionId | null = isOccasionId(dipRaw) ? dipRaw : null

  const list = sortProducts(
    products.filter((p) => (!nhom || p.category === nhom) && (!dip || p.occasions.includes(dip))),
  )

  return (
    <>
      <FilterBar nhom={nhom} dip={dip} count={list.length} />
      {list.length > 0 ? (
        <ProductGrid products={list} key={`${nhom}-${dip}`} />
      ) : (
        <div className="card mx-auto max-w-[36rem] px-6 py-12 text-center">
          <p className="font-display text-[1.3rem] font-semibold text-earth-deep">
            Chưa có sản phẩm phù hợp
          </p>
          <p className="mx-auto mt-2 max-w-[26rem] text-muted">
            Nhóm “{categories.find((c) => c.id === nhom)?.name}” chưa có mẫu cho dịp “
            {occasions.find((o) => o.id === dip)?.label}”. Nhắn Zalo để Ngọc An chuẩn bị riêng&nbsp;cho&nbsp;bạn.
          </p>
          <Link href="/san-pham" className="btn btn-outline mt-6">
            Xem tất cả sản phẩm
          </Link>
        </div>
      )}
    </>
  )
}
