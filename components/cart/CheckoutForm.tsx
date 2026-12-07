'use client'

import { DatePicker, Form, Input, Select } from 'antd'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import Image from 'next/image'
import { imageCropStyle } from '@/data/products'
import Link from 'next/link'
import { useState } from 'react'
import { siteConfig } from '@/config/site'
import { useCart, useHydrated, type CartItem } from '@/lib/cart'
import { formatPrice, nb } from '@/lib/format'
import { toast } from '@/lib/toast'
import AntdProvider from '@/components/providers/AntdProvider'
import { IconCheck, IconPhone, IconShield, IconZalo } from '@/components/common/Icons'
import { CartSkeleton, EmptyCart } from './CartView'

/** Khung giờ giao – giờ bắt đầu (24h) */
const SLOTS = [8, 10, 12, 14, 16, 18] as const
const slotLabel = (h: number) => `${String(h).padStart(2, '0')}:00 – ${String(h + 2).padStart(2, '0')}:00`
/** Cần tối thiểu 2 giờ chuẩn bị trước khung giờ giao */
const LEAD_HOURS = 2

const PHONE_RE = /^(0|\+84)(3|5|7|8|9)\d{8}$/

type FormValues = {
  name: string
  phone: string
  address: string
  date: Dayjs
  slot: number
  message?: string
  note?: string
}

type PlacedOrder = {
  code: string
  values: FormValues
  items: CartItem[]
  total: number
}

const isSlotPast = (date: Dayjs | undefined, h: number) =>
  !!date && date.isSame(dayjs(), 'day') && dayjs().add(LEAD_HOURS, 'hour').isAfter(date.hour(h).minute(0))

const todayHasSlot = () => SLOTS.some((h) => !isSlotPast(dayjs(), h))

export default function CheckoutForm() {
  const hydrated = useHydrated()
  const { items } = useCart()
  const [order, setOrder] = useState<PlacedOrder | null>(null)

  if (order) return <OrderConfirmation order={order} />
  if (!hydrated) return <CartSkeleton />
  if (items.length === 0) return <EmptyCart />
  return (
    <AntdProvider>
      <CheckoutFormInner onPlaced={setOrder} />
    </AntdProvider>
  )
}

function CheckoutFormInner({ onPlaced }: { onPlaced: (o: PlacedOrder) => void }) {
  const { items, count, total, clear } = useCart()
  const [form] = Form.useForm<FormValues>()
  const date = Form.useWatch('date', form)
  const [submitting, setSubmitting] = useState(false)

  const onFinish = (values: FormValues) => {
    setSubmitting(true)
    // Demo: không gửi về server, không thu thông tin thanh toán (REQUIREMENTS mục 7)
    const code = `NA${dayjs().format('DDMM')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
    onPlaced({ code, values, items, total })
    clear()
    window.scrollTo({ top: 0, behavior: 'smooth' })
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
          onFinishFailed={() => setSubmitting(false)}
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
                  !v || PHONE_RE.test(v.replace(/\s/g, ''))
                    ? Promise.resolve()
                    : Promise.reject(new Error('Số điện thoại Việt Nam chưa đúng (10 số, ví dụ 0912 345 678)')),
              },
            ]}
          >
            <Input autoComplete="tel" inputMode="tel" placeholder="0912 345 678" maxLength={16} />
          </Form.Item>

          <Form.Item
            name="address"
            label="Địa chỉ giao"
            rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập địa chỉ giao hàng' }]}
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
            extra="Ngọc An viết thiệp kèm hoa, giỏ quà theo đúng lời bạn gửi."
          >
            <Input.TextArea
              placeholder="Ví dụ: Chúc mẹ sinh nhật thật nhiều sức khỏe, luôn bình an!"
              autoSize={{ minRows: 3, maxRows: 6 }}
              maxLength={250}
              showCount
            />
          </Form.Item>

          <Form.Item name="note" label="Ghi chú thêm">
            <Input.TextArea placeholder="Ví dụ: gọi trước 15 phút, giao cổng sau…" autoSize={{ minRows: 2, maxRows: 4 }} maxLength={200} />
          </Form.Item>

          <button type="submit" className="btn btn-primary mt-2 w-full text-[1rem]!" disabled={submitting}>
            Đặt hàng · {formatPrice(total)}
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
    <aside className="card p-5 sm:p-6 lg:sticky lg:top-24" aria-label="Đơn hàng của bạn">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-[1.25rem] font-semibold">Đơn hàng ({count})</h2>
        <Link href="/gio-hang" className="text-[0.875rem] font-semibold text-terracotta-deep hover:underline">
          Sửa giỏ
        </Link>
      </div>
      <ul className="mt-4 max-h-[22rem] space-y-3 overflow-y-auto pr-1">
        {items.map(({ product: p, qty, lineTotal, slug }) => (
          <li key={slug} className="flex items-center gap-3">
            <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-cream">
              <Image src={p.images[0]} alt="" fill sizes="56px" className="object-cover" style={imageCropStyle(p)} />
              <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-earth px-1 text-[0.8125rem] font-bold text-ivory">
                {qty}
              </span>
            </span>
            <span className="min-w-0 flex-1 text-[0.9375rem] font-medium leading-snug text-earth-deep">{p.name}</span>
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
    ...o.items.map((i) => `• ${i.product.name} x${i.qty} = ${formatPrice(i.lineTotal)}`),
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
    <div className="mx-auto max-w-[46rem]">
      <div className="card overflow-hidden">
        <div className="bg-cream px-6 py-9 text-center sm:px-10">
          <span className="hero-in mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-earth text-ivory shadow-[var(--shadow-soft)]">
            <IconCheck className="h-8 w-8" />
          </span>
          <h2 className="hero-in mt-5 font-display text-[1.7rem] font-semibold sm:text-[2rem]">Đã ghi nhận đơn hàng!</h2>
          <p className="mx-auto mt-2 max-w-[30rem] text-muted">
            {nb(`Cảm ơn ${v.name}. Bấm “Gửi đơn qua Zalo” để Ngọc An nhận đơn và xác nhận phí giao sớm nhất.`)}
          </p>
          <p className="mt-4 inline-block rounded-full bg-ivory px-4 py-1.5 text-[0.9rem] font-semibold tracking-wide text-earth-deep ring-1 ring-line">
            Mã đơn: {order.code}
          </p>
        </div>

        <div className="space-y-5 px-6 py-7 sm:px-10">
          <ul className="divide-y divide-line">
            {order.items.map((i) => (
              <li key={i.slug} className="flex justify-between gap-4 py-2.5 text-[1rem]">
                <span className="text-earth-deep">
                  {i.product.name} <span className="text-muted">× {i.qty}</span>
                </span>
                <span className="font-semibold text-earth-deep">{formatPrice(i.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-baseline justify-between border-t border-line pt-4">
            <span className="font-semibold">Tổng tham khảo</span>
            <span className="text-[1.35rem] font-bold text-earth-deep">{formatPrice(order.total)}</span>
          </div>
          <dl className="grid gap-4 rounded-xl bg-cream/70 p-5 text-[0.92rem] sm:grid-cols-2">
            <Row k="Giao đến" v={v.address} wide />
            <Row k="Ngày giao" v={v.date.format('DD/MM/YYYY')} />
            <Row k="Khung giờ" v={slotLabel(v.slot)} />
            {v.message && <Row k="Lời nhắn / thiệp" v={v.message} wide />}
            {v.note && <Row k="Ghi chú" v={v.note} wide />}
          </dl>

          <div className="grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={sendZalo} className="btn bg-[#0068FF] text-white [--zalo-text:#0068FF] hover:bg-[#0052CC]">
              <IconZalo className="h-6 w-6" /> Gửi đơn qua Zalo
            </button>
            <a href={siteConfig.links.tel} className="btn btn-outline">
              <IconPhone className="h-5 w-5" /> Gọi {siteConfig.contact.phoneDisplay}
            </a>
          </div>
          <p className="text-center text-[0.9375rem] text-muted">
            <Link href="/san-pham" className="font-semibold text-terracotta-deep hover:underline">
              Tiếp tục mua sắm
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

function Row({ k, v, wide }: { k: string; v: string; wide?: boolean }) {
  return (
    <div className={wide ? 'sm:col-span-2' : undefined}>
      <dt className="text-[0.8125rem] font-semibold uppercase tracking-[0.12em] text-terracotta-deep">{k}</dt>
      <dd className="mt-1 whitespace-pre-line text-earth-deep">{v}</dd>
    </div>
  )
}
