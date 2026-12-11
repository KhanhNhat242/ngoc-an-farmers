'use client'

import { useId, type ComponentProps, type ReactNode } from 'react'

/** Ô nhập có nhãn, gợi ý, lỗi (lỗi lấy từ fieldErrors của service). Dùng trong form client. */
export function Field({
  label,
  hint,
  error,
  required,
  children,
  className = '',
}: {
  label: ReactNode
  hint?: ReactNode
  error?: string
  required?: boolean
  children: (props: { id: string; 'aria-invalid'?: true; 'aria-describedby'?: string }) => ReactNode
  className?: string
}) {
  const id = useId()
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm font-semibold text-earth-deep">
        {label}
        {required && <span className="ml-0.5 text-vermilion" aria-hidden="true">*</span>}
      </label>
      {children({ id, ...(error ? { 'aria-invalid': true as const } : {}), 'aria-describedby': describedBy })}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-[0.8125rem] leading-snug text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} role="alert" className="text-[0.8125rem] font-medium leading-snug text-rose-deep">
          {error}
        </p>
      )}
    </div>
  )
}

export function TextField({
  label,
  hint,
  error,
  required,
  className,
  value,
  onValue,
  ...rest
}: { label: ReactNode; hint?: ReactNode; error?: string; required?: boolean; className?: string; value: string | number | undefined; onValue: (v: string) => void } & Omit<ComponentProps<'input'>, 'value' | 'onChange'>) {
  return (
    <Field label={label} hint={hint} error={error} required={required} className={className}>
      {(p) => <input className="control" value={value ?? ''} onChange={(e) => onValue(e.target.value)} {...p} {...rest} />}
    </Field>
  )
}

export function TextAreaField({
  label,
  hint,
  error,
  required,
  className,
  value,
  onValue,
  rows = 3,
  ...rest
}: { label: ReactNode; hint?: ReactNode; error?: string; required?: boolean; className?: string; value: string | undefined; onValue: (v: string) => void } & Omit<ComponentProps<'textarea'>, 'value' | 'onChange'>) {
  return (
    <Field label={label} hint={hint} error={error} required={required} className={className}>
      {(p) => (
        <>
          <textarea className="control" rows={rows} value={value ?? ''} onChange={(e) => onValue(e.target.value)} {...p} {...rest} />
          {rest.maxLength ? (
            <span className="-mt-1 self-end text-xs text-muted tabular-nums">
              {(value ?? '').length}/{rest.maxLength}
            </span>
          ) : null}
        </>
      )}
    </Field>
  )
}

export function SelectField<T extends string>({
  label,
  hint,
  error,
  required,
  className,
  value,
  onValue,
  options,
  placeholder,
  disabled,
}: {
  label: ReactNode
  hint?: ReactNode
  error?: string
  required?: boolean
  className?: string
  value: T | '' | undefined
  onValue: (v: T | '') => void
  options: { value: T; label: string }[]
  placeholder?: string
  disabled?: boolean
}) {
  return (
    <Field label={label} hint={hint} error={error} required={required} className={className}>
      {(p) => (
        <select className="control" value={value ?? ''} onChange={(e) => onValue(e.target.value as T | '')} disabled={disabled} {...p}>
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}

/** Công tắc bật/tắt (checkbox có vai trò switch) */
export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: ReactNode
  description?: ReactNode
  disabled?: boolean
}) {
  const id = useId()
  return (
    <div className="flex items-start gap-3">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 disabled:opacity-50 ${
          checked ? 'border-leaf-deep bg-leaf' : 'border-line-strong bg-slate-soft'
        }`}
      >
        <span
          className={`inline-block size-[1.125rem] rounded-full bg-white shadow transition-transform duration-200 ease-[var(--ease-nature)] ${
            checked ? 'translate-x-[1.3rem]' : 'translate-x-[0.15rem]'
          }`}
        />
      </button>
      <label htmlFor={id} className="cursor-pointer select-none">
        <span className="block text-[0.9375rem] font-medium text-ink">{label}</span>
        {description && <span className="block text-[0.8125rem] leading-snug text-muted">{description}</span>}
      </label>
    </div>
  )
}

/** Nhóm checkbox dạng chip (chọn nhiều) */
export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
  hint,
  disabled,
}: {
  label: ReactNode
  options: { value: T; label: string; note?: string }[]
  value: T[]
  onChange: (v: T[]) => void
  error?: string
  hint?: ReactNode
  disabled?: boolean
}) {
  const toggle = (v: T) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v])
  return (
    <fieldset className="flex flex-col gap-2" disabled={disabled}>
      <legend className="mb-1.5 text-sm font-semibold text-earth-deep">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o.value)
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(o.value)}
              title={o.note}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-medium transition-colors disabled:opacity-50 ${
                on ? 'border-earth bg-earth text-white' : 'border-line-strong bg-white text-earth-deep hover:border-earth'
              }`}
            >
              {on && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
              {o.label}
            </button>
          )
        })}
      </div>
      {hint && !error && <p className="text-[0.8125rem] text-muted">{hint}</p>}
      {error && (
        <p role="alert" className="text-[0.8125rem] font-medium text-rose-deep">
          {error}
        </p>
      )}
    </fieldset>
  )
}
