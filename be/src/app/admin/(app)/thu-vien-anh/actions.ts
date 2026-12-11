'use server'

import { requireActor } from '@/lib/auth/current'
import { run } from '@/lib/action'
import { deleteMedia, getMediaMap, listMedia, mediaUsage, updateMediaAlt } from '@/services/media'

export async function listMediaAction(q: string, page: number) {
  await requireActor()
  return listMedia({ q, page, perPage: 36 })
}
export async function mediaByIdsAction(ids: string[]) {
  await requireActor()
  return Object.fromEntries(await getMediaMap(ids))
}
export async function mediaUsageAction(id: string) {
  await requireActor()
  return mediaUsage(id)
}
export async function updateAltAction(id: string, alt: string) {
  return run(async () => updateMediaAlt(await requireActor('media.library'), id, alt), 'Đã lưu mô tả ảnh')
}
export async function deleteMediaAction(id: string) {
  return run(async () => deleteMedia(await requireActor('media.delete'), id), 'Đã xóa ảnh')
}
