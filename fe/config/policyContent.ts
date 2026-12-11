import { formatPrice } from '@/lib/format'
import { POLICY } from './policy'

/**
 * Nội dung trang /chinh-sach-ban-hang (F10) – nguyên văn PDF "Chính sách bán hàng – Ngoc An Farmers Market"
 * (REQUIREMENTS mục 14). Chỉ sửa lỗi gõ (OCCOP → OCOP, "p chỉ tiến hành" → "Ngọc An Farmers Market chỉ tiến hành", Q10).
 * Mọi con số đọc từ POLICY (config/policy.ts) – không gõ số trực tiếp ở đây.
 * id của từng mục khớp POLICY_LINKS (cột "Chính sách" ở footer).
 */

export type PolicyItem = {
  /** Phần in đậm đầu dòng, vd. "Hoa tươi" */
  label?: string
  text?: string
  sub?: PolicyItem[]
  /** Neo riêng cho 1 dòng (vd. #khieu-nai) */
  id?: string
}

export type PolicyBlock =
  | { kind: 'list'; items: PolicyItem[] }
  | { kind: 'table'; caption: string; head: [string, string]; rows: [string, string][] }

export type PolicySection = { id: string; title: string; intro?: string; blocks: PolicyBlock[] }

const range = ([a, b]: readonly [number, number]) => `${a}–${b}`
const SHOP = 'Ngọc An Farmers Market'

export const POLICY_TITLE = 'Chính sách bán hàng'
export const POLICY_LEAD = `Cam kết chất lượng, giao hàng, thanh toán, đổi trả và bảo mật thông tin khi mua sắm tại ${SHOP}.`

export const POLICY_SECTIONS: PolicySection[] = [
  {
    id: 'chat-luong',
    title: 'Cam kết chất lượng sản phẩm',
    blocks: [
      {
        kind: 'list',
        items: [
          {
            label: 'Hoa tươi',
            text: `100% hoa tuyển chọn nhập mới mỗi ngày. Các mẫu thiết kế đảm bảo tính thẩm mỹ và giống mẫu từ ${range(POLICY.flowerMatchPercent)}% (sự chênh lệch nhỏ phụ thuộc vào độ nở tự nhiên của hoa và đặc thù mùa vụ, ${SHOP} sẽ thay thế một số sản phẩm, chi tiết nhỏ có chất lượng tương đương).`,
          },
          {
            label: 'Trái cây',
            text: 'Nguồn gốc rõ ràng (trái cây nhập khẩu chính ngạch và nông sản đạt chuẩn VietGAP/GlobalGAP, OCOP, sản xuất sạch, an toàn), tuyển chọn kỹ lưỡng, tươi ngon, không dập nát.',
          },
          {
            label: 'Quà tặng & bao bì',
            text: 'Đóng gói chỉn chu, sang trọng, đảm bảo đúng định lượng, chủng loại và thương hiệu như đã tư vấn.',
          },
        ],
      },
    ],
  },
  {
    id: 'giao-hang',
    title: 'Quy trình xác nhận & giao hàng',
    blocks: [
      {
        kind: 'list',
        items: [
          {
            label: 'Duyệt mẫu trước khi giao',
            text: `${SHOP} luôn chụp ảnh hoặc quay video thành phẩm thực tế gửi qua ${POLICY.approveChannels} để quý khách kiểm tra trước khi xuất kho. Đối với các đơn hỏa tốc, nếu sau ${POLICY.approveTimeoutMinutes} phút gửi ảnh quý khách chưa phản hồi, shop xin phép tiến hành giao hàng để đảm bảo đúng tiến độ.`,
          },
          {
            label: 'Thời gian giao hàng',
            sub: [
              {
                label: 'Giao hỏa tốc',
                text: `Nội thành TP.HCM trong vòng ${range(POLICY.expressMinutes)} phút đối với các mẫu có sẵn.`,
              },
              {
                label: 'Hàng thiết kế riêng, đơn hàng lớn',
                text: `Các mẫu hoa, giỏ trái cây hoặc hộp quà thiết kế theo yêu cầu vui lòng đặt trước tối thiểu ${POLICY.customLeadDays} ngày.`,
              },
            ],
          },
        ],
      },
      {
        kind: 'table',
        caption: 'Chính sách vận chuyển',
        head: ['Hạng mục vận chuyển', 'Chi tiết chính sách'],
        rows: [
          [
            'Miễn phí giao hàng',
            `Áp dụng cho đơn hàng từ ${formatPrice(POLICY.freeShipMin)} trong bán kính ${POLICY.freeShipRadiusKm} km.`,
          ],
          ['Khu vực ngoài bán kính', 'Tính phí theo biểu phí thực tế của đối tác vận chuyển (Grab, Ahamove…).'],
          ['Quy định giao nhận', 'Đơn hàng được vận chuyển bằng quy trình chống sốc và giữ nhiệt chuyên biệt.'],
          [
            'Xác nhận giao quà',
            'Nhân viên giao hàng chụp ảnh xác nhận tại điểm nhận gửi lại cho người đặt. Chữ ký hoặc xác nhận của người nhận hộ được tính là hoàn tất giao hàng về mặt ngoại quan.',
          ],
        ],
      },
    ],
  },
  {
    id: 'dat-hang',
    title: 'Quy định đặt hàng & xác nhận đơn hàng',
    blocks: [
      {
        kind: 'list',
        items: [
          {
            text: 'Khách hàng vui lòng cung cấp đầy đủ thông tin gồm: sản phẩm, số lượng, nội dung thiệp (nếu có), thời gian giao, địa chỉ và số điện thoại người nhận.',
          },
          {
            text: `Đơn hàng được xem là xác nhận khi ${SHOP} đã phản hồi xác nhận thông tin, giá trị đơn hàng và thời gian giao dự kiến. Đối với đơn hàng thuộc diện đặt cọc, ${SHOP} chỉ tiến hành chuẩn bị sau khi nhận được tiền cọc.`,
          },
          {
            text: `Khách hàng vui lòng kiểm tra kỹ nội dung thiệp, thông tin người nhận và địa chỉ giao hàng trước khi xác nhận. ${SHOP} không chịu trách nhiệm đối với sai sót phát sinh từ thông tin khách hàng đã cung cấp và xác nhận.`,
          },
        ],
      },
    ],
  },
  {
    id: 'gia-ban',
    title: 'Chính sách giá bán & thay thế sản phẩm',
    blocks: [
      {
        kind: 'list',
        items: [
          {
            text: 'Giá bán được thông báo và xác nhận với khách hàng trước khi chốt đơn. Các khoản phí phát sinh (nếu có), bao gồm phí giao hàng, phụ phí giao gấp hoặc yêu cầu đặc biệt, sẽ được thông tin rõ trước khi thực hiện.',
          },
          {
            text: `Do đặc thù hoa tươi và trái cây phụ thuộc mùa vụ, nguồn cung và thời điểm nhập hàng, giá bán có thể thay đổi. ${SHOP} sẽ thông báo và chỉ áp dụng mức giá mới sau khi khách hàng đồng ý.`,
          },
          {
            text: `Trường hợp sản phẩm hoặc nguyên liệu đã chọn tạm hết hàng, ${SHOP} sẽ liên hệ đề xuất sản phẩm thay thế có giá trị và chất lượng tương đương hoặc phương án điều chỉnh phù hợp. ${SHOP} chỉ thực hiện thay thế sau khi được khách hàng xác nhận.`,
          },
        ],
      },
    ],
  },
  {
    id: 'giao-khong-thanh-cong',
    title: 'Quy định giao hàng không thành công',
    blocks: [
      {
        kind: 'list',
        items: [
          {
            text: 'Khách hàng vui lòng đảm bảo người nhận có mặt hoặc có người nhận thay tại địa chỉ và khung giờ đã thống nhất; đồng thời cung cấp số điện thoại liên hệ chính xác.',
          },
          {
            text: `Trường hợp giao hàng không thành công do người nhận không nghe máy, không có mặt, từ chối nhận hoặc địa chỉ/thông tin liên hệ không chính xác, ${SHOP} sẽ liên hệ người đặt để thống nhất phương án giao lại hoặc nhận hàng tại cửa hàng.`,
          },
          {
            text: 'Chi phí giao lại, thời gian giao lại và cách xử lý đối với sản phẩm tươi sẽ được trao đổi với khách hàng tùy tình trạng thực tế. Trường hợp phát sinh chi phí do thông tin hoặc việc tiếp nhận từ phía khách hàng, khách hàng vui lòng thanh toán khoản phí hợp lý đã được thông báo.',
          },
        ],
      },
    ],
  },
  {
    id: 'thanh-toan',
    title: 'Thanh toán & hủy / thay đổi đơn hàng',
    blocks: [
      {
        kind: 'list',
        items: [
          {
            label: 'Hình thức thanh toán',
            text: 'Tiền mặt, chuyển khoản ngân hàng, ví điện tử (MoMo, ZaloPay) hoặc quẹt thẻ trực tiếp tại cửa hàng.',
          },
          {
            label: 'Quy định đặt cọc',
            text: `Áp dụng đặt cọc trước ${range(POLICY.depositPercent)}% giá trị đơn hàng có giá trị từ ${formatPrice(POLICY.depositMinOrder)} trở lên, đối với lẵng hoa sự kiện lớn, giỏ quà thiết kế riêng hoặc đơn hàng doanh nghiệp số lượng nhiều.`,
          },
          {
            label: 'Hủy hoặc thay đổi đơn hàng',
            sub: [
              {
                label: `Thông báo trước giờ giao từ ${POLICY.changeNoticeHours} tiếng`,
                text: 'Hỗ trợ đổi mẫu, dời lịch giao miễn phí hoặc bảo lưu tiền cọc cho đơn hàng kế tiếp.',
              },
              {
                label: 'Thông báo khi shop đã hoàn thiện cắm hoa / lên giỏ quà',
                text: 'Không áp dụng hoàn cọc do đặc thù nguyên vật liệu tươi đã cắt gọt theo yêu cầu riêng.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'doi-tra',
    title: 'Chính sách bảo hành, đổi trả & hoàn tiền',
    intro: `${SHOP} áp dụng cơ chế xử lý khiếu nại nhanh chóng để bảo vệ tối đa quyền lợi khách hàng:`,
    blocks: [
      {
        kind: 'list',
        items: [
          {
            id: 'khieu-nai',
            label: 'Thời hạn tiếp nhận khiếu nại',
            sub: [
              { label: 'Đối với hoa tươi', text: 'Tiếp nhận ngay tại thời điểm nhận hàng.' },
              {
                label: 'Đối với trái cây & thực phẩm',
                text: `Trong vòng ${POLICY.complaintHoursFood} giờ kể từ khi nhận hàng.`,
              },
            ],
          },
          {
            label: 'Điều kiện áp dụng',
            text: 'Sản phẩm bị hư hỏng, dập nát do vận chuyển, trái cây bị lỗi chất lượng từ bên trong hoặc giao sai mẫu đã chốt. Quý khách vui lòng chụp ảnh/quay video tình trạng sản phẩm ngay khi phát hiện để shop làm cơ sở xác minh.',
          },
          {
            label: 'Trường hợp miễn trừ',
            text: 'Không áp dụng đổi trả nếu sản phẩm hư hỏng do bảo quản sai hướng dẫn sau khi nhận (để hoa/trái cây trực tiếp dưới nắng gắt, trong cốp xe nóng hoặc không cấp nước/làm mát đúng cách).',
          },
          {
            label: 'Phương thức xử lý',
            text: `Đổi mới sản phẩm tương đương trong thời gian sớm nhất hoặc hoàn tiền ${POLICY.refundPercent}% giá trị sản phẩm lỗi qua chuyển khoản trong vòng ${POLICY.refundHours} giờ.`,
          },
        ],
      },
    ],
  },
  {
    id: 'uu-dai',
    title: 'Ưu đãi khách hàng thân thiết & doanh nghiệp',
    blocks: [
      {
        kind: 'list',
        items: [
          {
            label: 'Tích điểm đổi quà',
            text: `Tích lũy ${POLICY.loyaltyPointPercent}% giá trị trên mỗi hóa đơn (quy đổi trực tiếp cho các lần mua sắm tiếp theo).`,
          },
          {
            label: 'Đặc quyền thành viên',
            text: `Giảm ngay ${POLICY.memberDiscountPercent}% cho đơn hàng thứ ${POLICY.memberDiscountFromOrder} trở đi với giá trị đơn hàng từ ${formatPrice(POLICY.memberDiscountMinOrder)} trở lên; giảm ${POLICY.birthdayDiscountPercent}% đơn hàng trong tháng sinh nhật của quý khách.`,
          },
          {
            label: 'Dịch vụ cộng thêm miễn phí',
            text: 'Tặng kèm thiệp thiết kế riêng, bảng chúc mừng và hỗ trợ biên soạn lời chúc theo từng dịp tặng.',
          },
          {
            label: 'Khách hàng doanh nghiệp (B2B), cơ quan, tổ chức',
            text: 'Hỗ trợ xuất hóa đơn VAT đầy đủ, chiết khấu hấp dẫn theo số lượng và cung cấp dịch vụ giao hàng đa điểm theo danh sách yêu cầu.',
          },
        ],
      },
    ],
  },
  {
    id: 'bao-quan',
    title: 'Hướng dẫn bảo quản sản phẩm',
    blocks: [
      {
        kind: 'list',
        items: [
          {
            label: 'Hoa tươi',
            text: 'Nên đặt hoa ở nơi thoáng mát, tránh ánh nắng trực tiếp, nguồn nhiệt và gió mạnh; bổ sung nước hoặc cấp nước cho hoa theo hướng dẫn của shop. Đối với hoa cắm bình, nên vệ sinh bình và thay nước định kỳ.',
          },
          {
            label: 'Trái cây',
            text: 'Bảo quản theo hướng dẫn riêng của từng loại trái cây; phân loại trái cây cần để ở nhiệt độ phòng và loại cần bảo quản lạnh. Rửa trái cây trước khi sử dụng và hạn chế để sản phẩm ở nơi có nhiệt độ cao.',
          },
          {
            label: 'Quà tặng và sản phẩm đóng gói',
            text: 'Bảo quản nơi khô ráo, sạch sẽ, tránh ánh nắng trực tiếp, độ ẩm cao và va đập. Với sản phẩm có hạn sử dụng hoặc yêu cầu bảo quản riêng, khách hàng vui lòng thực hiện theo thông tin trên nhãn hoặc hướng dẫn đi kèm.',
          },
        ],
      },
    ],
  },
  {
    id: 'bao-mat',
    title: 'Bảo mật thông tin & tiếp nhận phản hồi',
    blocks: [
      {
        kind: 'list',
        items: [
          {
            text: `Thông tin cá nhân và thông tin đơn hàng của khách hàng được ${SHOP} sử dụng nhằm mục đích tư vấn, xác nhận, giao nhận và chăm sóc khách hàng; không tự ý cung cấp cho bên thứ ba, trừ trường hợp cần thiết để thực hiện giao hàng hoặc theo yêu cầu của cơ quan có thẩm quyền theo quy định pháp luật.`,
          },
          {
            text: `Mọi góp ý hoặc khiếu nại, khách hàng vui lòng liên hệ trực tiếp với ${SHOP} qua kênh tư vấn đã sử dụng khi đặt hàng, cung cấp mã đơn hàng (nếu có) và hình ảnh/video liên quan để shop kiểm tra, hỗ trợ.`,
          },
          {
            text: `${SHOP} ưu tiên giải quyết phản hồi trên tinh thần thiện chí, minh bạch và bảo đảm quyền lợi hợp lý của khách hàng.`,
          },
        ],
      },
    ],
  },
]
