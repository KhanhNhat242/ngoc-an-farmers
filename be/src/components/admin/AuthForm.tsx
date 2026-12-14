'use client'

import type { ReactNode } from 'react'
import { Spinner } from '@/components/ui/Button'

/** Ô nhập cho các form đăng nhập (form thường + useActionState) */
export function AuthInput({ name, label, type = 'text', error, autoComplete, defaultValue, hint }: {
  name: string
  label: string
  type?: string
  error?: string
  autoComplete?: string
  defaultValue?: string
  hint?: string
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-semibold text-earth-deep">
        {label}
      </label>
      <input id={name} name={name} type={type} required autoComplete={autoComplete} defaultValue={defaultValue} aria-invalid={error ? true : undefined} className="control" />
      {hint && !error && <p className="text-[0.8125rem] text-muted">{hint}</p>}
      {error && <p className="text-[0.8125rem] font-medium text-rose-deep">{error}</p>}
    </div>
  )
}

export function AuthCard({ title, lead, children }: { title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <h1 className="font-display text-[1.75rem] font-semibold">{title}</h1>
      {lead && <p className="mt-1.5 text-[0.9375rem] text-muted">{lead}</p>}
      <div className="mt-7">{children}</div>
    </div>
  )
}

export function SubmitButton({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-earth px-4 font-semibold text-white shadow-[0_8px_20px_-10px_rgb(74_50_33/0.7)] transition-colors hover:bg-earth-deep disabled:opacity-60"
    >
      {pending && <Spinner />}
      {children}
    </button>
  )
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p role="alert" className="rounded-xl border border-danger-line bg-danger-soft px-4 py-3 text-sm font-medium text-rose-deep">
      {message}
    </p>
  )
}
