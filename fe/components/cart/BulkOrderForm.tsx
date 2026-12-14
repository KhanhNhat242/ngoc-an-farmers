'use client'

import { Checkbox, DatePicker, Form, Input } from 'antd'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import { useState } from 'react'
import { POLICY } from '@/config/policy'
import { siteConfig } from '@/config/site'
import { useHydrated } from '@/lib/cart'
import { nb, VN_PHONE_RE } from '@/lib/format'
import { toast } from '@/lib/toast'
import AntdProvider from '@/components/providers/AntdProvider'
import PolicyConsent from './PolicyConsent'
import { IconCheck, IconPhone, IconZalo } from '@/components/common/Icons'

/**
 * F13 – Báo giá quà tặng doanh nghiệp / đặt số lượng lớn (khách gửi mẫu 09/12/2026).
 * Demo: không gửi về server. "Soạn yêu cầu báo giá" → tóm tắt yêu cầu + gửi qua Zalo / gọi.
 * Không tự tính giá, chiết khấu, phí giao (REQUIREMENTS 14.11).
 */

type Values = {
  company: string
  contact: string
  phone: string
  budget?: string
  items: string
  date?: Dayjs
  vat?: boolean
  multiPoint?: boolean
  agree?: boolean
}

/** Đơn lớn đặt trước tối thiểu N ngày (14.2) → ngày cần hàng sớm nhất */
const earliestDate = () => dayjs().add(POLICY.customLeadDays, 'day').startOf('day')

export default function BulkOrderForm({ titleId }: { titleId: string }) {
  const hydrated = useHydrated()
  const [sent, setSent] = useState<Values | null>(null)
  const [draft, setDraft] = useState<Values | undefined>()

  return (
    <div className="card p-5 sm:p-8 lg:p-10">
      <h2 id={titleId} className="text-center text-[1.5rem] font-semibold leading-tight sm:text-[1.875rem]">
        {nb('Báo giá quà tặng doanh nghiệp')}
      </h2>
      <p className="mx-auto mt-2 max-w-[38rem] text-center text-[1rem] leading-relaxed text-muted">
        {nb('Xuất hóa đơn VAT, chiết khấu theo số lượng, giao đa điểm theo danh sách.')}
      </p>

      <div className="mt-6">
        {sent ? (
          <QuoteSummary
            values={sent}
            onEdit={() => {
              setDraft(sent)
              setSent(null)
            }}
          />
        ) : !hydrated ? (
          // antd chỉ render sau hydrate (AGENTS §9 – antd + cacheComponents)
          <div className="h-[22rem] animate-pulse rounded-xl bg-cream/60" aria-busy="true" aria-label="Đang tải form báo giá" />
        ) : (
          <AntdProvider>
            <QuoteForm initial={draft} onDone={setSent} />
          </AntdProvider>
        )}
      </div>
    </div>
  )
}

function QuoteForm({ initial, onDone }: { initial?: Values; onDone: (v: Values) => void }) {
  return (
    <Form<Values>
      layout="vertical"
      // Nhãn hiện thường trực (QA 13/12: chỉ có placeholder, gõ vào là mất gợi ý); * = bắt buộc, giống form đặt hàng
      requiredMark={(label, { required }) => (
        <>
          {label}
          {required && <span className="ml-1 text-cta">*</span>}
        </>
      )}
      initialValues={initial}
      onFinish={onDone}
      scrollToFirstError={{ behavior: 'smooth', block: 'center' }}
    >
      <div className="grid gap-x-5 sm:grid-cols-2">
        <Form.Item name="company" label="Tên công ty / tổ chức" rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập tên công ty / tổ chức' }]}>
          <Input placeholder="Ví dụ: Công ty ABC" autoComplete="organization" maxLength={160} />
        </Form.Item>
        <Form.Item name="contact" label="Người liên hệ" rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập người liên hệ' }]}>
          <Input placeholder="Ví dụ: Nguyễn Thị Lan" autoComplete="name" maxLength={80} />
        </Form.Item>
        <Form.Item
          name="phone"
          label="Số điện thoại / Zalo"
          normalize={(v?: string) => v?.replace(/[^\d+\s]/g, '')}
          rules={[
            { required: true, message: 'Vui lòng nhập số điện thoại / Zalo' },
            {
              validator: (_, v?: string) =>
                !v || VN_PHONE_RE.test(v.replace(/\s/g, ''))
                  ? Promise.resolve()
                  : Promise.reject(new Error('Số điện thoại Việt Nam chưa đúng (10 số, ví dụ 0912 345 678)')),
            },
          ]}
        >
          <Input type="tel" placeholder="0912 345 678" autoComplete="tel" inputMode="tel" maxLength={16} />
        </Form.Item>
        <Form.Item name="budget" label="Ngân sách dự kiến">
          <Input placeholder="Theo phần hoặc tổng đơn" maxLength={80} />
        </Form.Item>
      </div>

      <Form.Item name="items" label="Sản phẩm, số lượng" rules={[{ required: true, whitespace: true, message: 'Vui lòng ghi sản phẩm và số lượng' }]}>
        <Input.TextArea
          placeholder="Ví dụ: 50 giỏ quà trái cây Tết"
          autoSize={{ minRows: 3, maxRows: 8 }}
          maxLength={1000}
        />
      </Form.Item>

      <div className="grid items-start gap-x-5 sm:grid-cols-2">
        <Form.Item
          name="date"
          label="Ngày cần hàng"
          // Bộ chọn chỉ cho chọn ngày hợp lệ; kiểm thêm phòng giá trị lạ (QA 13/12: ngày rác bị bỏ qua khi soạn)
          rules={[
            {
              validator: (_, v?: Dayjs | null) =>
                !v
                  ? Promise.resolve()
                  : !dayjs.isDayjs(v) || !v.isValid()
                    ? Promise.reject(new Error('Ngày không hợp lệ, vui lòng chọn lại trên lịch'))
                    : v.isBefore(earliestDate(), 'day')
                      ? Promise.reject(new Error(`Đơn số lượng lớn cần đặt trước tối thiểu ${POLICY.customLeadDays} ngày`))
                      : Promise.resolve(),
            },
          ]}
          extra={`Đơn số lượng lớn cần đặt trước tối thiểu ${POLICY.customLeadDays} ngày.`}>
          <DatePicker
            placeholder="Chọn ngày (dd/mm/yyyy)"
            className="w-full"
            format="DD/MM/YYYY"
            inputReadOnly
            disabledDate={(d) => d.isBefore(earliestDate(), 'day') || d.isAfter(dayjs().add(180, 'day'), 'day')}
          />
        </Form.Item>
        <div className="mb-5 flex flex-wrap gap-x-6 sm:mt-[1.875rem]">
          <Form.Item name="vat" valuePropName="checked" noStyle>
            <Checkbox className="min-h-11 items-center!">Xuất hóa đơn VAT</Checkbox>
          </Form.Item>
          <Form.Item name="multiPoint" valuePropName="checked" noStyle>
            <Checkbox className="min-h-11 items-center!">Giao đa điểm</Checkbox>
          </Form.Item>
        </div>
      </div>

      <PolicyConsent />

      <button type="submit" className="btn btn-primary w-full text-[1rem]!">
        Soạn yêu cầu báo giá
      </button>
    </Form>
  )
}

function buildMessage(v: Values) {
  const lines = [
    `YÊU CẦU BÁO GIÁ QUÀ TẶNG DOANH NGHIỆP – ${siteConfig.name}`,
    `Công ty / tổ chức: ${v.company}`,
    `Người liên hệ: ${v.contact} – ${v.phone}`,
  ]
  if (v.budget) lines.push(`Ngân sách dự kiến: ${v.budget}`)
  lines.push(`Sản phẩm, số lượng: ${v.items}`)
  if (v.date) lines.push(`Ngày cần hàng: ${v.date.format('DD/MM/YYYY')}`)
  const extras = [v.vat && 'Xuất hóa đơn VAT', v.multiPoint && 'Giao đa điểm'].filter(Boolean)
  if (extras.length) lines.push(`Yêu cầu thêm: ${extras.join(', ')}`)
  return lines.join('\n')
}

function QuoteSummary({ values, onEdit }: { values: Values; onEdit: () => void }) {
  const message = buildMessage(values)

  const sendZalo = async () => {
    try {
      await navigator.clipboard.writeText(message)
      toast('Đã sao chép yêu cầu – dán vào khung chat Zalo để gửi Ngọc An.', 'success', 4500)
    } catch {
      toast('Hãy chụp màn hình yêu cầu và gửi qua Zalo cho Ngọc An.', 'info', 4500)
    }
    window.open(siteConfig.links.zalo, '_blank', 'noopener,noreferrer')
  }

  return (
    <div>
      <p className="flex items-start gap-3 text-earth-deep">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-earth text-ivory">
          <IconCheck className="h-4 w-4" />
        </span>
        <span className="leading-relaxed">
          {nb('Đã soạn xong yêu cầu. Gửi qua Zalo hoặc gọi để Ngọc An báo giá, chiết khấu và phí giao. Đơn chỉ được xác nhận khi Ngọc An phản hồi.')}
        </span>
      </p>
      <pre className="mt-5 whitespace-pre-wrap rounded-xl bg-cream p-5 font-sans text-[0.9375rem] leading-relaxed text-earth-deep">
        {message}
      </pre>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <button type="button" onClick={sendZalo} className="btn btn-primary [--zalo-text:var(--color-cta)] hover:[--zalo-text:var(--color-cta-hover)]">
          <IconZalo className="h-6 w-6" /> Gửi qua Zalo
        </button>
        <a href={siteConfig.links.tel} className="btn btn-outline">
          <IconPhone className="h-5 w-5" /> Gọi {siteConfig.contact.phoneDisplay}
        </a>
        <button type="button" onClick={onEdit} className="btn btn-ghost">
          Sửa yêu cầu
        </button>
      </div>
    </div>
  )
}
