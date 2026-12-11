'use server'

import { revalidatePath } from 'next/cache'
import { requireActor } from '@/lib/auth/current'
import { run } from '@/lib/action'
import { updateCategory } from '@/services/taxonomy'

export async function updateCategoryAction(slug: string, data: unknown) {
  return run(async () => {
    await updateCategory(await requireActor('category.write'), slug, data)
    revalidatePath('/admin/nhom-hang')
  }, 'Đã lưu nhóm hàng. Website cập nhật ngay.')
}
