import type { Metadata } from 'next'
import { NoAccess, PageHeader } from '@/components/ui/Layout'
import { requireUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { ProductForm, EMPTY_PRODUCT } from '../ProductForm'
import { productFormOptions } from '../_data'

export const metadata: Metadata = { title: 'Thêm sản phẩm' }

export default async function NewProductPage() {
  const user = await requireUser()
  if (!can(user, 'product.write')) return <NoAccess />
  const opts = await productFormOptions()
  return (
    <>
      <PageHeader back={{ href: '/admin/san-pham', label: 'Sản phẩm' }} title="Thêm sản phẩm" />
      <ProductForm initial={EMPTY_PRODUCT} {...opts} canDelete={can(user, 'product.delete')} />
    </>
  )
}
