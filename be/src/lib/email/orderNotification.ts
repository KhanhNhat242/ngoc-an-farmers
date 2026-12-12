import { formatDateVN, formatPrice, giftAddonLabel, slotLabel } from '@/lib/shared'
import { cmsPublicUrl } from '@/lib/revalidate'
import type { OrderDoc } from '@/lib/types'
import { escapeHtml as h } from './html'
import { sendMail } from './index'

/** Email báo đơn mới cho cửa hàng (ORDER_NOTIFY_EMAIL, nhiều địa chỉ cách nhau dấu phẩy). */
export async function notifyNewOrder(order: OrderDoc) {
  const to = (process.env.ORDER_NOTIFY_EMAIL ?? '').split(',').map((s) => s.trim()).filter(Boolean)
  if (!to.length) return
  const link = `${cmsPublicUrl()}/admin/don-hang/${order._id.toHexString()}`
  const when = `${formatDateVN(`${order.deliveryDate}T12:00:00+07:00`)}, ${slotLabel(order.slot)}`
  const rows = order.items
    .map(
      (i) =>
        `<tr><td style="padding:6px 8px;border-bottom:1px solid #EFE8DC">${h(i.name)}${i.addons?.length ? `<br><small style="color:#75604E">Nâng cấp: ${h(i.addons.map(giftAddonLabel).join(' · '))}</small>` : ''}</td><td style="padding:6px 8px;border-bottom:1px solid #EFE8DC;text-align:center">${i.quantity} ${h(i.unit)}</td><td style="padding:6px 8px;border-bottom:1px solid #EFE8DC;text-align:right">${formatPrice(i.lineTotal)}</td></tr>`,
    )
    .join('')
  const recipient = order.recipient?.name || order.recipient?.phone ? `${order.recipient?.name ?? ''} ${order.recipient?.phone ?? ''}`.trim() : ''

  await sendMail({
    to,
    subject: `Đơn mới ${order.code} – ${order.customer.name} – giao ${when}`,
    text: [
      `Đơn mới ${order.code}`,
      `Khách: ${order.customer.name} – ${order.customer.phone}`,
      recipient ? `Người nhận: ${recipient}` : '',
      `Giao: ${when}`,
      `Địa chỉ: ${order.address}`,
      ...order.items.map(
        (i) => `- ${i.name} × ${i.quantity} ${i.unit}: ${formatPrice(i.lineTotal)}${i.addons?.length ? `\n  Nâng cấp: ${i.addons.map(giftAddonLabel).join(' · ')}` : ''}`,
      ),
      `Tạm tính: ${formatPrice(order.subtotal)} (chưa gồm phí giao)`,
      order.message ? `Lời nhắn/thiệp: ${order.message}` : '',
      order.note ? `Ghi chú: ${order.note}` : '',
      `Xem đơn: ${link}`,
    ]
      .filter(Boolean)
      .join('\n'),
    html: `<div style="font-family:Arial,sans-serif;color:#3A2A1E;max-width:560px">
<h2 style="color:#6B4A2F;margin:0 0 8px">Đơn mới ${h(order.code)}</h2>
<p style="margin:0 0 4px"><b>Khách:</b> ${h(order.customer.name)} – <a href="tel:${h(order.customer.phone)}">${h(order.customer.phone)}</a></p>
${recipient ? `<p style="margin:0 0 4px"><b>Người nhận:</b> ${h(recipient)}</p>` : ''}
<p style="margin:0 0 4px"><b>Giao:</b> ${h(when)}</p>
<p style="margin:0 0 12px"><b>Địa chỉ:</b> ${h(order.address)}</p>
<table style="border-collapse:collapse;width:100%;font-size:14px">${rows}
<tr><td colspan="2" style="padding:8px;text-align:right"><b>Tạm tính</b> (chưa gồm phí giao)</td><td style="padding:8px;text-align:right"><b>${formatPrice(order.subtotal)}</b></td></tr></table>
${order.message ? `<p><b>Lời nhắn/thiệp:</b> ${h(order.message)}</p>` : ''}
${order.note ? `<p><b>Ghi chú:</b> ${h(order.note)}</p>` : ''}
<p style="margin-top:16px"><a href="${h(link)}" style="display:inline-block;padding:10px 18px;background:#B8462A;color:#fff;border-radius:8px;text-decoration:none">Mở đơn trong trang quản trị</a></p>
<p style="color:#75604E;font-size:13px">Gọi hoặc nhắn Zalo cho khách để xác nhận giá trị đơn, phí giao và giờ giao, rồi đổi trạng thái đơn.</p>
</div>`,
  })
}
