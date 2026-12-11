import { z } from 'zod'
import { objectIdString, optionalText, requiredText } from './common'

/** Nội dung trang (REQUIREMENTS F14d). Lưu theo dạng form chỉnh sửa; ảnh lưu id thư viện ảnh. */

const optionalImage = z
  .string()
  .optional()
  .transform((v) => v || undefined)
  .pipe(objectIdString.optional())
const image = (msg = 'Vui lòng chọn ảnh') => z.string({ error: msg }).min(1, msg).pipe(objectIdString)

export const heroSchema = z.object({
  slides: z
    .array(
      z.object({
        category: z.string().min(1, 'Chọn nhóm hàng'),
        sub: optionalText(80),
        tab: requiredText(40, 'Nhập nhãn nút chuyển slide'),
        titleLine1: requiredText(80, 'Nhập tiêu đề dòng 1'),
        titleLine2: optionalText(80),
        subtitle: requiredText(120, 'Nhập dòng phụ'),
        description: requiredText(400, 'Nhập đoạn mô tả'),
        cta: requiredText(40, 'Nhập chữ nút'),
        image: optionalImage,
        focus: optionalText(30).refine((v) => !v || /^\d{1,3}% \d{1,3}%$/.test(v), 'Dạng "50% 60%"'),
        creditText: optionalText(120),
        creditHref: optionalText(300).refine((v) => !v || /^https?:\/\//.test(v), 'Link phải bắt đầu bằng http(s)://'),
      }),
    )
    .min(1, 'Cần ít nhất 1 slide')
    .max(6, 'Tối đa 6 slide (mỗi nhóm hàng 1 slide)'),
})
export type HeroData = z.output<typeof heroSchema>

export const aboutSchema = z.object({
  hero: z.object({
    titleLine1: requiredText(80, 'Nhập tiêu đề dòng 1'),
    titleLine2: requiredText(80, 'Nhập tiêu đề dòng 2'),
    businessLines: z.array(requiredText(60, 'Nhập lĩnh vực')).max(6, 'Tối đa 6 lĩnh vực'),
    highlight: optionalText(120),
    image: image('Chọn ảnh đầu trang'),
  }),
  usp: z.object({
    title: requiredText(80, 'Nhập tiêu đề'),
    lead: optionalText(400),
    imageLarge: image('Chọn ảnh tròn lớn'),
    imageSmall: image('Chọn ảnh tròn nhỏ'),
    items: z
      .array(z.object({ title: requiredText(80, 'Nhập tiêu đề'), text: requiredText(400, 'Nhập nội dung') }))
      .min(1, 'Cần ít nhất 1 giá trị')
      .max(5, 'Tối đa 5 giá trị'),
  }),
  gallery: z.array(image()).length(9, 'Cần đúng 9 ảnh theo bố cục lưới'),
  trust: z
    .array(z.object({ name: requiredText(80, 'Nhập tên nhãn'), note: requiredText(160, 'Nhập chú thích'), logo: image('Chọn logo') }))
    .max(30),
  /** Chữ các khối phía dưới; ô trống → web dùng chữ mặc định (fe/data/aboutTexts.ts) */
  texts: z
    .object({
      processEyebrow: optionalText(60),
      processTitle: optionalText(120),
      storeTitle: optionalText(120),
      storeLead: optionalText(400),
      storeCta: optionalText(40),
      storeHighlights: z.array(requiredText(60, 'Nhập điểm nhấn')).max(6, 'Tối đa 6 điểm nhấn').optional(),
      trustTitle: optionalText(120),
      ctaText: optionalText(300),
    })
    .optional(),
})
export type AboutData = z.output<typeof aboutSchema>

const anchor = optionalText(60).refine((v) => !v || /^[a-z0-9-]+$/.test(v), 'Chỉ chữ thường không dấu, số, gạch ngang')
const policyLine = z.object({ label: optionalText(160), text: optionalText(1500), anchor })
const policyItem = policyLine.extend({ sub: z.array(policyLine).max(20).optional() })

export const policySchema = z.object({
  title: requiredText(120, 'Nhập tiêu đề trang'),
  lead: requiredText(600, 'Nhập đoạn dẫn'),
  sections: z
    .array(
      z.object({
        title: requiredText(160, 'Nhập tiêu đề mục'),
        anchor: z
          .string()
          .trim()
          .min(1, 'Nhập neo (#)')
          .regex(/^[a-z0-9-]+$/, 'Chỉ chữ thường không dấu, số, gạch ngang'),
        intro: optionalText(1000),
        blocks: z
          .array(
            z.discriminatedUnion('blockType', [
              z.object({ blockType: z.literal('list'), items: z.array(policyItem).max(40) }),
              z.object({
                blockType: z.literal('table'),
                caption: requiredText(160, 'Nhập chú thích bảng'),
                head1: requiredText(80, 'Nhập tên cột 1'),
                head2: requiredText(80, 'Nhập tên cột 2'),
                rows: z.array(z.object({ c1: requiredText(200, 'Nhập cột 1'), c2: requiredText(1500, 'Nhập cột 2') })).max(40),
              }),
            ]),
          )
          .max(10),
      }),
    )
    .max(30)
    // Mã mục là đường dẫn trang riêng của mục trên web (/chinh-sach-ban-hang/<mã mục>) → không được trùng
    .superRefine((sections, ctx) => {
      const seen = new Set<string>()
      sections.forEach((s, i) => {
        if (seen.has(s.anchor)) ctx.addIssue({ code: 'custom', path: [i, 'anchor'], message: 'Mã mục bị trùng với mục khác' })
        seen.add(s.anchor)
      })
    }),
})
export type PolicyData = z.output<typeof policySchema>
