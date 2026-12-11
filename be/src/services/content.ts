import { collections } from '@/lib/db'
import { AppError } from '@/lib/errors'
import { assertCan, type Actor } from '@/lib/auth/permissions'
import { revalidateFe } from '@/lib/revalidate'
import type { ContentSlug } from '@/lib/types'
import { aboutSchema, heroSchema, policySchema, type AboutData, type HeroData, type PolicyData } from '@/schemas/content'
import { parse } from '@/schemas/parse'
import { assertMediaExist } from './media'

/** Banner trang chủ, trang Giới thiệu, trang Chính sách – mỗi trang 1 document trong collection "content" */

type ContentMap = { 'home-hero': HeroData; 'about-page': AboutData; 'policy-page': PolicyData }
const SCHEMAS = { 'home-hero': heroSchema, 'about-page': aboutSchema, 'policy-page': policySchema }

export type ContentReadOpts = { draft?: boolean }

/** opts.draft: trả bản nháp nếu có (trang xem trước), không thì bản đã lưu */
export async function getContent<S extends ContentSlug>(slug: S, opts?: ContentReadOpts): Promise<ContentMap[S] | null> {
  const { content } = await collections()
  const doc = await content.findOne({ _id: slug })
  const data = opts?.draft && doc?.draft ? doc.draft : doc?.data
  return (data as ContentMap[S] | undefined) ?? null
}

export async function getContentMeta(slug: ContentSlug) {
  const { content } = await collections()
  const doc = await content.findOne({ _id: slug }, { projection: { updatedAt: 1, updatedBy: 1 } })
  return doc ? { updatedAt: doc.updatedAt, updatedBy: doc.updatedBy } : null
}

const mediaIdsOf = (slug: ContentSlug, data: unknown): string[] => {
  if (slug === 'home-hero') return (data as HeroData).slides.flatMap((s) => (s.image ? [s.image] : []))
  if (slug === 'about-page') {
    const a = data as AboutData
    return [a.hero.image, a.usp.imageLarge, a.usp.imageSmall, ...a.gallery, ...a.trust.map((t) => t.logo)]
  }
  return []
}

/** Kiểm tra nội dung (schema + ảnh + nhóm của slide) – dùng chung cho lưu thật và lưu nháp */
async function validateContent(slug: ContentSlug, input: unknown) {
  const data = parse(SCHEMAS[slug], input)
  await assertMediaExist(mediaIdsOf(slug, data), 'image')
  if (slug === 'home-hero') {
    const { categories, subcategories } = await collections()
    const cats = new Set((await categories.find({}, { projection: { slug: 1 } }).toArray()).map((c) => c.slug))
    const subs = new Map((await subcategories.find({}, { projection: { slug: 1, category: 1 } }).toArray()).map((s) => [s.slug, s.category]))
    const errors: Record<string, string> = {}
    ;(data as HeroData).slides.forEach((s, i) => {
      if (!cats.has(s.category)) errors[`slides.${i}.category`] = 'Nhóm không tồn tại'
      if (s.sub && subs.get(s.sub) !== s.category) errors[`slides.${i}.sub`] = 'Nhóm con không thuộc nhóm này'
    })
    if (Object.keys(errors).length) throw new AppError('Vui lòng kiểm tra lại các ô được đánh dấu.', 400, errors)
  }
  return data
}

/** Lưu nội dung trang (chỉ Quản trị viên) và xóa bản nháp. updatedBy = null khi chạy seed. */
export async function saveContent(actor: Actor | null, slug: ContentSlug, input: unknown) {
  if (actor) assertCan(actor, `content.${slug}`)
  const data = await validateContent(slug, input)
  const { content } = await collections()
  await content.updateOne(
    { _id: slug },
    { $set: { data, updatedAt: new Date(), ...(actor ? { updatedBy: actor.name } : {}) }, $unset: { draft: '', draftAt: '' } },
    { upsert: true },
  )
  await revalidateFe(slug)
}

/**
 * Lưu bản nháp cho trang xem trước trong trình sửa trên giao diện. Không đụng bản đang hiện trên web,
 * không gọi revalidate. Chỉ sửa được trang đã có nội dung (tạo nội dung lần đầu bằng form hoặc seed).
 */
export async function saveContentDraft(actor: Actor, slug: ContentSlug, input: unknown) {
  assertCan(actor, `content.${slug}`)
  const draft = await validateContent(slug, input)
  const { content } = await collections()
  const r = await content.updateOne({ _id: slug }, { $set: { draft, draftAt: new Date() } })
  if (!r.matchedCount) throw new AppError('Trang này chưa có nội dung. Hãy lưu bằng form trước.', 400)
}
