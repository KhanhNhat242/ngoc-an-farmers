'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { requireActor } from '@/lib/auth/current'
import { run } from '@/lib/action'
import { createManualOrder, deleteOrder, setInternalNote, setOrderStatus, updateDelivery } from '@/services/orders'
import { listProducts } from '@/services/products'
import { getMediaMap } from '@/services/media'

export async function setStatusAction(id: string, status: string) {
  return run(async () => {
    await setOrderStatus(await requireActor('order.write'), id, status)
    revalidatePath('/admin', 'layout')
  }, 'Đã đổi trạng thái đơn')
}

export async function saveNoteAction(id: string, note: string) {
  return run(async () => setInternalNote(await requireActor('order.write'), id, note), 'Đã lưu ghi chú nội bộ')
}

export async function saveDeliveryAction(id: string, data: unknown) {
  return run(async () => {
    await updateDelivery(await requireActor('order.write'), id, data)
    revalidatePath(`/admin/don-hang/${id}`)
  }, 'Đã lưu thông tin giao hàng')
}

export async function deleteOrderAction(id: string) {
  const r = await run(async () => deleteOrder(await requireActor('order.delete'), id))
  if (r.ok) redirect('/admin/don-hang')
  return r
}

export async function createOrderAction(data: unknown) {
  const r = await run(async () => createManualOrder(await requireActor('order.write'), data))
  if (r.ok) redirect(`/admin/don-hang/${r.data}`)
  return r
}

/** Duyệt sản phẩm (theo nhóm, nhóm con, từ khóa) để thêm vào đơn tạo tay */
export async function browseProductsAction(f: { category?: string; sub?: string; q?: string; page?: number }) {
  await requireActor('order.write')
  const { items, total, page, pages } = await listProducts({
    q: f.q?.trim() || undefined,
    category: f.category || undefined,
    sub: f.sub || undefined,
    status: 'active',
    page: f.page,
    perPage: 24,
  })
  const media = await getMediaMap(items.map((p) => p.images[0]))
  return {
    total,
    page,
    pages,
    items: items.map((p) => ({ slug: p.slug, name: p.name, unit: p.unit, price: p.price, image: media.get(p.images[0])?.url ?? null })),
  }
}
