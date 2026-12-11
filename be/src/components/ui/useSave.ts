'use client'

import { useEffect, useState, useTransition } from 'react'
import type { ActionResult } from '@/lib/action'
import { useToast } from './Toast'

/**
 * Gửi form qua Server Action: hiện toast, giữ lỗi từng ô, cờ đang lưu.
 * save(() => action(data), { onOk })
 */
export function useSave() {
  const [pending, start] = useTransition()
  const [errors, setErrors] = useState<Record<string, string>>({})
  const toast = useToast()

  const save = <T,>(fn: () => Promise<ActionResult<T>>, opts: { onOk?: (r: { data?: T }) => void; success?: string } = {}) =>
    start(async () => {
      const r = await fn()
      if (r.ok) {
        setErrors({})
        toast.success(r.message ?? opts.success ?? 'Đã lưu')
        opts.onOk?.(r)
      } else {
        setErrors(r.fieldErrors ?? {})
        toast.error(r.message)
        // Cuộn tới ô lỗi đầu tiên
        requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]')?.focus())
      }
    })

  return { pending, errors, setErrors, save }
}

/** Cảnh báo khi rời trang mà form còn thay đổi chưa lưu */
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return
    const h = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])
}
