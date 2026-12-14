'use client'

import { useRef, useState, type ComponentProps } from 'react'
import { Icon } from './Icon'

/** "2026-12-14" → "14/12/2026" */
const toVN = (iso: string) => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split('-').reverse().join('/') : '')

/** "14/12/2026" → "2026-12-14" nếu là ngày có thật, ngược lại null */
function fromVN(text: string): string | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text)
  if (!m) return null
  const [, d, mo, y] = m
  const t = new Date(Date.UTC(+y, +mo - 1, +d))
  return t.getUTCFullYear() === +y && t.getUTCMonth() === +mo - 1 && t.getUTCDate() === +d ? `${y}-${mo}-${d}` : null
}

/** Gõ số → tự chèn "/" thành dd/mm/yyyy */
const mask = (raw: string) => {
  const n = raw.replace(/\D/g, '').slice(0, 8)
  return [n.slice(0, 2), n.slice(2, 4), n.slice(4)].filter(Boolean).join('/')
}

/**
 * Ô ngày hiện kiểu Việt Nam dd/mm/yyyy (ô `type="date"` của trình duyệt hiện theo ngôn ngữ máy, vd. mm/dd/yyyy).
 * Gõ số (tự chèn "/") hoặc bấm biểu tượng lịch để chọn. Giá trị trao đổi dạng ISO "YYYY-MM-DD"; `name` → kèm ô ẩn để gửi form.
 * Ngày sai (vd. 31/02/2026) → viền đỏ, không đổi giá trị.
 */
export function DateInput({
  value,
  onValue,
  name,
  min,
  max,
  className = '',
  'aria-invalid': ariaInvalid,
  ...rest
}: {
  value: string
  onValue: (iso: string) => void
  name?: string
  min?: string
  max?: string
} & Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'type' | 'name' | 'min' | 'max'>) {
  const [text, setText] = useState(toVN(value))
  const [bad, setBad] = useState(false)
  // Giá trị đổi từ ngoài (chọn trên lịch, xóa lọc) → cập nhật chữ
  const [last, setLast] = useState(value)
  if (last !== value) {
    setLast(value)
    setText(toVN(value))
    setBad(false)
  }
  const picker = useRef<HTMLInputElement>(null)

  const commit = (t: string, final: boolean) => {
    if (!t) {
      setBad(false)
      if (value) onValue('')
      return
    }
    const iso = fromVN(t)
    const out = iso && ((min && iso < min) || (max && iso > max))
    if (iso && !out) {
      setBad(false)
      if (iso !== value) onValue(iso)
    } else if (final || t.length === 10) setBad(true)
  }

  const openPicker = () => {
    const el = picker.current
    if (!el) return
    try {
      el.showPicker()
    } catch {
      el.focus()
      el.click()
    }
  }

  return (
    <div className={`relative ${className}`}>
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="dd/mm/yyyy"
        maxLength={10}
        value={text}
        onChange={(e) => {
          const t = mask(e.target.value)
          setText(t)
          commit(t, false)
        }}
        onBlur={() => commit(text, true)}
        aria-invalid={bad || ariaInvalid ? true : undefined}
        className="control pr-12 tabular-nums"
        {...rest}
      />
      <button
        type="button"
        onClick={openPicker}
        aria-label="Chọn ngày trên lịch"
        className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-[10px] text-muted hover:text-earth-deep"
      >
        <Icon name="calendar" size={18} />
      </button>
      {/* Lịch của trình duyệt: nằm dưới nút (để lịch mở đúng chỗ), không nhận chuột/bàn phím */}
      <input
        ref={picker}
        type="date"
        tabIndex={-1}
        aria-hidden="true"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onValue(e.target.value)}
        className="pointer-events-none absolute right-0 bottom-0 h-px w-11 opacity-0"
      />
      {name && <input type="hidden" name={name} value={value} />}
    </div>
  )
}
