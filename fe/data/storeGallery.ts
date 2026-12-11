import type { GalleryPhoto } from '@/components/about/StoreGalleryPhotos'

const A = '/images/about'

/**
 * Lưới ảnh không gian cửa hàng (theo ảnh mẫu khách gửi 08/12/2026), giữ nguyên màu ảnh.
 * Desktop: lưới 5 cột × 12 hàng, mỗi ô đặt bằng col/row → các cột so le như mẫu; chữ ở góc trên trái, danh sách ở cột 4.
 * Mobile / tablet: chữ trên, ảnh xếp lưới 2 / 3 cột.
 * Hover ảnh phóng nhẹ, bấm mở modal xem ảnh lớn (StoreGalleryPhotos – component client lá).
 * Ảnh là phối cảnh thiết kế cửa hàng (khách cung cấp) – ghi rõ ở chú thích, không gọi là ảnh chụp thực tế.
 */
export const PHOTOS: GalleryPhoto[] = [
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
