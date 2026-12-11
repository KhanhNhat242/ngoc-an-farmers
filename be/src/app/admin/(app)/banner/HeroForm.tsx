'use client'

import { Card, Notice } from '@/components/ui/Layout'
import { SelectField, TextAreaField, TextField } from '@/components/ui/Field'
import { ImagePicker } from '@/components/admin/ImagePicker'
import { Repeater } from '@/components/admin/Repeater'
import { ContentShell, useContentForm, type ContentHeader } from '@/components/admin/ContentForm'
import type { PreviewInfo } from '@/components/admin/VisualEditor'
import { saveContentAction } from '../content-actions'

export type Slide = {
  category: string
  sub: string
  tab: string
  titleLine1: string
  titleLine2: string
  subtitle: string
  description: string
  cta: string
  image: string
  focus: string
  creditText: string
  creditHref: string
}
type Opt = { value: string; label: string }

const blank = (): Slide => ({ category: '', sub: '', tab: '', titleLine1: '', titleLine2: '', subtitle: '', description: '', cta: 'Xem sản phẩm', image: '', focus: '', creditText: '', creditHref: '' })

export function HeroForm({ initial, categories, subcategories, preview, previewOff, header }: { header: ContentHeader; initial: Slide[]; categories: Opt[]; subcategories: (Opt & { category: string })[]; preview: PreviewInfo | null; previewOff?: string }) {
  const form = useContentForm({ slides: initial.length ? initial : [blank()] }, (d) => saveContentAction('home-hero', d))
  const { v, setV, errors } = form
  const e = (i: number, k: string) => errors[`slides.${i}.${k}`]
  return (
    <ContentShell header={header} slug="home-hero" form={form} preview={preview} previewOff={previewOff}>
      <div className="flex flex-col gap-6">
      <Notice>
        Mỗi slide ứng với 1 nhóm hàng, giữ đúng thứ tự 6 nhóm. Slide của nhóm chưa có sản phẩm đang hiện sẽ tự ẩn trên web. Không dùng hàng nhập khẩu làm điểm nhấn, không ghi chứng nhận OCOP ở banner.
      </Notice>
      <Card title="Các slide" description="Ảnh để trống thì web dùng ảnh của nhóm hàng.">
        <Repeater
          items={v.slides}
          onChange={(slides) => setV({ slides })}
          make={blank}
          max={6}
          min={1}
          error={errors.slides}
          addLabel="Thêm slide"
          itemLabel={(s, i) => `Slide ${i + 1}${s.tab ? ` · ${s.tab}` : ''}`}
          render={(s, i, up) => {
            const subs = subcategories.filter((x) => x.category === s.category)
            return (
              <div className="grid gap-4 md:grid-cols-2">
                <SelectField label="Nhóm hàng" required value={s.category} placeholder="Chọn nhóm" options={categories} onValue={(x) => up({ category: x, sub: '' })} error={e(i, 'category')} />
                <SelectField label="Nhóm con (lọc khi bấm nút)" value={s.sub} placeholder={subs.length ? 'Không chọn' : 'Nhóm này không chia'} options={subs} disabled={!subs.length} onValue={(x) => up({ sub: x })} error={e(i, 'sub')} />
                <TextField label="Nhãn nút chuyển slide" required value={s.tab} onValue={(x) => up({ tab: x })} maxLength={40} error={e(i, 'tab')} />
                <TextField label="Chữ nút" required value={s.cta} onValue={(x) => up({ cta: x })} maxLength={40} error={e(i, 'cta')} />
                <TextField label="Tiêu đề dòng 1" required value={s.titleLine1} onValue={(x) => up({ titleLine1: x })} maxLength={80} error={e(i, 'titleLine1')} />
                <TextField label="Tiêu đề dòng 2 (chữ nghiêng cam)" value={s.titleLine2} onValue={(x) => up({ titleLine2: x })} maxLength={80} error={e(i, 'titleLine2')} />
                <TextField className="md:col-span-2" label="Dòng phụ" required value={s.subtitle} onValue={(x) => up({ subtitle: x })} maxLength={120} error={e(i, 'subtitle')} />
                <TextAreaField className="md:col-span-2" label="Đoạn mô tả" required rows={3} maxLength={400} value={s.description} onValue={(x) => up({ description: x })} error={e(i, 'description')} />
                <div className="md:col-span-2">
                  <ImagePicker label="Ảnh nền" value={s.image ? [s.image] : []} onChange={(ids) => up({ image: ids[0] ?? '' })} focus={s.focus || undefined} error={e(i, 'image')} />
                </div>
                <TextField label="Điểm lấy nét" placeholder="50% 50%" value={s.focus} onValue={(x) => up({ focus: x })} error={e(i, 'focus')} />
                <span className="hidden md:block" />
                <TextField label="Ghi nguồn ảnh" value={s.creditText} onValue={(x) => up({ creditText: x })} maxLength={120} hint="Bắt buộc nếu ảnh cần ghi tác giả theo license." error={e(i, 'creditText')} />
                <TextField label="Link nguồn ảnh" type="url" value={s.creditHref} onValue={(x) => up({ creditHref: x })} placeholder="https://…" error={e(i, 'creditHref')} />
              </div>
            )
          }}
        />
      </Card>
      </div>
    </ContentShell>
  )
}
