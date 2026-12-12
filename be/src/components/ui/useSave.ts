'use client'

import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useConfirmOptional } from './Confirm'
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

/**
 * Cảnh báo khi rời trang mà form còn thay đổi chưa lưu.
 * - Bấm link trong trang quản trị (menu bên trái, nút quay lại…): hỏi bằng hộp xác nhận của CMS rồi mới chuyển trang.
 * - Tải lại / đóng tab: trình duyệt tự hiện hộp hỏi của nó (trình duyệt không cho đổi chữ hay giao diện hộp này).
 */
export function useUnsavedWarning(dirty: boolean) {
  const confirm = useConfirmOptional()
  const router = useRouter()
  useEffect(() => {
    if (!dirty) return
    const h = (e: BeforeUnloadEvent) => e.preventDefault()
    const click = (e: MouseEvent) => {
      if (!confirm || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return
      const url = new URL(a.href, window.location.href)
      if (url.origin !== window.location.origin || (url.pathname === window.location.pathname && url.search === window.location.search)) return
      e.preventDefault()
      e.stopPropagation()
      void confirm({
        title: 'Rời trang khi chưa lưu?',
        message: 'Các thay đổi chưa lưu ở trang này sẽ bị bỏ. Muốn giữ thì bấm “Không, quay lại” rồi lưu.',
        confirmLabel: 'Rời trang, bỏ thay đổi',
      }).then((ok) => {
        if (!ok) return
        window.removeEventListener('beforeunload', h)
        router.push(url.pathname + url.search + url.hash)
      })
    }
    window.addEventListener('beforeunload', h)
    document.addEventListener('click', click, true)
    return () => {
      window.removeEventListener('beforeunload', h)
      document.removeEventListener('click', click, true)
    }
  }, [dirty, confirm, router])
}
