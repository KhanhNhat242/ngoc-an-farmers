/**
 * Cấu hình thương hiệu & liên hệ: NGUỒN DUY NHẤT (xem AGENTS.md mục 2).
 * Không hard-code các thông tin này trong component.
 */

export const SLOGANS = {
  /** 1 – tổng thể thương hiệu */
  binhAn: 'Vào Ngọc An – chạm Bình An',
  /** 2 – mâm lễ, cúng giỗ, thờ cúng */
  leNghi: 'Giữ trọn lễ nghi – tâm an thành kính',
  /** 3 – hoa tươi, quà tặng */
  yeuThuong: 'Gửi trọn yêu thương – thay lời muốn nói',
  /** 4 – Nutrition / OCOP */
  ocop: 'Tinh hoa nông sản Việt – đặc sản chuẩn OCOP – tuyển chọn tận tâm',
  /** 5 – trái cây tươi, sản phẩm nhà làm */
  tuoiMoi: 'Vị lành tự nhiên – tươi mới mỗi ngày',
  /** 6 – cây xanh phong thủy */
  sinhKhi: 'Khơi nguồn sinh khí – đong đầy tài lộc',
} as const

export type SloganKey = keyof typeof SLOGANS

export const siteConfig = {
  name: 'Ngọc An Farmers Market',
  shortName: 'Ngọc An',
  /** Câu chữ trên logo – dùng nguyên văn */
  tagline: 'Trao gửi yêu thương, đong đầy Bình An',
  /** Câu logo dạng gạch nối – dòng chữ nhỏ trên slide hoa tươi của hero (khách yêu cầu 08/12) */
  taglineHero: 'Trao gửi yêu thương – đong đầy Bình An',
  description:
    'Ngọc An Farmers Market – hoa tươi, trái cây Việt, đặc sản OCOP, mâm lễ, quà tặng và cây xanh phong thủy, tuyển chọn tận tâm tại TP. Hồ Chí Minh.',

  contact: {
    // Khớp mục "Điện thoại" trên Giấy chứng nhận đăng ký hộ kinh doanh (08/12/2026)
    phoneDisplay: '094 518 88 19',
    phoneRaw: '0945188819',
    hotlineConfirmed: true,
    // Khớp mục "Trụ sở" trên Giấy chứng nhận đăng ký hộ kinh doanh (08/12/2026)
    address:
      'Số 70, đường An Mỹ – Phú Mỹ, khu phố Phú Mỹ 3, phường Bình Dương, TP. Hồ Chí Minh',
    addressConfirmed: true,
    // Khách cung cấp 16/12/2026: mở cửa 7:00 – 21:00 hằng ngày (giờ 24h, Asia/Ho_Chi_Minh)
    hours: { display: '7:00 – 21:00 hằng ngày', opens: '07:00', closes: '21:00' },
  },

  /**
   * Thông tin pháp lý hiện ở footer, lấy từ Giấy chứng nhận đăng ký hộ kinh doanh.
   * CHỈ thông tin của hộ kinh doanh – KHÔNG đưa tên chủ hộ, CCCD, địa chỉ thường trú, email cá nhân (AGENTS.md §4).
   */
  business: {
    legalName: 'Hộ kinh doanh Không Gian Kết Nối Xanh Ngọc An',
    registrationNo: '074187003512',
    /** Ngày đăng ký lần đầu, dd/mm/yyyy */
    registeredOn: '02/12/2026', // khách yêu cầu 11/12: không hiện ở footer
    // TODO(xac-nhan): giấy chỉ ghi "Mã số hộ kinh doanh"; theo quy định hiện hành mã này đồng thời là mã số thuế – nhờ khách xác nhận
    taxCode: '074187003512',
  },

  links: {
    zalo: 'https://zalo.me/0945188819',
    tel: 'tel:0945188819',
    facebook: 'https://www.facebook.com/share/1522FuuKesn/',
    tiktok: 'https://www.tiktok.com/@ngc.an.fruit.bnh',
    tiktokHandle: '@ngc.an.fruit.bnh',
    googleMaps: 'https://maps.app.goo.gl/pnTLPBGm2A9Aydju9',
  },

  nav: [
    { href: '/', label: 'Trang chủ' },
    { href: '/san-pham', label: 'Sản phẩm', hasMenu: true },
    { href: '/gioi-thieu', label: 'Giới thiệu' },
    { href: '/lien-he', label: 'Liên hệ' },
  ],
} as const

/**
 * Tọa độ lấy từ link Google Maps khách gửi.
 * TODO(xac-nhan): link này trên Google đang gắn tên "Cửa Hàng Hạt Giống Chậu Hoa Minh Khôi, 84 An Mỹ – Phú Mỹ"
 * (khác số 70 trên logo) – nhờ sale xác nhận vị trí ghim chính xác của Ngọc An.
 */
export const MAP_COORDS = { lat: 11.0166992, lng: 106.6801765 }

export const mapEmbedUrl = `https://www.google.com/maps?q=${MAP_COORDS.lat},${MAP_COORDS.lng}&z=17&hl=vi&output=embed`
