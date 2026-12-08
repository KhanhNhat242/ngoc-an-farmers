import Link from 'next/link'
import { nb } from '@/lib/format'
import { Section, SectionHeading, type Tone } from '@/components/common/Section'
import { IconArrowRight } from '@/components/common/Icons'
import { StoreGalleryPhotos, type GalleryPhoto } from './StoreGalleryPhotos'

const A = '/images/about'

/**
 * Lưới ảnh không gian cửa hàng (theo ảnh mẫu khách gửi 08/12/2026), giữ nguyên màu ảnh.
 * Desktop: lưới 5 cột × 12 hàng, mỗi ô đặt bằng col/row → các cột so le như mẫu; chữ ở góc trên trái, danh sách ở cột 4.
 * Mobile / tablet: chữ trên, ảnh xếp lưới 2 / 3 cột.
 * Hover ảnh phóng nhẹ, bấm mở modal xem ảnh lớn (StoreGalleryPhotos – component client lá).
 * Ảnh là phối cảnh thiết kế cửa hàng (khách cung cấp) – ghi rõ ở chú thích, không gọi là ảnh chụp thực tế.
 */
const PHOTOS: GalleryPhoto[] = [
  {
    src: `${A}/cua-hang-tu-hoa-ke-trai-cay.webp`,
    alt: 'Tủ mát hoa tươi cạnh kệ gỗ bày trái cây và rau củ',
    place: 'lg:col-start-1 lg:row-start-8 lg:row-span-5',
    mobile: 'col-span-2 md:col-span-1',
  },
  {
    src: `${A}/cua-hang-quay-thu-ngan-tu-hoa.webp`,
    alt: 'Quầy thu ngân gỗ có logo Ngọc An, bên cạnh tủ hoa tươi',
    place: 'lg:col-start-2 lg:row-start-5 lg:row-span-4',
  },
  {
    src: `${A}/cua-hang-ke-trai-cay-tu-dong.webp`,
    alt: 'Kệ gỗ nhiều tầng bày trái cây cạnh tủ đông',
    place: 'lg:col-start-2 lg:row-start-9 lg:row-span-4',
  },
  {
    src: `${A}/cua-hang-mat-tien-quay-pha-che.webp`,
    alt: 'Mặt tiền cửa hàng với quầy pha chế và bảng hiệu Ngọc An',
    place: 'lg:col-start-3 lg:row-start-4 lg:row-span-4',
  },
  {
    src: `${A}/cua-hang-quay-thu-ngan-ke-hang.webp`,
    alt: 'Quầy thu ngân và dãy kệ hàng gỗ sáng màu',
    place: 'lg:col-start-3 lg:row-start-8 lg:row-span-5',
  },
  {
    src: `${A}/cua-hang-khu-ke-trung-bay.webp`,
    alt: 'Khu kệ trưng bày giữa cửa hàng dưới dây đèn trang trí',
    place: 'lg:col-start-4 lg:row-start-7 lg:row-span-6',
  },
  {
    src: `${A}/cua-hang-mat-tien-logo.webp`,
    alt: 'Bảng hiệu Ngọc An Farmers Market phía trên lối vào',
    place: 'lg:col-start-5 lg:row-start-1 lg:row-span-3',
  },
  {
    src: `${A}/cua-hang-loi-di-quay.webp`,
    alt: 'Lối đi dài giữa các kệ gỗ và tủ mát trong cửa hàng',
    place: 'lg:col-start-5 lg:row-start-4 lg:row-span-6',
  },
  {
    src: `${A}/cua-hang-goc-ngoi-cho.webp`,
    alt: 'Góc bàn ghế ngồi chờ cạnh tường vòm và cây xanh',
    place: 'lg:col-start-5 lg:row-start-10 lg:row-span-3',
  },
]

const HIGHLIGHTS = ['Tủ mát hoa tươi', 'Kệ trái cây gỗ mộc', 'Quầy quà tặng, mâm lễ', 'Góc ngồi chờ thoáng mát']

export function StoreGallery({ tone = 'cream', fadeFrom }: { tone?: Tone; fadeFrom?: Tone }) {
  return (
    <Section tone={tone} fadeFrom={fadeFrom} padding="py-16 lg:py-24" aria-labelledby="store-title">
      <div className="container-x">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:h-[clamp(40rem,52vw,52rem)] lg:grid-cols-5 lg:grid-rows-12 lg:gap-5">
          {/* Chữ: góc trên trái */}
          <div className="col-span-2 mb-4 md:col-span-3 lg:col-span-2 lg:col-start-1 lg:row-span-7 lg:row-start-1 lg:mb-0" data-reveal="up">
            <SectionHeading
              title="Không gian mộc, đủ đầy ở một chỗ"
              lead="Hoa tươi, trái cây, quà tặng và mâm lễ được bày gọn trên kệ gỗ sáng màu để bạn chọn hàng thong thả."
              id="store-title"
              className="mb-6!"
            />
            <Link href="/lien-he" className="btn btn-earth">
              Xem đường đến cửa hàng <IconArrowRight className="h-5 w-5" />
            </Link>
          </div>

          {/* Danh sách điểm nhấn: cột 4, phía trên ảnh */}
          <ul
            className="col-span-2 mb-2 grid grid-cols-2 gap-x-4 gap-y-2 md:col-span-3 lg:col-span-1 lg:col-start-4 lg:row-span-3 lg:row-start-4 lg:mb-0 lg:flex lg:flex-col lg:justify-end lg:gap-2.5"
            data-reveal="up"
          >
            {HIGHLIGHTS.map((h) => (
              <li key={h} className="flex items-start gap-2 font-medium text-earth-deep">
                <IconArrowRight className="mt-1 h-4 w-4 shrink-0 -rotate-45 text-terracotta-deep" aria-hidden />
                {nb(h)}
              </li>
            ))}
          </ul>

          <StoreGalleryPhotos photos={PHOTOS} />
        </div>
      </div>
    </Section>
  )
}
