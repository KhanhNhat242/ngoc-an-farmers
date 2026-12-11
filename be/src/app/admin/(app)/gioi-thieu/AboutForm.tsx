'use client'

import { Button, IconButton } from '@/components/ui/Button'
import { Card } from '@/components/ui/Layout'
import { TextAreaField, TextField } from '@/components/ui/Field'
import { ImagePicker } from '@/components/admin/ImagePicker'
import { Repeater } from '@/components/admin/Repeater'
import { ContentShell, useContentForm, type ContentHeader } from '@/components/admin/ContentForm'
import type { PreviewInfo } from '@/components/admin/VisualEditor'
import { saveContentAction } from '../content-actions'
import { ABOUT_TEXTS, type AboutTexts } from '@/lib/aboutTexts'

export type AboutValue = {
  hero: { titleLine1: string; titleLine2: string; businessLines: string[]; highlight: string; image: string }
  usp: { title: string; lead: string; imageLarge: string; imageSmall: string; items: { title: string; text: string }[] }
  gallery: string[]
  trust: { name: string; note: string; logo: string }[]
  texts: AboutTexts
}

export const EMPTY_ABOUT: AboutValue = {
  hero: { titleLine1: '', titleLine2: '', businessLines: [], highlight: '', image: '' },
  usp: { title: '', lead: '', imageLarge: '', imageSmall: '', items: [] },
  gallery: [],
  trust: [],
  texts: ABOUT_TEXTS,
}

const one = (id: string) => (id ? [id] : [])

export function AboutForm({ initial, preview, previewOff, header }: { header: ContentHeader; initial: AboutValue; preview: PreviewInfo | null; previewOff?: string }) {
  const form = useContentForm(initial, (d) => saveContentAction('about-page', d))
  const { v, setV, errors } = form
  const hero = (p: Partial<AboutValue['hero']>) => setV((s) => ({ ...s, hero: { ...s.hero, ...p } }))
  const usp = (p: Partial<AboutValue['usp']>) => setV((s) => ({ ...s, usp: { ...s.usp, ...p } }))
  const tx = (p: Partial<AboutTexts>) => setV((s) => ({ ...s, texts: { ...s.texts, ...p } }))
  const te = (k: string) => errors[`texts.${k}`]

  return (
    <ContentShell header={header} slug="about-page" form={form} preview={preview} previewOff={previewOff}>
      <div className="flex flex-col gap-6">
      <Card title="Đầu trang">
        <div className="grid gap-4 md:grid-cols-2">
          <TextField label="Tiêu đề dòng 1" required value={v.hero.titleLine1} onValue={(x) => hero({ titleLine1: x })} maxLength={80} error={errors['hero.titleLine1']} />
          <TextField label="Tiêu đề dòng 2" required value={v.hero.titleLine2} onValue={(x) => hero({ titleLine2: x })} maxLength={80} error={errors['hero.titleLine2']} />
          <TextField className="md:col-span-2" label="Câu nhấn" value={v.hero.highlight} onValue={(x) => hero({ highlight: x })} maxLength={120} error={errors['hero.highlight']} />
          <div className="md:col-span-2">
            <p className="mb-2 text-sm font-semibold text-earth-deep">Lĩnh vực kinh doanh</p>
            <div className="flex flex-col gap-2">
              {v.hero.businessLines.map((b, i) => (
                <div key={i} className="flex items-start gap-2">
                  <div className="flex-1">
                    <input className="control" aria-label={`Lĩnh vực ${i + 1}`} value={b} maxLength={60} onChange={(e) => hero({ businessLines: v.hero.businessLines.map((x, j) => (j === i ? e.target.value : x)) })} aria-invalid={errors[`hero.businessLines.${i}`] ? true : undefined} />
                    {errors[`hero.businessLines.${i}`] && <p className="mt-1 text-[0.8125rem] text-rose-deep">{errors[`hero.businessLines.${i}`]}</p>}
                  </div>
                  <IconButton icon="trash" label="Bỏ lĩnh vực này" onClick={() => hero({ businessLines: v.hero.businessLines.filter((_, j) => j !== i) })} className="hover:!text-rose-deep" />
                </div>
              ))}
              {v.hero.businessLines.length < 6 && (
                <Button type="button" size="sm" icon="plus" className="self-start" onClick={() => hero({ businessLines: [...v.hero.businessLines, ''] })}>
                  Thêm lĩnh vực
                </Button>
              )}
            </div>
          </div>
          <div className="md:col-span-2">
            <ImagePicker label="Ảnh đầu trang" value={one(v.hero.image)} onChange={(ids) => hero({ image: ids[0] ?? '' })} error={errors['hero.image']} />
          </div>
        </div>
      </Card>

      <Card title="Giá trị khác biệt" description="Danh sách dấu ✓ cạnh 2 ảnh tròn.">
        <div className="grid gap-4 md:grid-cols-2">
          <TextField className="md:col-span-2" label="Tiêu đề" required value={v.usp.title} onValue={(x) => usp({ title: x })} maxLength={80} error={errors['usp.title']} />
          <TextAreaField className="md:col-span-2" label="Đoạn dẫn" rows={2} maxLength={400} value={v.usp.lead} onValue={(x) => usp({ lead: x })} error={errors['usp.lead']} />
          <ImagePicker label="Ảnh tròn lớn" value={one(v.usp.imageLarge)} onChange={(ids) => usp({ imageLarge: ids[0] ?? '' })} error={errors['usp.imageLarge']} />
          <ImagePicker label="Ảnh tròn nhỏ" value={one(v.usp.imageSmall)} onChange={(ids) => usp({ imageSmall: ids[0] ?? '' })} error={errors['usp.imageSmall']} />
          <div className="md:col-span-2">
            <Repeater
              items={v.usp.items}
              onChange={(items) => usp({ items })}
              make={() => ({ title: '', text: '' })}
              max={5}
              error={errors['usp.items']}
              addLabel="Thêm giá trị"
              itemLabel={(it, i) => it.title || `Giá trị ${i + 1}`}
              render={(it, i, up) => (
                <div className="grid gap-3">
                  <TextField label="Tiêu đề" required value={it.title} onValue={(x) => up({ title: x })} maxLength={80} error={errors[`usp.items.${i}.title`]} />
                  <TextAreaField label="Nội dung" required rows={2} maxLength={400} value={it.text} onValue={(x) => up({ text: x })} error={errors[`usp.items.${i}.text`]} />
                </div>
              )}
            />
          </div>
        </div>
      </Card>

      <Card title="Quy trình đặt hàng" description="3 bước bên dưới lấy số từ chính sách bán hàng (fe/config/policy.ts) nên không sửa ở đây.">
        <div className="grid gap-4 md:grid-cols-2">
          <TextField label="Dòng nhỏ trên tiêu đề" value={v.texts.processEyebrow} onValue={(x) => tx({ processEyebrow: x })} maxLength={60} error={te('processEyebrow')} />
          <TextField label="Tiêu đề" value={v.texts.processTitle} onValue={(x) => tx({ processTitle: x })} maxLength={120} error={te('processTitle')} />
        </div>
      </Card>

      <Card title="Không gian cửa hàng" description="Chữ cạnh lưới ảnh cửa hàng. Ô để trống thì web dùng chữ mặc định.">
        <div className="grid gap-4 md:grid-cols-2">
          <TextField className="md:col-span-2" label="Tiêu đề" value={v.texts.storeTitle} onValue={(x) => tx({ storeTitle: x })} maxLength={120} error={te('storeTitle')} />
          <TextAreaField className="md:col-span-2" label="Đoạn dẫn" rows={2} maxLength={400} value={v.texts.storeLead} onValue={(x) => tx({ storeLead: x })} error={te('storeLead')} />
          <TextField label="Chữ nút" value={v.texts.storeCta} onValue={(x) => tx({ storeCta: x })} maxLength={40} error={te('storeCta')} />
          <div className="md:col-span-2">
            <p className="mb-2 text-sm font-semibold text-earth-deep">Điểm nhấn</p>
            <div className="flex flex-col gap-2">
              {v.texts.storeHighlights.map((h, i) => (
                <div key={i} className="flex items-start gap-2">
                  <div className="flex-1">
                    <input className="control" aria-label={`Điểm nhấn ${i + 1}`} value={h} maxLength={60} onChange={(e) => tx({ storeHighlights: v.texts.storeHighlights.map((x, j) => (j === i ? e.target.value : x)) })} aria-invalid={te(`storeHighlights.${i}`) ? true : undefined} />
                    {te(`storeHighlights.${i}`) && <p className="mt-1 text-[0.8125rem] text-rose-deep">{te(`storeHighlights.${i}`)}</p>}
                  </div>
                  <IconButton icon="trash" label="Bỏ điểm nhấn này" onClick={() => tx({ storeHighlights: v.texts.storeHighlights.filter((_, j) => j !== i) })} className="hover:!text-rose-deep" />
                </div>
              ))}
              {v.texts.storeHighlights.length < 6 && (
                <Button type="button" size="sm" icon="plus" className="self-start" onClick={() => tx({ storeHighlights: [...v.texts.storeHighlights, ''] })}>
                  Thêm điểm nhấn
                </Button>
              )}
            </div>
          </div>
        </div>
      </Card>

      <Card title="Ảnh cửa hàng" description={`Cần đúng 9 ảnh theo bố cục lưới (đang có ${v.gallery.length}). Dùng mũi tên để sắp thứ tự.`}>
        <ImagePicker multiple label="Ảnh lưới" value={v.gallery} onChange={(gallery) => setV((s) => ({ ...s, gallery: gallery.slice(0, 9) }))} error={errors.gallery} />
      </Card>

      <Card title="Nhãn hàng & đối tác" description="Logo chạy ngang. Chỉ đưa nhãn hàng có thật.">
        <Repeater
          items={v.trust}
          onChange={(trust) => setV((s) => ({ ...s, trust }))}
          make={() => ({ name: '', note: '', logo: '' })}
          max={30}
          addLabel="Thêm nhãn"
          itemLabel={(t, i) => t.name || `Nhãn ${i + 1}`}
          render={(t, i, up) => (
            <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
              <TextField label="Tên" required value={t.name} onValue={(x) => up({ name: x })} maxLength={80} error={errors[`trust.${i}.name`]} />
              <TextField label="Chú thích" required value={t.note} onValue={(x) => up({ note: x })} maxLength={160} error={errors[`trust.${i}.note`]} />
              <ImagePicker label="Logo" value={one(t.logo)} onChange={(ids) => up({ logo: ids[0] ?? '' })} error={errors[`trust.${i}.logo`]} />
            </div>
          )}
        />
      </Card>
      <Card title="Cuối trang">
        <div className="grid gap-4">
          <TextField label="Tiêu đề khối nhãn hàng" value={v.texts.trustTitle} onValue={(x) => tx({ trustTitle: x })} maxLength={120} error={te('trustTitle')} />
          <TextAreaField label="Đoạn chữ khối kêu gọi cuối trang" hint="Câu slogan phía trên lấy nguyên văn từ cấu hình thương hiệu, không sửa ở đây." rows={2} maxLength={300} value={v.texts.ctaText} onValue={(x) => tx({ ctaText: x })} error={te('ctaText')} />
        </div>
      </Card>
      </div>
    </ContentShell>
  )
}
