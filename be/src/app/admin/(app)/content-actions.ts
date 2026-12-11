'use server'

import { revalidatePath } from 'next/cache'
import { requireActor } from '@/lib/auth/current'
import { run } from '@/lib/action'
import type { ContentSlug } from '@/lib/types'
import { saveContent, saveContentDraft } from '@/services/content'

const PATHS: Record<ContentSlug, string> = { 'home-hero': '/admin/banner', 'about-page': '/admin/gioi-thieu', 'policy-page': '/admin/chinh-sach' }

export async function saveContentAction(slug: ContentSlug, data: unknown) {
  return run(async () => {
    await saveContent(await requireActor(`content.${slug}`), slug, data)
    revalidatePath(PATHS[slug])
  }, 'Đã lưu. Website cập nhật ngay.')
}

/** Lưu bản nháp cho khung xem trước (không đổi web thật) */
export async function saveContentDraftAction(slug: ContentSlug, data: unknown) {
  return run(async () => {
    await saveContentDraft(await requireActor(`content.${slug}`), slug, data)
  })
}
