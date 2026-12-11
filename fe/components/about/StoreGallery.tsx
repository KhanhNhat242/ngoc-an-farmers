import Link from 'next/link'
import { nb } from '@/lib/format'
import { Section, SectionHeading, type Tone } from '@/components/common/Section'
import { IconArrowRight } from '@/components/common/Icons'
import { StoreGalleryPhotos } from './StoreGalleryPhotos'
import { PHOTOS } from '@/data/storeGallery'
import type { ImageRef } from '@/types/content'
import { ABOUT_TEXTS, type AboutTexts } from '@/data/aboutTexts'
import { cmsText } from '@/lib/cmsEdit'

/**
 * `images`: ảnh từ CMS (trang Giới thiệu), thay lần lượt ảnh của từng ô; vị trí ô trên lưới giữ nguyên.
 * `texts`: chữ của khối (CMS), mặc định data/aboutTexts.ts.
 * `edit`: trang xem trước của trình sửa trên giao diện – ô có ảnh CMS bấm vào để đổi ảnh.
 */
export function StoreGallery({
  tone = 'cream',
  fadeFrom,
  images,
  texts = ABOUT_TEXTS,
  edit,
}: {
  tone?: Tone
  fadeFrom?: Tone
  images?: ImageRef[]
  texts?: AboutTexts
  edit?: boolean
}) {
  const photos = PHOTOS.map((p, i) => (images?.[i] ? { ...p, ...images[i], ...(edit ? { cms: `gallery.${i}` } : {}) } : p))
  return (
    <Section tone={tone} fadeFrom={fadeFrom} padding="py-16 lg:py-24" aria-labelledby="store-title">
      <div className="container-x">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:h-[clamp(40rem,52vw,52rem)] lg:grid-cols-5 lg:grid-rows-12 lg:gap-5">
          {/* Chữ: góc trên trái */}
          <div className="col-span-2 mb-4 md:col-span-3 lg:col-span-2 lg:col-start-1 lg:row-span-7 lg:row-start-1 lg:mb-0" data-reveal="up">
            <SectionHeading
              title={texts.storeTitle}
              lead={texts.storeLead}
              id="store-title"
              className="mb-6!"
              cms={edit ? { title: 'texts.storeTitle', lead: 'texts.storeLead' } : undefined}
            />
            <Link href="/lien-he" className="btn btn-earth">
              <span {...cmsText(edit, 'texts.storeCta')}>{texts.storeCta}</span> <IconArrowRight className="h-5 w-5" />
            </Link>
          </div>

          {/* Danh sách điểm nhấn: cột 4, phía trên ảnh */}
          <ul
            className="col-span-2 mb-2 grid grid-cols-2 gap-x-4 gap-y-2 md:col-span-3 lg:col-span-1 lg:col-start-4 lg:row-span-3 lg:row-start-4 lg:mb-0 lg:flex lg:flex-col lg:justify-end lg:gap-2.5"
            data-reveal="up"
          >
            {texts.storeHighlights.map((h, i) => (
              <li key={h} className="flex items-start gap-2 font-medium text-earth-deep">
                <IconArrowRight className="mt-1 h-4 w-4 shrink-0 -rotate-45 text-terracotta-deep" aria-hidden />
                <span {...cmsText(edit, `texts.storeHighlights.${i}`)}>{nb(h)}</span>
              </li>
            ))}
          </ul>

          <StoreGalleryPhotos photos={photos} />
        </div>
      </div>
    </Section>
  )
}
