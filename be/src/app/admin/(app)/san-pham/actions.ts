'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { requireActor } from '@/lib/auth/current'
import { run } from '@/lib/action'
import { createProduct, deleteProduct, setProductActive, updateProduct } from '@/services/products'

export async function createProductAction(data: unknown) {
  const r = await run(async () => createProduct(await requireActor('product.write'), data))
  if (r.ok) redirect(`/admin/san-pham/${r.data}?moi=1`)
  return r
}
export async function updateProductAction(id: string, data: unknown) {
  return run(async () => {
    await updateProduct(await requireActor('product.write'), id, data)
    revalidatePath('/admin/san-pham')
  }, 'Đã lưu sản phẩm. Website cập nhật ngay.')
}
export async function toggleActiveAction(id: string, active: boolean) {
  return run(async () => {
    await setProductActive(await requireActor('product.write'), id, active)
    revalidatePath('/admin/san-pham')
  }, active ? 'Đã hiện sản phẩm trên web' : 'Đã ẩn sản phẩm khỏi web')
}
/** Xóa từ danh sách: ở lại trang (giữ bộ lọc, số trang), chỉ làm mới danh sách */
export async function deleteProductInListAction(id: string) {
  return run(async () => {
    await deleteProduct(await requireActor('product.delete'), id)
    revalidatePath('/admin/san-pham')
  }, 'Đã xóa sản phẩm')
}
export async function deleteProductAction(id: string) {
  const r = await run(async () => deleteProduct(await requireActor('product.delete'), id))
  if (r.ok) redirect('/admin/san-pham')
  return r
}
