'use client'

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { Button } from './Button'
import { Icon } from './Icon'

type Options = { title: string; message?: ReactNode; confirmLabel?: string; danger?: boolean }
const ConfirmCtx = createContext<((o: Options) => Promise<boolean>) | null>(null)

/** Hộp xác nhận dùng <dialog> gốc của trình duyệt (khóa focus, Esc để đóng) */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const resolver = useRef<(v: boolean) => void>(undefined)
  const [opts, setOpts] = useState<Options | null>(null)

  const confirm = useCallback((o: Options) => {
    setOpts(o)
    requestAnimationFrame(() => ref.current?.showModal())
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve
    })
  }, [])

  const close = (v: boolean) => {
    ref.current?.close()
    resolver.current?.(v)
    resolver.current = undefined
  }

  return (
    <ConfirmCtx.Provider value={confirm}>
      {children}
      <dialog
        ref={ref}
        onCancel={(e) => {
          e.preventDefault()
          close(false)
        }}
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl bg-white p-0 text-ink shadow-[var(--shadow-pop)] backdrop:animate-fade"
        aria-labelledby="confirm-title"
      >
        {opts && (
          <div className="p-6">
            <div className="flex gap-4">
              <span className={`grid size-11 shrink-0 place-items-center rounded-full ${opts.danger ? 'bg-rose-soft text-rose-deep' : 'bg-sand-soft text-terracotta-deep'}`}>
                <Icon name={opts.danger ? 'trash' : 'alert'} size={20} />
              </span>
              <div className="pt-1">
                <h2 id="confirm-title" className="text-lg font-semibold">
                  {opts.title}
                </h2>
                {opts.message && <div className="mt-1.5 text-[0.9375rem] text-muted">{opts.message}</div>}
              </div>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button onClick={() => close(false)}>Không, quay lại</Button>
              <Button variant={opts.danger ? 'earth' : 'primary'} onClick={() => close(true)} autoFocus className={opts.danger ? '!bg-rose-deep hover:!bg-[#7d2e1b]' : ''}>
                {opts.confirmLabel ?? 'Đồng ý'}
              </Button>
            </div>
          </div>
        )}
      </dialog>
    </ConfirmCtx.Provider>
  )
}

/** Như useConfirm nhưng trả null khi nằm ngoài <ConfirmProvider> (hook dùng chung cho cả trang đăng nhập) */
export function useConfirmOptional() {
  return useContext(ConfirmCtx)
}

export function useConfirm() {
  const ctx = useContext(ConfirmCtx)
  if (!ctx) throw new Error('useConfirm phải nằm trong <ConfirmProvider>')
  return ctx
}
