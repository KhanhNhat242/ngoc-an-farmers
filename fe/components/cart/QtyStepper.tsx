'use client'

import { cx } from '@/lib/format'
import { IconMinus, IconPlus } from '@/components/common/Icons'

export default function QtyStepper({
  value,
  onChange,
  label,
  min = 1,
  max = 99,
  size = 'md',
}: {
  value: number
  onChange: (v: number) => void
  label: string
  min?: number
  max?: number
  size?: 'md' | 'lg'
}) {
  const btn = cx(
    'flex items-center justify-center rounded-full text-earth-deep transition-[background-color,transform] duration-200 hover:bg-sand/40 active:scale-90 disabled:cursor-not-allowed disabled:opacity-35 disabled:active:scale-100',
    size === 'lg' ? 'h-12 w-12' : 'h-11 w-11',
  )
  return (
    <div
      className={cx(
        // viền nâu đất ≥ 3:1 (REQUIREMENTS 9.1)
        'inline-flex items-center rounded-full border border-earth bg-ivory p-0.5',
        size === 'lg' ? 'h-[3.25rem]' : 'h-12',
      )}
      role="group"
      aria-label={label}
    >
      {/* đọc số lượng mới cho trình đọc màn hình */}
      <span className="sr-only" aria-live="polite">{`Số lượng ${value}`}</span>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Giảm số lượng">
        <IconMinus className="h-4 w-4" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        onChange={(e) => {
          const n = Number(e.target.value)
          if (Number.isFinite(n)) onChange(Math.max(min, Math.min(max, Math.round(n))))
        }}
        className="w-10 appearance-none bg-transparent text-center text-[1.0625rem] font-semibold text-earth-deep outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [-moz-appearance:textfield]"
        aria-label="Số lượng"
      />
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Tăng số lượng">
        <IconPlus className="h-4 w-4" />
      </button>
    </div>
  )
}
