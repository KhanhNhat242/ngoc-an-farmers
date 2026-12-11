'use server'

import { revalidatePath } from 'next/cache'
import { requireActor } from '@/lib/auth/current'
import { run } from '@/lib/action'
import { createOccasion, createSubcategory, deleteOccasion, deleteSubcategory, updateOccasion, updateSubcategory } from '@/services/taxonomy'

const done = () => {
  revalidatePath('/admin/nhom-con')
  revalidatePath('/admin/dip-tang')
}

export async function createSubAction(data: unknown) {
  return run(async () => {
    await createSubcategory(await requireActor('subcategory.write'), data)
    done()
  }, 'Đã thêm nhóm con')
}
export async function updateSubAction(slug: string, data: unknown) {
  return run(async () => {
    await updateSubcategory(await requireActor('subcategory.write'), slug, data)
    done()
  }, 'Đã lưu nhóm con')
}
export async function deleteSubAction(slug: string) {
  return run(async () => {
    await deleteSubcategory(await requireActor('subcategory.write'), slug)
    done()
  }, 'Đã xóa nhóm con')
}
export async function createOccasionAction(data: unknown) {
  return run(async () => {
    await createOccasion(await requireActor('occasion.write'), data)
    done()
  }, 'Đã thêm dịp tặng')
}
export async function updateOccasionAction(slug: string, data: unknown) {
  return run(async () => {
    await updateOccasion(await requireActor('occasion.write'), slug, data)
    done()
  }, 'Đã lưu dịp tặng')
}
export async function deleteOccasionAction(slug: string) {
  return run(async () => {
    await deleteOccasion(await requireActor('occasion.write'), slug)
    done()
  }, 'Đã xóa dịp tặng')
}
