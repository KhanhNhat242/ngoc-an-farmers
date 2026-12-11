import { beforeEach, describe, expect, it } from 'vitest'
import { createPreviewToken, verifyPreviewToken } from '@/lib/previewToken'
import { getContent, saveContent, saveContentDraft } from '@/services/content'
import { publicContent } from '@/services/public'
import { ADMIN, STAFF, seedBasics } from './helpers'

/** Trình sửa trên giao diện: bản nháp + vé xem trước (REQUIREMENTS F14d) */
const policy = (title: string) => ({
  title,
  lead: 'Đoạn dẫn',
  sections: [{ title: 'Giao hàng', anchor: 'giao-hang', blocks: [{ blockType: 'list', items: [{ label: 'Phí', text: 'Theo bảng' }] }] }],
})

describe('Bản nháp nội dung trang', () => {
  beforeEach(async () => {
    await seedBasics()
  })

  it('chưa có nội dung thì không lưu nháp được', async () => {
    await expect(saveContentDraft(ADMIN, 'policy-page', policy('Nháp'))).rejects.toThrow(/chưa có nội dung/)
  })

  it('nháp không đổi web thật; lưu thật thì xóa nháp', async () => {
    await saveContent(ADMIN, 'policy-page', policy('Chính sách'))
    await saveContentDraft(ADMIN, 'policy-page', policy('Bản nháp mới'))
    expect(((await publicContent('policy-page')) as { title: string }).title).toBe('Chính sách')
    expect(((await publicContent('policy-page', { draft: true })) as { title: string }).title).toBe('Bản nháp mới')

    await saveContent(ADMIN, 'policy-page', policy('Đã lưu'))
    expect((await getContent('policy-page', { draft: true }))?.title).toBe('Đã lưu')
  })

  it('nhân viên không lưu nháp được; nháp sai dữ liệu bị từ chối', async () => {
    await saveContent(ADMIN, 'policy-page', policy('Chính sách'))
    await expect(saveContentDraft(STAFF, 'policy-page', policy('x'))).rejects.toThrow(/quyền/)
    await expect(saveContentDraft(ADMIN, 'policy-page', { ...policy('x'), title: '' })).rejects.toThrow()
  })
})

describe('Vé xem trước', () => {
  it('đúng trang, còn hạn thì hợp lệ', () => {
    const t = createPreviewToken('about-page')
    expect(verifyPreviewToken('about-page', t)).toBe(true)
    expect(verifyPreviewToken('policy-page', t)).toBe(false)
    expect(verifyPreviewToken('about-page', `${t}x`)).toBe(false)
    expect(verifyPreviewToken('about-page', null)).toBe(false)
  })

  it('hết hạn sau 4 giờ', () => {
    const t = createPreviewToken('about-page', 0)
    expect(verifyPreviewToken('about-page', t, 4 * 60 * 60 * 1000 + 1)).toBe(false)
  })
})

describe('Trang Chính sách: mỗi mục 1 trang (F10)', () => {
  beforeEach(async () => {
    await seedBasics()
  })

  it('không lưu được khi 2 mục trùng mã mục (đường dẫn trang)', async () => {
    const p = policy('Chính sách')
    const dup = { ...p, sections: [...p.sections, { ...p.sections[0], title: 'Giao hàng 2' }] }
    await expect(saveContent(ADMIN, 'policy-page', dup)).rejects.toMatchObject({ fieldErrors: { 'sections.1.anchor': 'Mã mục bị trùng với mục khác' } })
  })
})
