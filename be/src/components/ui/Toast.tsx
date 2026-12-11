'use client'

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { Icon } from './Icon'

type Toast = { id: number; kind: 'success' | 'error'; text: string }
type Ctx = { success: (t: string) => void; error: (t: string) => void }
const ToastCtx = createContext<Ctx | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([])
  const seq = useRef(0)
  const push = useCallback((kind: Toast['kind'], text: string) => {
    const id = ++seq.current
    setItems((list) => [...list.slice(-2), { id, kind, text }])
    setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), kind === 'error' ? 7000 : 3500)
  }, [])
  const api = useMemo<Ctx>(() => ({ success: (t) => push('success', t), error: (t) => push('error', t) }), [push])
  return (
    <ToastCtx.Provider value={api}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:items-end sm:px-6">
        {items.map((t) => (
          <div
            key={t.id}
            role={t.kind === 'error' ? 'alert' : 'status'}
            className={`animate-toast pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl px-4 py-3 text-sm font-medium shadow-[var(--shadow-pop)] ${
              t.kind === 'success' ? 'bg-earth-deep text-white' : 'bg-white text-rose-deep ring-1 ring-rose-soft'
            }`}
          >
            <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${t.kind === 'success' ? 'bg-leaf' : 'bg-rose-soft'}`}>
              <Icon name={t.kind === 'success' ? 'check' : 'alert'} size={13} strokeWidth={2.6} />
            </span>
            <span className="flex-1 leading-snug">{t.text}</span>
            <button
              type="button"
              aria-label="Đóng thông báo"
              onClick={() => setItems((list) => list.filter((x) => x.id !== t.id))}
              className="-m-1 grid size-7 place-items-center rounded-md opacity-70 hover:opacity-100"
            >
              <Icon name="x" size={15} />
            </button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastCtx)
  if (!ctx) throw new Error('useToast phải nằm trong <ToastProvider>')
  return ctx
}
