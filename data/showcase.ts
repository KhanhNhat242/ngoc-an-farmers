import { USE_REFERENCE_IMAGES } from '@/config/demo'
import { filtersHref, EMPTY_FILTERS } from '@/lib/productFilters'
import type { CategoryId, OccasionId, SubcategoryId } from '@/types'

/**
 * Sản phẩm TƯỢNG TRƯNG ở trang chủ (khách yêu cầu 08/12/2026): mỗi ô là một loại hàng, bấm vào → trang /san-pham đã lọc.
 * Không phải sản phẩm bán được (không giá, không thêm giỏ).
 *
 * Ảnh:
 * - `image`: ảnh được phép dùng công khai (ảnh AI tự tạo trong public/images/photos, xem docs/IMAGE_CREDITS.md).
 * - `ref`: ảnh tham khảo của shop khác / ảnh CC BY-SA chưa ghi nguồn → CHỈ hiện khi bật NEXT_PUBLIC_DEMO_REFERENCE_IMAGES=1.
 * Ô không có ảnh dùng được ở chế độ hiện tại thì ẩn (không lặp ảnh, không dùng ảnh sai món).
 */
type Item = {
  name: string
  alt: string
  image?: string
  ref?: string
  /** Lọc khi bấm: mặc định theo nhóm/nhóm con của khối */
  sub?: SubcategoryId
  dip?: OccasionId
}

type Row = { title?: string; sub?: SubcategoryId; items: Item[] }

export type ShowcaseGroup = { category: CategoryId; title: string; lead: string; rows: Row[] }

const P = '/images/photos'
const FL = '/images/flowers'
const FR = '/images/fruits'
const CX = '/images/cay-xanh-phong-thuy'
const NU = '/images/thuc-pham-dinh-duong'

const GROUPS: ShowcaseGroup[] = [
  {
    category: 'hoa-tuoi',
    title: 'Hoa tươi cho mọi dịp',
    lead: 'Từ một bông hồng, bó sen đến hoa chúc mừng, hoa viếng và hoa cúng lễ.',
    rows: [
      {
        items: [
          { name: 'Hồng 1 bông', sub: 'hong-mot-bong', image: `${P}/flower-hong-1-bong.webp`, alt: 'Một bông hồng đỏ cành dài gói giấy kem' },
          { name: 'Sen 3 bông', sub: 'sen-ba-bong', image: `${P}/flower-sen-3-bong.webp`, alt: 'Ba bông sen hồng gói giấy kraft buộc dây gai' },
          {
            name: 'Bó hoa hướng dương',
            sub: 'bo-huong-duong',
            image: `${P}/flower-bouquet.webp`,
            ref: `${FL}/ngay-tuoi-sang.webp`,
            alt: 'Bó hoa hướng dương vàng rực gói giấy',
          },
          { name: 'Hoa sinh nhật', ref: `${FL}/niem-vui-tran-day-26.webp`, alt: 'Bó hoa hồng kem và cát tường hồng phấn', dip: 'sinh-nhat' },
          { name: 'Hoa 14/2', ref: `${FL}/bo-hoa-hong-do-red-wine.webp`, alt: 'Bó hồng đỏ thắm cho ngày Valentine', dip: '14-2' },
          { name: 'Hoa 8/3', ref: `${FL}/bo-hoa-perfect-hong-kem.webp`, alt: 'Bó hồng kem điểm hoa baby trắng', dip: '8-3' },
          { name: 'Hoa 20/10', ref: `${FL}/gio-hoa-de-thuong.webp`, alt: 'Giỏ hoa cẩm chướng hồng' },
          { name: 'Hoa 20/11', ref: `${FL}/uoc-mo-xanh.webp`, alt: 'Bó cẩm chướng hồng và hoa baby tặng thầy cô', dip: '20-11' },
          {
            name: 'Hoa hỗn hợp',
            image: `${P}/flower-table.webp`,
            ref: `${FL}/bo-hoa-hong-ban-mai.webp`,
            alt: 'Hoa hồng kem phối cát tường xanh',
          },
          { name: 'Hoa viếng', image: `${P}/flower-vieng.webp`, alt: 'Vòng hoa viếng cúc trắng, ly trắng và lan trắng' },
          {
            name: 'Hoa cúng lễ',
            image: `${P}/flower-cung-le.webp`,
            alt: 'Bình đồng cắm cúc vàng và lay ơn đỏ trên bàn thờ',
            dip: 'cung-le',
          },
        ],
      },
    ],
  },
  {
    category: 'trai-cay-tuoi',
    title: 'Trái cây tươi',
    lead: 'Ưu tiên trái Việt theo mùa, bổ sung một số loại nhập khẩu chính ngạch.',
    rows: [
      {
        title: 'Trái cây trong nước',
        sub: 'trong-nuoc',
        items: [
          { name: 'Xoài cát Cần Giờ', image: `${P}/mango.webp`, alt: 'Xoài cát chín vàng' },
          { name: 'Chuối', image: `${P}/fruit-chuoi.webp`, alt: 'Nải chuối già chín vàng' },
          { name: 'Cà chua', image: `${P}/fruit-ca-chua.webp`, alt: 'Chùm cà chua chín đỏ còn cuống' },
          { name: 'Măng cụt', ref: `${FR}/dong-344_mang-cut.webp`, alt: 'Măng cụt bổ đôi, múi trắng ngà' },
          { name: 'Bưởi', image: `${P}/fruit-buoi.webp`, alt: 'Bưởi da xanh, một trái bổ đôi ruột hồng' },
          { name: 'Cam', image: `${P}/fruit-cam-sanh.webp`, alt: 'Cam sành vỏ xanh vàng, một trái bổ đôi' },
          { name: 'Quýt', image: `${P}/fruit-quyt-hong.webp`, alt: 'Quýt hồng còn lá trong rổ tre' },
          { name: 'Nhãn', image: `${P}/fruit-nhan.webp`, alt: 'Chùm nhãn còn lá, vài trái bóc vỏ' },
          { name: 'Thanh long', image: `${P}/fruit-thanh-long.webp`, alt: 'Thanh long vỏ hồng, một trái bổ đôi ruột trắng' },
          { name: 'Chà là tươi', image: `${P}/fruit-cha-la.webp`, alt: 'Chùm chà là tươi vàng óng' },
          { name: 'Mận', image: `${P}/fruit-man.webp`, alt: 'Mận đỏ bóng, một trái bổ đôi' },
          { name: 'Hồng', image: `${P}/fruit-hong.webp`, alt: 'Hồng giòn chín cam, một trái cắt lát' },
        ],
      },
      {
        title: 'Trái cây nhập khẩu',
        sub: 'nhap-khau',
        items: [
          { name: 'Táo Envy', ref: `${FR}/dong-345_tao-envy-s72.webp`, alt: 'Táo Envy đỏ bóng' },
          { name: 'Quýt Úc', ref: `${FR}/dong-347_quyt-uc.jpg`, alt: 'Quýt Úc vỏ cam mỏng' },
          { name: 'Nho', ref: `${FR}/dong-350_nho-xanh-uc.webp`, alt: 'Chùm nho xanh không hạt' },
          { name: 'Kiwi', ref: `${FR}/dong-351_kiwi-vang-phap.webp`, alt: 'Kiwi vàng bổ đôi' },
        ],
      },
    ],
  },
  {
    category: 'qua-tang',
    title: 'Quà tặng và mâm lễ',
    lead: 'Set quà hoa, trái cây, hộp quà thực dưỡng và mâm cúng cho giao thừa, đám giỗ, lễ chùa.',
    rows: [
      {
        items: [
          {
            name: 'Set quà hoa',
            sub: 'qua-hoa',
            ref: `${FL}/thien-loc.webp`,
            alt: 'Lẵng hoa hồng đỏ và hồng kem',
          },
          {
            name: 'Set quà trái cây',
            sub: 'qua-trai-cay',
            image: `${P}/fruit-basket.webp`,
            ref: `${FR}/dong-389_gio-qua.webp`,
            alt: 'Giỏ trái cây quà biếu thắt nơ',
          },
          {
            name: 'Hoa kết hợp trái cây',
            sub: 'hoa-ket-hop-trai-cay',
            image: `${P}/gift-hoa-trai-cay.webp`,
            alt: 'Giỏ mây cắm hồng kem kèm nho, táo, cam và xoài',
          },
          {
            name: 'Mâm cúng trái cây',
            sub: 'mam-le',
            image: `${P}/mam-ngu-qua.webp`,
            alt: 'Mâm ngũ quả trên bàn thờ',
          },
          {
            name: 'Mâm cúng trái cây kết hợp hoa',
            sub: 'mam-le',
            image: `${P}/mam-cung-hoa-qua.webp`,
            alt: 'Mâm trái cây xếp tháp cạnh bình cúc vàng, lay ơn đỏ trên bàn thờ',
          },
          {
            name: 'Hộp quà thực dưỡng',
            sub: 'hop-qua-thuc-duong',
            image: `${P}/gift-box.webp`,
            alt: 'Hộp quà nông sản Việt lót rơm thắt nơ',
          },
        ],
      },
    ],
  },
  {
    category: 'dung-cu-trong-cay',
    title: 'Cây xanh và dụng cụ trồng cây',
    lead: 'Cây phong thủy để bàn và đủ đồ để tự tay trồng một chậu cây.',
    rows: [
      {
        title: 'Cây xanh',
        sub: 'cay-xanh',
        items: [
          { name: 'Phát tài búp sen', ref: `${CX}/phat-tai-bup-sen-1.jpg`, alt: 'Cây phát tài búp sen lá xanh đậm' },
          { name: 'Hồng lộc', ref: `${CX}/hong-loc-1.jpg`, alt: 'Cây hồng lộc lá non đỏ hồng' },
          { name: 'Kim tiền', image: `${P}/plant-kim-tien.webp`, alt: 'Chậu cây kim tiền lá xanh bóng' },
          { name: 'Hạnh phúc', ref: `${CX}/hanh-phuc-1.jpg`, alt: 'Cây hạnh phúc dáng thẳng lá xanh' },
          { name: 'Sống đời', ref: `${CX}/song-doi.jpg`, alt: 'Cây sống đời nở hoa' },
          { name: 'Sen đá', ref: `${CX}/sen-da-1.jpg`, alt: 'Chậu sen đá xanh xám' },
        ],
      },
      {
        title: 'Dụng cụ trồng cây',
        items: [
          { name: 'Phân bón', sub: 'dung-cu-trong', image: `${P}/garden-phan-bon.webp`, alt: 'Phân bón hữu cơ dạng viên trong muỗng gỗ' },
          { name: 'Giá thể', sub: 'dat-trong', image: `${P}/garden-gia-the.webp`, alt: 'Xơ dừa, đá perlite và vỏ thông trong ba bát đất nung' },
          { name: 'Chậu', sub: 'chau', image: `${P}/garden-chau.webp`, alt: 'Chậu đất nung và chậu sứ kem nhiều cỡ' },
          { name: 'Đất trồng', sub: 'dat-trong', image: `${P}/garden-dat-trong.webp`, alt: 'Đất trồng tơi xốp trong khay đất nung cạnh xẻng nhỏ' },
        ],
      },
    ],
  },
  {
    // Thực phẩm dinh dưỡng = các món thực dưỡng có nhóm con (gộp nhóm 09/12), khối trang chủ dùng ShowcaseSection onlyWithSub
    category: 'thuc-duong',
    title: 'Thực phẩm dinh dưỡng',
    lead: 'Bảy nhóm từ trà, hạt, đồ sấy đến dinh dưỡng đặc biệt và sản phẩm sinh học.',
    rows: [
      {
        items: [
          {
            name: 'Trà, cà phê, ca cao, sâm',
            sub: 'tra-ca-phe-ca-cao-sam',
            image: `${P}/nutri-tra-ca-phe.webp`,
            alt: 'Trà xanh, cà phê hạt, bột ca cao và củ sâm cạnh ấm trà đất',
          },
          {
            name: 'Bột, ngũ cốc, các loại hạt',
            sub: 'bot-ngu-coc-hat',
            image: `${P}/cashew.webp`,
            ref: `${NU}/bot-ngu-coc-hat-banh-hat/hat-dieu-rang-muoi-bazan_3.jpg`,
            alt: 'Hạt điều rang muối còn vỏ lụa',
          },
          {
            name: 'Trái cây sấy dẻo, mứt',
            sub: 'say-deo-mut',
            image: `${P}/nutri-say-deo-mut.webp`,
            alt: 'Xoài sấy dẻo, mứt gừng và mứt dừa trong đĩa sứ',
          },
          {
            name: 'Hải sản ăn liền',
            sub: 'hai-san-an-lien',
            image: `${P}/nutri-hai-san.webp`,
            alt: 'Khô mực rim và cá rim trong hũ thủy tinh',
          },
          {
            name: 'Bò, gà, heo',
            sub: 'bo-ga-heo',
            image: `${P}/nutri-bo-ga-heo.webp`,
            alt: 'Khô bò, khô gà lá chanh và chà bông trong bát sứ',
          },
          {
            name: 'Dinh dưỡng đặc biệt',
            sub: 'dinh-duong-dac-biet',
            image: `${P}/nutri-dac-biet.webp`,
            alt: 'Yến sào, củ sâm khô và tỏi đen',
          },
          {
            name: 'Sản phẩm sinh học',
            sub: 'san-pham-sinh-hoc',
            image: `${P}/nutri-tinh-dau-tram.webp`,
            alt: 'Lọ tinh dầu, trầm hương và nụ trầm cạnh nhánh sả',
          },
        ],
      },
    ],
  },
]

export type ShowcaseTile = { name: string; alt: string; src: string; href: string }
export type ShowcaseRow = { title?: string; href: string; tiles: ShowcaseTile[] }

/** Số ô tối đa mỗi dải (khách yêu cầu 08/12: 8 thẻ; desktop 4 cột → 2 hàng). Ô còn lại xem qua "Xem tất cả" / "Xem thêm" */
export const SHOWCASE_MAX_TILES = 8

/** Khối đã chọn ảnh theo chế độ hiện tại (ẩn ô không có ảnh dùng được), mỗi dải tối đa SHOWCASE_MAX_TILES ô */
export const showcase = (category: CategoryId) => {
  const g = GROUPS.find((x) => x.category === category)
  if (!g) return null
  const rows: ShowcaseRow[] = g.rows
    .map((r) => ({
      title: r.title,
      href: filtersHref({ ...EMPTY_FILTERS, nhom: category, loai: r.sub ?? null }),
      tiles: r.items.flatMap((it) => {
        const src = USE_REFERENCE_IMAGES ? (it.ref ?? it.image) : it.image
        if (!src) return []
        const loai = it.sub ?? r.sub ?? null
        return [{ name: it.name, alt: it.alt, src, href: filtersHref({ ...EMPTY_FILTERS, nhom: category, loai, dip: it.dip ?? null }) }]
      }).slice(0, SHOWCASE_MAX_TILES),
    }))
    .filter((r) => r.tiles.length > 0)
  return { ...g, rows }
}
