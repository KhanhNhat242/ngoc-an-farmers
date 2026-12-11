'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useCart } from '@/lib/cart'
import AddToCartButton from './AddToCartButton'
import QtyStepper from '@/components/cart/QtyStepper'

export default function BuyBox({ slug, name }: { slug: string; name: string }) {
  const [qty, setQty] = useState(1)
  const { add } = useCart()
  const router = useRouter()

  return (
    <div className="mt-7 flex flex-wrap items-center gap-3">
      <QtyStepper value={qty} onChange={setQty} label={`Số lượng ${name}`} size="lg" />
      <AddToCartButton slug={slug} name={name} qty={qty} className="flex-1 sm:flex-none sm:px-8!" />
      <button
        type="button"
        className="btn btn-outline w-full sm:w-auto"
        onClick={() => {
          add(slug, qty)
          router.push('/dat-hang')
        }}
      >
        Mua ngay
      </button>
    </div>
  )
}
