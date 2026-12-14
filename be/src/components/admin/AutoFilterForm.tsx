'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { DateInput } from '@/components/ui/DateInput'

/**
 * Form lọc danh sách tự áp dụng (QA 13/12: phải bấm "Lọc" mới đổi): chọn ô chọn/ô tick → lọc ngay;
 * gõ chữ → lọc sau khi ngừng gõ 450 ms. Chuyển trang phía client (router.replace, giữ vị trí cuộn), bỏ tham số rỗng khỏi URL;
 * không có JS thì vẫn là form GET thường. Enter trong ô tìm vẫn lọc ngay.
 */
export function AutoFilterForm({ action, className, children }: { action: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLFormElement>(null)
  const router = useRouter()
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  // URL đổi từ ngoài (Xóa lọc, Quay lại) → đưa ô nhập về đúng URL; bỏ qua ô đang gõ để không mất chữ/con trỏ
  const params = useSearchParams()
  useEffect(() => {
    const form = ref.current
    if (!form) return
    for (const el of Array.from(form.elements)) {
      if (el === document.activeElement || el.closest('[data-no-auto]')) continue
      if (el instanceof HTMLSelectElement && el.name) el.value = params.get(el.name) ?? el.options[0]?.value ?? ''
      else if (el instanceof HTMLInputElement && el.name && el.type !== 'hidden') {
        if (el.type === 'checkbox') el.checked = params.get(el.name) === el.value
        else el.value = params.get(el.name) ?? ''
      }
    }
  }, [params])
  const submit = () => {
    window.clearTimeout(timer.current)
    ref.current?.requestSubmit()
  }
  return (
    <form
      ref={ref}
      action={action}
      role="search"
      className={className}
      onSubmit={(e) => {
        e.preventDefault()
        window.clearTimeout(timer.current)
        const q = new URLSearchParams()
        for (const [k, v] of new FormData(e.currentTarget)) if (typeof v === 'string' && v.trim()) q.set(k, v.trim())
        const qs = q.toString()
        router.replace(qs ? `${action}?${qs}` : action, { scroll: false })
      }}
      onChange={(e) => {
        const t = e.target as unknown as HTMLInputElement
        // Ô chữ: chờ ngừng gõ (sự kiện change của React bắn theo từng phím); ô ngày tự gửi qua FilterDate
        if (t.closest('[data-no-auto]')) return
        if (t.tagName === 'INPUT' && (t.type === 'text' || t.type === 'search')) {
          window.clearTimeout(timer.current)
          timer.current = window.setTimeout(submit, 450)
        } else submit()
      }}
    >
      {children}
    </form>
  )
}

/** Ô ngày dd/mm/yyyy trong AutoFilterForm: chọn/gõ đủ ngày hợp lệ (hoặc xóa trắng) → lọc ngay */
export function FilterDate({ name, defaultValue, label }: { name: string; defaultValue?: string; label: string }) {
  const [value, setValue] = useState(defaultValue ?? '')
  // URL đổi từ ngoài (Xóa lọc) → theo URL
  const [last, setLast] = useState(defaultValue ?? '')
  if (last !== (defaultValue ?? '')) {
    setLast(defaultValue ?? '')
    setValue(defaultValue ?? '')
  }
  const ref = useRef<HTMLDivElement>(null)
  const onValue = (v: string) => {
    // Cập nhật ô ẩn trước rồi mới gửi form
    flushSync(() => setValue(v))
    ref.current?.closest('form')?.requestSubmit()
  }
  return (
    <div ref={ref} data-no-auto="">
      <DateInput name={name} value={value} onValue={onValue} aria-label={label} />
    </div>
  )
}
