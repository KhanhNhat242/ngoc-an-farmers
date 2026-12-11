'use client'

import { useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { useSave, useUnsavedWarning } from '@/components/ui/useSave'
import { Notice, PageHeader } from '@/components/ui/Layout'
import type { ActionResult } from '@/lib/action'
import type { ContentSlug } from '@/lib/types'
import { DeviceSwitch, VisualEditor, type ArrayOp, type DeviceId, type PreviewInfo } from './VisualEditor'

/** Tiêu đề trang nội dung; ContentShell vẽ cùng hàng với nút chọn cỡ màn hình */
export type ContentHeader = { title: string; description?: string; back?: { href: string; label: string } }

/** Khung form nội dung trang: giữ state, cảnh báo chưa lưu, thanh lưu dính đáy màn hình */
export function useContentForm<T>(initial: T, action: (data: T) => Promise<ActionResult<unknown>>, onSaved?: (data: T) => void) {
  const [v, setV] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const s = useSave()
  const dirty = JSON.stringify(v) !== JSON.stringify(saved)
  useUnsavedWarning(dirty)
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
  return { v, setV, dirty, submit, ...s }
}

export function SaveBar({ pending, dirty, fit, children }: { pending: boolean; dirty: boolean; fit?: boolean; children?: ReactNode }) {
  return (
    <div className={`sticky bottom-0 z-10 -mx-4 ${fit ? 'mt-0 shrink-0' : 'mt-2'} flex flex-wrap items-center gap-3 border-t border-line bg-ivory/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10`}>
      <Button type="submit" variant="primary" icon="check" loading={pending} disabled={!dirty}>
        Lưu và cập nhật web
      </Button>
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
      {preview ? <VisualEditor slug={slug} preview={preview} value={form.v} onChange={form.setV} aside={aside} structureKey={structureKey} device={device} reloadKey={reloadKey} onNavigate={onNavigate} templates={templates} onArrayOp={onArrayOp} /> : children}
      <SaveBar fit={visual} pending={form.pending} dirty={form.dirty}>
        {visual && <span className="hidden text-[0.8125rem] text-muted md:inline lg:ml-auto">Bấm vào chữ để sửa, bấm vào ảnh để đổi ảnh, kéo ảnh thả lên ảnh khác để đổi chỗ.</span>}
      </SaveBar>
    </form>
  )
}
