'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { useSave, useUnsavedWarning } from '@/components/ui/useSave'
import { useConfirm } from '@/components/ui/Confirm'
import { Notice, PageHeader } from '@/components/ui/Layout'
import type { ActionResult } from '@/lib/action'
import type { ContentSlug } from '@/lib/types'
import { DeviceSwitch, VisualEditor, type ArrayOp, type DeviceId, type PreviewInfo } from './VisualEditor'

/** Tiêu đề trang nội dung; ContentShell vẽ cùng hàng với nút chọn cỡ màn hình */
export type ContentHeader = { title: string; description?: string; back?: { href: string; label: string } }

/** Gõ liền nhau trong khoảng này gộp thành 1 bước hoàn tác */
const UNDO_GROUP_MS = 800
const UNDO_MAX = 100

/**
 * Khung form nội dung trang: giữ state, cảnh báo chưa lưu, thanh lưu dính đáy màn hình.
 * Có lịch sử hoàn tác (Ctrl+Z / Ctrl+Shift+Z, Ctrl+Y): mỗi lần đổi giá trị ghi 1 bước, gõ liền nhau gộp lại;
 * `step()` cắt bước (gọi trước thao tác thêm/xóa/kéo để nó thành bước riêng). `discard()` bỏ mọi thay đổi chưa lưu.
 */
export function useContentForm<T>(initial: T, action: (data: T) => Promise<ActionResult<unknown>>, onSaved?: (data: T) => void) {
  const [v, setV] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const s = useSave()
  const confirm = useConfirm()
  const dirty = JSON.stringify(v) !== JSON.stringify(saved)
  useUnsavedWarning(dirty)
  const hist = useRef({ past: [] as T[], future: [] as T[], prev: initial, at: 0, skip: false })
  // Số bước hoàn tác / làm lại (để bật tắt nút); cập nhật sau mỗi lần giá trị đổi
  const [lens, setLens] = useState({ undo: 0, redo: 0 })
  useEffect(() => {
    const h = hist.current
    if (h.prev === v) return
    if (h.skip) h.skip = false
    else {
      const now = Date.now()
      if (now - h.at > UNDO_GROUP_MS || !h.past.length) {
        h.past.push(h.prev)
        if (h.past.length > UNDO_MAX) h.past.shift()
      }
      h.at = now
      h.future = []
    }
    h.prev = v
    setLens({ undo: h.past.length, redo: h.future.length })
  }, [v])
  const jump = useCallback((dir: 'undo' | 'redo') => {
    const h = hist.current
    const from = dir === 'undo' ? h.past : h.future
    const to = dir === 'undo' ? h.future : h.past
    const target = from.pop()
    if (target === undefined) return
    to.push(h.prev)
    h.skip = true
    h.at = 0
    setV(target)
  }, [])
  const undo = useCallback(() => jump('undo'), [jump])
  const redo = useCallback(() => jump('redo'), [jump])
  const step = useCallback(() => {
    hist.current.at = 0
  }, [])
  const discard = async () => {
    const ok = await confirm({
      title: 'Hủy các thay đổi chưa lưu?',
      message: 'Nội dung quay về đúng bản đang hiện trên web. Lỡ tay thì bấm Ctrl+Z để lấy lại.',
      confirmLabel: 'Hủy thay đổi',
      danger: true,
    })
    if (!ok) return
    hist.current.at = 0
    setV(saved)
  }
  const canUndo = lens.undo > 0
  const canRedo = lens.redo > 0
  const submit = (e: React.SyntheticEvent) => {
    e.preventDefault()
    const snap = v
    s.save(() => action(snap), {
      onOk: () => {
        setSaved(snap)
        onSaved?.(snap)
      },
    })
  }
  return { v, setV, dirty, submit, undo, redo, step, discard, canUndo, canRedo, ...s }
}

/** Ô đang gõ trong trang quản trị (ô nhập, vùng soạn): để Ctrl+Z gốc của trình duyệt lo */
const isTyping = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))

/** Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y ở trang quản trị (ngoài ô nhập) → hoàn tác / làm lại của form nội dung */
function useUndoKeys(undo: () => void, redo: () => void) {
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || isTyping(e.target)) return
      const k = e.key.toLowerCase()
      if (k === 'z' || k === 'y') {
        e.preventDefault()
        if (k === 'y' || e.shiftKey) redo()
        else undo()
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [undo, redo])
}

type History = { undo: () => void; redo: () => void; canUndo: boolean; canRedo: boolean; discard: () => void }

export function SaveBar({ pending, dirty, fit, history, children }: { pending: boolean; dirty: boolean; fit?: boolean; history?: History; children?: ReactNode }) {
  return (
    <div className={`sticky bottom-0 z-10 -mx-4 ${fit ? 'mt-0 shrink-0' : 'mt-2'} flex flex-wrap items-center gap-3 border-t border-line bg-ivory/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10`}>
      <Button type="submit" variant="primary" icon="check" loading={pending} disabled={!dirty}>
        Lưu và cập nhật web
      </Button>
      {history && (
        <>
          <Button variant="secondary" icon="x" disabled={!dirty || pending} onClick={history.discard}>
            Hủy
          </Button>
          <span className="flex items-center gap-1">
            <Button size="sm" variant="ghost" icon="undo" className="!min-h-11 !px-3" disabled={!history.canUndo} onClick={history.undo} aria-label="Hoàn tác (Ctrl+Z)" title="Hoàn tác (Ctrl+Z)" />
            <Button size="sm" variant="ghost" icon="redo" className="!min-h-11 !px-3" disabled={!history.canRedo} onClick={history.redo} aria-label="Làm lại (Ctrl+Shift+Z)" title="Làm lại (Ctrl+Shift+Z)" />
          </span>
        </>
      )}
      <span className="text-[0.8125rem] text-muted">{dirty ? <span className="text-amber-deep">Có thay đổi chưa lưu</span> : 'Chưa có thay đổi'}</span>
      {children}
    </div>
  )
}

/**
 * Tab "Sửa trên giao diện" vừa khít màn hình, không cuộn trang: cao = màn hình trừ phần đệm trên của khung quản trị
 * (thanh trên mobile 3.5rem + pt-6; desktop pt-10, xem Sidebar.tsx) và bù phần đệm dưới pb-24. Khung web co giãn phần còn lại.
 */
/** Mọi nút ở hàng tiêu đề khi sửa trên giao diện cao bằng nhau (44px, khớp DeviceSwitch) */
export const HEADER_TOOL = '!min-h-11 !h-11'

const VISUAL_FIT = 'gap-2 h-[calc(100dvh-5rem)] lg:h-[calc(100dvh-2.5rem)] -mb-24'

type FormState<T> = ReturnType<typeof useContentForm<T>>

/**
 * Khung trang nội dung: chỉ "Sửa trên giao diện" (trang web thật trong khung; bỏ tab "Sửa dạng form" theo yêu cầu 11/12),
 * form (children) chỉ hiện khi chưa xem trước được. Lỗi kiểm tra liệt kê ngay trên khung.
 * preview = null (chưa đặt FE_URL hoặc trang chưa có nội dung) → chỉ có form, kèm lý do.
 */
export function ContentShell<T>({
  slug,
  form,
  preview,
  previewOff,
  aside,
  tools,
  onNavigate,
  templates,
  onArrayOp,
  structureKey,
  header,
  children,
}: {
  header: ContentHeader
  aside?: ReactNode
  /** Nút thêm ở hàng tiêu đề khi sửa trên giao diện (vd. "Mục lục" của trang Chính sách) */
  tools?: ReactNode
  /** Bấm link nội bộ trong khung xem trước (pathname trên web) */
  onNavigate?: (path: string) => void
  /** Thêm/xóa/kéo đổi thứ tự phần tử ngay trong khung (xem VisualEditor) */
  templates?: Record<string, (v: T) => unknown>
  onArrayOp?: (path: string, op: ArrayOp) => void
  structureKey?: string
  slug: ContentSlug
  form: FormState<T>
  preview: PreviewInfo | null
  previewOff?: string
  children: ReactNode
}) {
  const [device, setDevice] = useState<DeviceId>('desktop')
  const [reloadKey, setReloadKey] = useState(0)
  const visual = !!preview
  const errorList = Object.values(form.errors)
  useUndoKeys(form.undo, form.redo)
  return (
    <form noValidate onSubmit={form.submit} className={`flex flex-col ${visual ? VISUAL_FIT : 'gap-5'}`}>
      <PageHeader
        compact={visual}
        title={header.title}
        description={header.description}
        back={header.back}
        alignActions="start"
        actions={
          visual && (
            <>
              {tools}
              <DeviceSwitch value={device} onChange={setDevice} />
              <Button size="sm" variant="ghost" icon="refresh" className={HEADER_TOOL} onClick={() => setReloadKey((k) => k + 1)}>
                Tải lại khung
              </Button>
            </>
          )
        }
      />
      {!preview && previewOff && <Notice>{previewOff}</Notice>}
      {visual && errorList.length > 0 && (
        <Notice tone="danger" title="Chưa lưu được">
          {[...new Set(errorList)].join(' ')}
        </Notice>
      )}
      {preview ? <VisualEditor slug={slug} preview={preview} value={form.v} onChange={form.setV} aside={aside} structureKey={structureKey} device={device} reloadKey={reloadKey} onNavigate={onNavigate} templates={templates} onArrayOp={onArrayOp} onUndo={form.undo} onRedo={form.redo} onStep={form.step} /> : children}
      <SaveBar fit={visual} pending={form.pending} dirty={form.dirty} history={form}>
        {visual && <span className="hidden text-[0.8125rem] text-muted md:inline lg:ml-auto">Bấm vào chữ để sửa, bấm vào ảnh để đổi ảnh. Ctrl+Z: hoàn tác.</span>}
      </SaveBar>
    </form>
  )
}
