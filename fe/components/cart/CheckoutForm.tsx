'use client'

import { DatePicker, Form, Input, Select } from 'antd'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import Image from 'next/image'
import { imageCropStyle } from '@/lib/catalog'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { siteConfig } from '@/config/site'
import { useCart, useHydrated, type CartItem } from '@/lib/cart'
import { DELIVERY_SLOTS, slotLabel } from '@/lib/delivery'
import { ADDRESS_MIN, ADDRESS_SHORT_MSG, formatPrice, nb, VN_PHONE_RE } from '@/lib/format'
import { toast } from '@/lib/toast'
import AntdProvider from '@/components/providers/AntdProvider'
import { Section } from '@/components/common/Section'
import { submitOrder, type OrderResult } from '@/app/dat-hang/actions'
import { IconCheck, IconPhone, IconShield, IconZalo } from '@/components/common/Icons'
import { CartSkeleton, EmptyCart } from './CartView'
import GiftAddonNote, { giftAddonText } from './GiftAddonNote'
import PolicyConsent from './PolicyConsent'

const SLOTS = DELIVERY_SLOTS
/** Cần tối thiểu 2 giờ chuẩn bị trước khung giờ giao */
const LEAD_HOURS = 2
/** Độ dài tối đa lời nhắn / nội dung thiệp (khớp schema đơn ở CMS) */
const MESSAGE_MAX = 250


type FormValues = {
  name: string
  phone: string
  address: string
  date: Dayjs
  slot: number
  message?: string
  note?: string
  agree?: boolean
}

type PlacedOrder = {
  code: string
  values: FormValues
  items: CartItem[]
  total: number
}

/* Đơn vừa đặt lưu trong sessionStorage của tab: tải lại trang vẫn xem được mã đơn + nút gửi Zalo */
const LAST_ORDER_KEY = 'ngoc-an:last-order'
const LAST_ORDER_TTL = 24 * 60 * 60 * 1000
type StoredOrder = Omit<PlacedOrder, 'values'> & { values: Omit<FormValues, 'date'> & { date: string }; at: number }

function saveLastOrder(o: PlacedOrder) {
  const data: StoredOrder = { ...o, values: { ...o.values, date: o.values.date.format('YYYY-MM-DD') }, at: Date.now() }
  try {
    sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(data))
  } catch {}
}

function forgetLastOrder() {
  try {
    sessionStorage.removeItem(LAST_ORDER_KEY)
  } catch {}
}

function parseLastOrder(raw: string | null): PlacedOrder | null {
  if (!raw) return null
  try {
    const s = JSON.parse(raw) as StoredOrder
    if (!s?.code || !Array.isArray(s.items) || !(Date.now() - s.at < LAST_ORDER_TTL)) return null
    const date = dayjs(s.values?.date)
    return date.isValid() ? { ...s, values: { ...s.values, date } } : null
  } catch {
    return null
  }
}

const noopSubscribe = () => () => {}
const readLastOrderRaw = () => {
  try {
    return sessionStorage.getItem(LAST_ORDER_KEY)
  } catch {
    return null
  }
}

const isSlotPast = (date: Dayjs | undefined, h: number) =>
  !!date && date.isSame(dayjs(), 'day') && dayjs().add(LEAD_HOURS, 'hour').isAfter(date.hour(h).minute(0))

const todayHasSlot = () => SLOTS.some((h) => !isSlotPast(dayjs(), h))

/** banner: đầu trang (breadcrumb + tiêu đề) – ẩn khi đã đặt thành công, chỉ còn thẻ xác nhận */
export default function CheckoutForm({ banner }: { banner?: ReactNode }) {
  const hydrated = useHydrated()
  const { items } = useCart()
  const [placed, setOrder] = useState<PlacedOrder | null>(null)
  // Server: null; client: chuỗi đã lưu (so sánh theo giá trị nên không render lặp)
  const storedRaw = useSyncExternalStore(noopSubscribe, readLastOrderRaw, () => null)
  const stored = useMemo(() => parseLastOrder(storedRaw), [storedRaw])
  // Tải lại sau khi đặt (giỏ đã trống) → hiện lại đơn vừa đặt
  const order = placed ?? (hydrated && items.length === 0 ? stored : null)

  let body: ReactNode
  if (order) body = <OrderConfirmation order={order} />
  else if (!hydrated) body = <CartSkeleton />
  else if (items.length === 0) body = <EmptyCart />
  else
    body = (
      <AntdProvider>
        <CheckoutFormInner onPlaced={setOrder} />
      </AntdProvider>
    )

  return (
    <>
      {!order && banner}
      <Section
        tone="ivory"
        fadeFrom={order ? undefined : 'cream'}
        padding={order ? 'py-8 lg:py-12' : 'pt-8 pb-16 lg:pt-12 lg:pb-26'}
      >
        <div className="container-x">{body}</div>
      </Section>
    </>
  )
}

/** Chờ tối đa phía trình duyệt (server action đã tự ngắt sau 10s khi gọi CMS) */
const SUBMIT_TIMEOUT_MS = 20000
const SUBMIT_OFFLINE = 'Hệ thống đặt hàng đang bận. Vui lòng bấm "Gửi đơn qua Zalo" để Ngọc An nhận đơn.'

function CheckoutFormInner({ onPlaced }: { onPlaced: (o: PlacedOrder) => void }) {
  const { items, count, total, clear } = useCart()
  const [form] = Form.useForm<FormValues>()
  const date = Form.useWatch('date', form)
  // Bộ đếm lời nhắn tự vẽ (showCount của antd đặt tuyệt đối, đè lên dòng hướng dẫn bên dưới)
  const messageLen = [...(Form.useWatch('message', form) ?? '')].length
  const [submitting, setSubmitting] = useState(false)
  // Khóa đồng bộ: antd kiểm tra form bất đồng bộ nên bấm nhanh nhiều lần sẽ gọi onFinish nhiều lần → chỉ cho chạy 1 lần
  const sending = useRef(false)
  // Mã chống trùng của lần đặt này (CMS trả lại đơn đã tạo nếu nhận cùng mã); đổi mã khi CMS báo lỗi dữ liệu (chưa tạo đơn)
  const orderKey = useRef<string | null>(null)

  const onFinish = async (values: FormValues) => {
    if (sending.current) return
    sending.current = true
    setSubmitting(true)
    forgetLastOrder()
    orderKey.current ??= newOrderKey()
    // Ghi đơn vào CMS (F14c). Không thu thông tin thanh toán (REQUIREMENTS mục 7).
    // Lời gọi Server Action có thể lỗi/treo phía trình duyệt (mất mạng, server biên dịch lại, trang cũ gọi action đã đổi)
    // → không để nút kẹt ở "Đang gửi…": lỗi hoặc quá SUBMIT_TIMEOUT_MS thì coi như CMS không phản hồi (gửi qua Zalo).
    // Mã chống trùng giữ nguyên nên nếu đơn vẫn tới CMS cũng không tạo 2 đơn.
    const offline: OrderResult = { ok: false, offline: true, error: SUBMIT_OFFLINE }
    let timer: ReturnType<typeof setTimeout> | undefined
    const res = await Promise.race([
      submitOrder({
        idempotencyKey: orderKey.current,
        name: values.name,
        phone: values.phone.replace(/\s/g, ''),
        address: values.address,
        date: values.date.format('YYYY-MM-DD'),
        slot: values.slot,
        message: values.message,
        note: values.note,
        items: items.map((i) => ({ slug: i.slug, qty: i.qty, ...(i.addons.length ? { addons: i.addons } : {}) })),
      }).catch(() => offline),
      new Promise<OrderResult>((resolve) => {
        timer = setTimeout(() => resolve(offline), SUBMIT_TIMEOUT_MS)
      }),
    ])
    clearTimeout(timer)
    if (!res.ok && !res.offline) {
      // Lỗi dữ liệu (giờ giao, SĐT…): giữ form để khách sửa
      toast(res.error, 'info', 5000)
      orderKey.current = null
      sending.current = false
      setSubmitting(false)
      return
    }
    // CMS không phản hồi: vẫn cho gửi đơn qua Zalo với mã tạm
    if (!res.ok) toast(res.error, 'info', 6000)
    const code = res.ok ? res.code : `NA${dayjs().format('DDMM')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
    const placed = { code, values, items, total }
    saveLastOrder(placed)
    onPlaced(placed)
    clear()
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_24rem] lg:gap-10 xl:grid-cols-[1fr_26rem]">
      <div className="card p-5 sm:p-8">
        <h2 className="font-display text-[1.4rem] font-semibold sm:text-[1.6rem]">Thông tin giao hàng</h2>
        <p className="mb-6 mt-1.5 text-[1rem] text-muted">
          {nb('Điền vài thông tin, Ngọc An sẽ gọi hoặc nhắn Zalo xác nhận đơn trước khi giao.')}
        </p>

        <Form<FormValues>
          form={form}
          layout="vertical"
          requiredMark={(label, { required }) => (
            <>
              {label}
              {required && <span className="ml-1 text-cta">*</span>}
            </>
          )}
          onFinish={onFinish}
          onFinishFailed={() => {
            if (!sending.current) setSubmitting(false)
          }}
          initialValues={{ date: todayHasSlot() ? dayjs() : dayjs().add(1, 'day') }}
          scrollToFirstError={{ behavior: 'smooth', block: 'center' }}
        >
          <Form.Item
            name="name"
            label="Họ tên người đặt"
            rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập họ tên' }]}
          >
            <Input autoComplete="name" placeholder="Ví dụ: Nguyễn Thị Lan" maxLength={80} />
          </Form.Item>

          <Form.Item
            name="phone"
            label="Số điện thoại"
            normalize={(v: string) => v?.replace(/[^\d+\s]/g, '')}
            rules={[
              { required: true, message: 'Vui lòng nhập số điện thoại' },
              {
                validator: (_, v: string) =>
                  !v || VN_PHONE_RE.test(v.replace(/\s/g, ''))
                    ? Promise.resolve()
                    : Promise.reject(new Error('Số điện thoại Việt Nam chưa đúng (10 số, ví dụ 0912 345 678)')),
              },
            ]}
          >
            <Input type="tel" autoComplete="tel" inputMode="tel" placeholder="0912 345 678" maxLength={16} />
          </Form.Item>

          <Form.Item
            name="address"
            label="Địa chỉ giao"
            rules={[
              { required: true, whitespace: true, message: 'Vui lòng nhập địa chỉ giao hàng' },
              {
                validator: (_, v?: string) =>
                  !v?.trim() || v.trim().length >= ADDRESS_MIN ? Promise.resolve() : Promise.reject(new Error(ADDRESS_SHORT_MSG)),
              },
            ]}
          >
            <Input.TextArea
              autoComplete="street-address"
              placeholder="Số nhà, đường, phường/xã, TP"
              autoSize={{ minRows: 2, maxRows: 4 }}
              maxLength={240}
            />
          </Form.Item>

          <div className="grid gap-x-4 sm:grid-cols-2">
            <Form.Item name="date" label="Ngày giao" rules={[{ required: true, message: 'Chọn ngày giao' }]}>
              <DatePicker
                className="w-full"
                format="DD/MM/YYYY"
                inputReadOnly
                allowClear={false}
                disabledDate={(d) =>
                  d.isBefore(dayjs(), 'day') ||
                  (d.isSame(dayjs(), 'day') && !todayHasSlot()) ||
                  d.isAfter(dayjs().add(60, 'day'), 'day')
                }
                onChange={() => {
                  const s = form.getFieldValue('slot')
                  if (s !== undefined) form.validateFields(['slot'])
                }}
              />
            </Form.Item>
            <Form.Item
              name="slot"
              label="Khung giờ giao"
              dependencies={['date']}
              rules={[
                { required: true, message: 'Chọn khung giờ giao' },
                ({ getFieldValue }) => ({
                  validator: (_, v?: number) =>
                    v === undefined || !isSlotPast(getFieldValue('date'), v)
                      ? Promise.resolve()
                      : Promise.reject(new Error('Khung giờ này đã qua, vui lòng chọn giờ khác')),
                }),
              ]}
            >
              <Select
                placeholder="Chọn khung giờ"
                options={SLOTS.map((h) => ({ value: h, label: slotLabel(h), disabled: isSlotPast(date, h) }))}
              />
            </Form.Item>
          </div>

          <Form.Item
            name="message"
            label="Lời nhắn / Nội dung thiệp"
            extra={
              <span className="flex items-start justify-between gap-3">
                <span>{nb('Ngọc An viết thiệp kèm hoa, giỏ quà theo đúng lời bạn gửi.')}</span>
                <span className="shrink-0 tabular-nums">
                  {messageLen} / {MESSAGE_MAX}
                </span>
              </span>
            }
          >
            <Input.TextArea
              placeholder="Ví dụ: Chúc mẹ sinh nhật thật nhiều sức khỏe, luôn bình an!"
              autoSize={{ minRows: 3, maxRows: 6 }}
              maxLength={MESSAGE_MAX}
            />
          </Form.Item>

          <Form.Item name="note" label="Ghi chú thêm">
            <Input.TextArea placeholder="Ví dụ: gọi trước 15 phút, giao cổng sau…" autoSize={{ minRows: 2, maxRows: 4 }} maxLength={200} />
          </Form.Item>

          <PolicyConsent />

          <button
            type="submit"
            className="btn btn-primary mt-2 w-full text-[1rem]!"
            aria-busy={submitting}
            aria-disabled={submitting}
            // "Đang gửi…" ngay lần bấm đầu (trước khi antd kiểm tra xong); form lỗi → onFinishFailed mở lại.
            // KHÔNG dùng thuộc tính disabled: setState trong onClick render lại trước khi trình duyệt gửi form,
            // nút bị disabled lúc đó thì trình duyệt hủy luôn lần gửi (kẹt mãi ở "Đang gửi…"). Bấm lại khi đang gửi → chặn bằng preventDefault.
            onClick={(e) => {
              if (submitting) e.preventDefault()
              else setSubmitting(true)
            }}
          >
            {submitting ? 'Đang gửi…' : `Đặt hàng · ${formatPrice(total)}`}
          </button>
          <p className="mt-4 flex items-start gap-2 text-[0.9375rem] leading-relaxed text-muted">
            <IconShield className="mt-0.5 h-4 w-4 shrink-0 text-earth" />
            {nb('Không cần nhập thẻ hay thanh toán online. Phí giao hàng và thời gian giao được xác nhận qua điện thoại/Zalo.')}
          </p>
        </Form>
      </div>

      <OrderSummary items={items} count={count} total={total} />
    </div>
  )
}

function OrderSummary({ items, count, total }: { items: CartItem[]; count: number; total: number }) {
  return (
    <aside className="card p-5 sm:p-6 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]" aria-label="Đơn hàng của bạn">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-[1.25rem] font-semibold">Đơn hàng ({count})</h2>
        <Link href="/gio-hang" className="text-[0.875rem] font-semibold text-terracotta-deep hover:underline">
          Sửa giỏ
        </Link>
      </div>
      <ul className="mt-4 max-h-[22rem] space-y-3 overflow-y-auto pr-1">
        {items.map(({ product: p, qty, lineTotal, key, addons }) => (
          <li key={key} className="flex items-center gap-3">
            <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-cream">
              <Image src={p.images[0]} alt="" fill sizes="56px" className="object-cover" style={imageCropStyle(p)} />
              <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-earth px-1 text-[0.8125rem] font-bold text-ivory">
                {qty}
              </span>
            </span>
            <span className="min-w-0 flex-1 text-[0.9375rem] font-medium leading-snug text-earth-deep">
              {p.name}
              <GiftAddonNote addons={addons} className="font-normal" />
            </span>
            <span className="text-[0.9375rem] font-semibold text-earth-deep">{formatPrice(lineTotal)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex items-baseline justify-between border-t border-line pt-5">
        <span className="font-semibold text-earth-deep">Tổng tham khảo</span>
        <span className="text-[1.4rem] font-bold text-earth-deep">{formatPrice(total)}</span>
      </div>
      <p className="mt-1 text-right text-[0.8125rem] text-muted">Chưa gồm phí giao hàng</p>
    </aside>
  )
}

function buildSummary(o: PlacedOrder) {
  const v = o.values
  const lines = [
    `ĐƠN HÀNG ${o.code} – ${siteConfig.name}`,
    ...o.items.map((i) => `• ${i.product.name}${giftAddonText(i.addons)} x${i.qty} = ${formatPrice(i.lineTotal)}`),
    `Tổng tham khảo: ${formatPrice(o.total)}`,
    `Người đặt: ${v.name} – ${v.phone}`,
    `Giao đến: ${v.address}`,
    `Thời gian: ${v.date.format('DD/MM/YYYY')}, ${slotLabel(v.slot)}`,
  ]
  if (v.message) lines.push(`Lời nhắn/thiệp: ${v.message}`)
  if (v.note) lines.push(`Ghi chú: ${v.note}`)
  return lines.join('\n')
}

function OrderConfirmation({ order }: { order: PlacedOrder }) {
  const v = order.values
  const summary = buildSummary(order)
  const count = order.items.reduce((n, i) => n + i.qty, 0)
  const ref = useRef<HTMLDivElement>(null)

  // Banner đã ẩn → đưa thẻ xác nhận lên đầu khung nhìn, không cần cuộn thêm
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ref.current?.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' })
  }, [])

  const sendZalo = async () => {
    try {
      await navigator.clipboard.writeText(summary)
      toast('Đã sao chép đơn hàng – dán vào khung chat Zalo để gửi Ngọc An.', 'success', 4500)
    } catch {
      toast('Hãy chụp màn hình đơn hàng và gửi qua Zalo cho Ngọc An.', 'info', 4500)
    }
    window.open(siteConfig.links.zalo, '_blank', 'noopener,noreferrer')
  }

  return (
    <div ref={ref} className="mx-auto max-w-[64rem] scroll-mt-[calc(var(--header-h)+1.5rem)]">
      {/* Gọn trong 1 màn hình: desktop 2 cột (xác nhận + nút | món + thông tin giao) */}
      <div className="card grid overflow-hidden lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div className="flex flex-col items-center justify-center bg-cream px-6 py-7 text-center sm:px-8">
          <span className="hero-in flex h-14 w-14 items-center justify-center rounded-full bg-earth text-ivory shadow-[var(--shadow-soft)]">
            <IconCheck className="h-7 w-7" />
          </span>
          <h2 className="hero-in mt-4 font-display text-[1.6rem] font-semibold sm:text-[1.8rem]">Đã ghi nhận đơn hàng!</h2>
          <p className="mt-1.5 text-muted">{nb(`Cảm ơn ${v.name}. Bấm “Gửi đơn qua Zalo” để Ngọc An nhận đơn và xác nhận phí giao sớm nhất.`)}</p>
          <p className="mt-3 rounded-full bg-ivory px-4 py-1.5 text-[0.9rem] font-semibold tracking-wide text-earth-deep ring-1 ring-line">
            Mã đơn: {order.code}
          </p>
          <div className="mt-5 grid w-full gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
            <button type="button" onClick={sendZalo} className="btn bg-[#0068FF] text-white [--zalo-text:#0068FF] hover:bg-[#0052CC]">
              <IconZalo className="h-6 w-6" /> Gửi đơn qua Zalo
            </button>
            <a href={siteConfig.links.tel} className="btn btn-outline">
              <IconPhone className="h-5 w-5" /> Gọi {siteConfig.contact.phoneDisplay}
            </a>
          </div>
          <p className="mt-3 text-[0.8125rem] text-muted">{nb('Ngọc An xác nhận đơn qua điện thoại hoặc Zalo trước khi giao.')}</p>
          <div className="mt-3 grid w-full grid-cols-2 gap-2.5">
            <Link href="/san-pham" className="btn btn-ghost px-3 text-[0.9375rem]">
              Tiếp tục mua sắm
            </Link>
            <Link href="/" className="btn btn-ghost px-3 text-[0.9375rem]">
              Về trang chủ
            </Link>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4 px-6 py-6 sm:px-8">
          <div>
            <p className="text-[0.8125rem] font-semibold uppercase tracking-[0.12em] text-terracotta-deep">Đơn hàng · {count} món</p>
            {/* Nhiều món thì cuộn trong khung, thẻ vẫn vừa 1 màn hình */}
            <ul className="mt-1 max-h-[13.5rem] divide-y divide-line overflow-y-auto pr-1">
              {order.items.map((i) => (
                <li key={i.key} className="flex justify-between gap-4 py-2">
                  <span className="min-w-0 text-earth-deep">
                    {i.product.name} <span className="text-muted">× {i.qty}</span>
                    <GiftAddonNote addons={i.addons} />
                  </span>
                  <span className="shrink-0 font-semibold text-earth-deep tabular-nums">{formatPrice(i.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-1 flex items-baseline justify-between border-t border-line pt-3">
              <span className="font-semibold">Tổng tham khảo</span>
              <span className="text-[1.3rem] font-bold text-earth-deep tabular-nums">{formatPrice(order.total)}</span>
            </div>
          </div>
          <dl className="grid gap-3 rounded-xl bg-cream/70 p-4 text-[0.92rem] sm:grid-cols-2">
            <Row k="Giao đến" v={v.address} wide />
            <Row k="Ngày giao" v={v.date.format('DD/MM/YYYY')} />
            <Row k="Khung giờ" v={slotLabel(v.slot)} />
            {v.message && <Row k="Lời nhắn / thiệp" v={v.message} wide />}
            {v.note && <Row k="Ghi chú" v={v.note} wide />}
          </dl>
        </div>
      </div>
    </div>
  )
}

function Row({ k, v, wide }: { k: string; v: string; wide?: boolean }) {
  return (
    <div className={wide ? 'sm:col-span-2' : undefined}>
      <dt className="text-[0.8125rem] font-semibold uppercase tracking-[0.12em] text-terracotta-deep">{k}</dt>
      <dd className="mt-0.5 whitespace-pre-line text-earth-deep">{v}</dd>
    </div>
  )
}

/** Mã chống trùng ngẫu nhiên cho 1 lần đặt (randomUUID cần https/localhost → có dự phòng) */
function newOrderKey() {
  const c = globalThis.crypto
  return c?.randomUUID ? c.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
}
