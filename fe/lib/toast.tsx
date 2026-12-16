'use client'

import { useSyncExternalStore, type ReactNode } from 'react'
import { IconCheck, IconClose } from '@/components/common/Icons'

/** Toast nhẹ (thay antd message – antd App gọi Date.now() khi render, bị cacheComponents chặn prerender) */
type Toast = { id: number; content: ReactNode; tone: 'success' | 'info' }

let seq = 0
let toasts: Toast[] = []
const EMPTY: Toast[] = []
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

const dismiss = (id: number) => {
  toasts = toasts.filter((t) => t.id !== id)
  emit()
}

export function toast(content: ReactNode, tone: Toast['tone'] = 'success', ms = 2800) {
  const id = ++seq
  toasts = [...toasts.slice(-1), { id, content, tone }]
  emit()
  window.setTimeout(() => dismiss(id), ms)
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function Toaster() {
  const list = useSyncExternalStore(subscribe, () => toasts, () => EMPTY)
  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-[calc(var(--header-h)+1rem)] z-[60] flex flex-col items-center gap-2 px-4"
      role="status"
      aria-live="polite"
    >
      {list.map((t) => (
        <div
          key={t.id}
          className="lightbox-fade pointer-events-auto flex max-w-[30rem] items-center gap-3 rounded-full border border-line bg-ivory py-2.5 pl-3 pr-2 text-[0.9rem] text-earth-deep shadow-[var(--shadow-lift)]"
        >
          <span
            className={
              t.tone === 'success'
                ? 'flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-leaf text-white'
                : 'flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sand text-earth-deep'
            }
          >
            <IconCheck className="h-4 w-4" />
          </span>
          <span className="min-w-0">{t.content}</span>
          <button
            type="button"
            onClick={() => dismiss(t.id)}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted hover:bg-cream"
            aria-label="Đóng thông báo"
          >
            <IconClose className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
