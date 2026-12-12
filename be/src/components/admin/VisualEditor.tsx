'use client'

import { useEffect, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { Notice } from '@/components/ui/Layout'
import { useConfirm } from '@/components/ui/Confirm'
import { Spinner } from '@/components/ui/Button'
import { LibraryDialog } from '@/components/admin/ImagePicker'
import type { ContentSlug } from '@/lib/types'
import { saveContentDraftAction } from '@/app/admin/(app)/content-actions'

/**
 * Trình sửa trên giao diện (REQUIREMENTS F14d): hiện trang web thật (fe /xem-truoc/<trang>) trong khung,
 * bấm vào chữ để gõ sửa, bấm vào ảnh để chọn ảnh khác từ thư viện.
 * - Mỗi thay đổi được lưu thành bản nháp (không đổi web thật) để khung xem trước hiện đúng khi tải lại.
 * - Nút "Lưu và cập nhật web" của form mới đưa nội dung lên web.
 * - Khung ↔ admin trao đổi bằng postMessage; chỉ nhận tin từ đúng khung và đúng origin của fe.
 */

/** query: tham số thêm cho trang xem trước, vd. "i=2" (trang của mục thứ 3 trong Chính sách) */
export type PreviewInfo = { feUrl: string; token: string; page: 'trang-chu' | 'gioi-thieu' | 'chinh-sach'; query?: string }

type Props<T> = {
  /** Ctrl+Z / Ctrl+Shift+Z gõ trong khung (EditBridge gửi cms:undo / cms:redo) */
  onUndo?: () => void
  onRedo?: () => void
  /** Gọi trước mỗi thao tác thêm/xóa/kéo để nó thành 1 bước hoàn tác riêng */
  onStep?: () => void
  slug: ContentSlug
  preview: PreviewInfo
  value: T
  onChange: Dispatch<SetStateAction<T>>
  /** Bảng bên trái khung (vd. mục lục kéo thả của trang Chính sách) */
  aside?: ReactNode
  /** Đổi khi cấu trúc trang đổi (thêm/xóa/đổi thứ tự mục) → lưu nháp xong thì tải lại khung */
  structureKey?: string
  /** Cỡ màn hình xem trước; nút chọn nằm ở đầu trang (DeviceSwitch trong ContentShell) */
  device: DeviceId
  /** Tăng lên 1 → tải lại khung (nút "Tải lại khung" nằm ở đầu trang, trong ContentShell) */
  reloadKey?: number
  /** Bấm link nội bộ trong khung (pathname trên web) → trang tự quyết định mở trang sửa nào */
  onNavigate?: (path: string) => void
  /**
   * Mẫu phần tử mới theo loại (kind) cho nút thêm trong khung (fe/components/cms/EditOps.tsx).
   * Có templates thì khung được thêm/xóa/kéo đổi thứ tự phần tử mảng; không có thì bỏ qua lệnh.
   */
  templates?: Record<string, (v: T) => unknown>
  /** Báo sau khi áp 1 lệnh mảng (vd. trang mục chính sách theo dõi vị trí mục đang sửa khi kéo đổi thứ tự) */
  onArrayOp?: (path: string, op: ArrayOp) => void
}

export type ArrayOp = { op: 'insert' | 'remove' | 'move'; index: number; to?: number; kind?: string }

/** Loại phần tử hỏi lại trước khi xóa */
const CONFIRM_REMOVE: Record<string, { title: string; message: string; confirmLabel: string }> = {
  block: { title: 'Xóa bảng này?', message: 'Mọi hàng trong bảng sẽ bị xóa. Có thể bấm Ctrl+Z để lấy lại trước khi lưu.', confirmLabel: 'Xóa bảng' },
  section: { title: 'Xóa mục này?', message: 'Toàn bộ nội dung trong mục sẽ bị xóa. Có thể bấm Ctrl+Z để lấy lại trước khi lưu.', confirmLabel: 'Xóa mục' },
}

/** Thêm/xóa/chuyển 1 phần tử trong mảng tại `path`; sai chỉ số thì giữ nguyên */
export function applyArrayOp<T>(v: T, path: string, o: ArrayOp, make?: () => unknown): T {
  const arr = hasPath(v, path) ? getPath(v, path) : undefined
  if (!Array.isArray(arr) || !Number.isInteger(o.index)) return v
  const next = [...arr]
  if (o.op === 'insert') {
    if (!make || o.index < 0 || o.index > next.length) return v
    next.splice(o.index, 0, make())
  } else if (o.op === 'remove') {
    if (o.index < 0 || o.index >= next.length) return v
    next.splice(o.index, 1)
  } else {
    const to = o.to ?? -1
    if (o.index < 0 || o.index >= next.length || !Number.isInteger(to) || to < 0 || to >= next.length || to === o.index) return v
    const [x] = next.splice(o.index, 1)
    next.splice(to, 0, x)
  }
  return setPath(v, path, next)
}

export const DEVICES = [
  { id: 'mobile', label: 'Điện thoại', width: 390 },
  { id: 'tablet', label: 'Máy tính bảng', width: 768 },
  { id: 'desktop', label: 'Máy tính', width: 1280 },
] as const

export type DeviceId = (typeof DEVICES)[number]['id']

/** Nhóm nút chọn cỡ màn hình xem trước */
export function DeviceSwitch({ value, onChange }: { value: DeviceId; onChange: (d: DeviceId) => void }) {
  return (
    <div role="group" aria-label="Cỡ màn hình" className="inline-flex h-11 items-center rounded-[12px] border border-line-strong bg-white p-[3px]">
      {DEVICES.map((d) => (
        <button
          key={d.id}
          type="button"
          aria-pressed={value === d.id}
          onClick={() => onChange(d.id)}
          className={`h-full rounded-lg px-3 text-sm font-semibold transition-colors ${value === d.id ? 'bg-earth text-white' : 'text-earth hover:bg-sand-soft'}`}
        >
          {d.label}
        </button>
      ))}
    </div>
  )
}

type Obj = Record<string, unknown>

/** Đường dẫn dạng "slides.0.titleLine1" có tồn tại trong dữ liệu không */
export function hasPath(obj: unknown, path: string): boolean {
  let cur: unknown = obj
  for (const k of path.split('.')) {
    if (cur === null || typeof cur !== 'object' || !(k in (cur as Obj))) return false
    cur = (cur as Obj)[k]
  }
  return true
}

/** Đọc giá trị theo đường dẫn (đã kiểm tra bằng hasPath) */
export function getPath(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((cur, k) => (cur as Obj)[k], obj)
}

/** 2 ảnh cùng nhóm khi chỉ khác số thứ tự: "gallery.0" ~ "gallery.4", "slides.1.image" ~ "slides.3.image" (khớp EditBridge của fe) */
export const sameGroup = (a: string, b: string) => a.replace(/\d+/g, '#') === b.replace(/\d+/g, '#')

/** Gán giá trị theo đường dẫn, trả bản sao mới (không sửa trực tiếp) */
export function setPath<T>(obj: T, path: string, value: unknown): T {
  const [k, ...rest] = path.split('.')
  const cur = obj as unknown
  if (Array.isArray(cur)) {
    const i = Number(k)
    const copy = [...cur]
    copy[i] = rest.length ? setPath(copy[i], rest.join('.'), value) : value
    return copy as T
  }
  const o = cur as Obj
  return { ...o, [k]: rest.length ? setPath(o[k], rest.join('.'), value) : value } as T
}

/** Trang khung đang hiện (search "?t=…&i=2") đã khớp query cần (vd. "i=2") chưa */
function queryMatches(search: string, want: string) {
  const sp = new URLSearchParams(search)
  return [...new URLSearchParams(want)].every(([k, v]) => sp.get(k) === v)
}

/** Mọi chữ trong dữ liệu theo đường dẫn ("sections.0.title" → "…") để khung đặt lại chữ sau khi hoàn tác / hủy */
function textLeaves(v: unknown, prefix = '', out: Record<string, string> = {}) {
  if (typeof v === 'string') out[prefix] = v
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) textLeaves(x, prefix ? `${prefix}.${k}` : k, out)
  return out
}

export function VisualEditor<T>({ slug, preview, value, onChange, aside, structureKey = '', device, reloadKey = 0, onNavigate, templates, onArrayOp, onUndo, onRedo, onStep }: Props<T>) {
  const frameRef = useRef<HTMLIFrameElement>(null)
  const confirm = useConfirm()
  const boxRef = useRef<HTMLDivElement>(null)
  const [nonce, setNonce] = useState(0)
  const nonceRef = useRef(0)
  const [box, setBox] = useState({ w: 0, h: 0 })
  // Khung đang tải khi bản đã tải xong khác bản đang yêu cầu (nonce: lưu nháp/đổi cấu trúc, reloadKey: nút tải lại)
  const frameKey = `${nonce}:${reloadKey}`
  const [loadedKey, setLoadedKey] = useState('')
  const loading = loadedKey !== frameKey
  const [draftError, setDraftError] = useState<string | null>(null)
  const [pick, setPick] = useState<string | null>(null)
  const feOrigin = new URL(preview.feUrl).origin
  // Query của khung (vd. i=<mục chính sách>): chỉ đưa vào src khi khung tải mới; khung đã tải xong thì báo khung tự chuyển
  // (cms:goto → router.replace trong khung) để đổi mục không phải tải lại cả trang
  const query = preview.query ?? ''
  const [srcQuery, setSrcQuery] = useState(query)
  const [srcFor, setSrcFor] = useState(frameKey)
  if (srcFor !== frameKey || (loading && srcQuery !== query)) {
    setSrcFor(frameKey)
    setSrcQuery(query)
  }
  // Khung báo lại trang đang hiện sau mỗi lần chuyển (cms:at). Lệnh chuyển có thể lạc khi khung đang dở chuyển trang
  // (bấm mục liên tiếp) → còn lệch thì gửi lại, đến khi khung hiện đúng mục đang sửa
  const frameAt = useRef<string | null>(null)
  const wantQuery = useRef(query)
  useEffect(() => {
    wantQuery.current = query
    if (loading) return
    const go = () => {
      if (frameAt.current !== null && queryMatches(frameAt.current, query)) return
      frameRef.current?.contentWindow?.postMessage({ type: 'cms:goto', query }, feOrigin)
    }
    if (query === srcQuery && (frameAt.current === null || queryMatches(frameAt.current, query))) return
    go()
    const t1 = setTimeout(go, 1200)
    const t2 = setTimeout(go, 3000)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [query, srcQuery, loading, feOrigin])

  // Lưu bản nháp: lần đầu lưu ngay rồi mới tải khung; sau đó lưu sau 0,7 giây kể từ lần gõ cuối
  // Cấu trúc đổi (thêm/xóa/kéo mục) thì lưu ngay rồi báo khung vẽ lại để số thứ tự, mục lục, nội dung khớp
  const json = JSON.stringify(value)
  // Mỗi thao tác thêm/xóa/kéo trong khung cũng tính là đổi cấu trúc (kéo đổi chỗ 2 dòng không làm đổi structureKey)
  const [opTick, setOpTick] = useState(0)
  const structure = `${structureKey}#${opTick}`
  const loadedStructure = useRef(structure)
  // Thay đổi đến từ khung (gõ, thêm/xóa/kéo, đổi ảnh) thì khung đã tự hiện; thay đổi từ ngoài khung (hoàn tác, Hủy)
  // thì phải báo khung đặt lại chữ (cms:sync) rồi vẽ lại từ bản nháp
  const fromFrame = useRef(false)
  useEffect(() => {
    const first = nonceRef.current === 0
    const external = !first && !fromFrame.current
    fromFrame.current = false
    if (external) frameRef.current?.contentWindow?.postMessage({ type: 'cms:sync', texts: textLeaves(JSON.parse(json)) }, feOrigin)
    const structural = external || loadedStructure.current !== structure
    const t = setTimeout(
      async () => {
        const r = await saveContentDraftAction(slug, JSON.parse(json))
        setDraftError(r.ok ? null : r.message)
        if (nonceRef.current === 0) {
          nonceRef.current = 1
          setNonce(1)
        } else if (structural && r.ok) {
          // Không tải lại cả khung: báo trang xem trước vẽ lại từ bản nháp (router.refresh, giữ vị trí cuộn)
          loadedStructure.current = structure
          frameRef.current?.contentWindow?.postMessage({ type: 'cms:refresh' }, feOrigin)
        }
      },
      first || structural ? 0 : 700,
    )
    return () => clearTimeout(t)
  }, [json, slug, structure, feOrigin])

  // Kích thước khung chứa → thu nhỏ trang cho vừa
  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Tin nhắn từ khung xem trước
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.origin !== feOrigin || e.source !== frameRef.current?.contentWindow) return
      const d = e.data as { type?: string; path?: unknown; value?: unknown }
      if (d?.type === 'cms:at' && typeof d.value === 'string') {
        // Khung đã chạy xong phần sửa (sau hydrate) → bỏ lớp "Đang tải" luôn, không chờ tải hết ảnh (sự kiện load)
        setLoadedKey(frameKey)
        frameAt.current = d.value
        if (!queryMatches(d.value, wantQuery.current)) frameRef.current?.contentWindow?.postMessage({ type: 'cms:goto', query: wantQuery.current }, feOrigin)
        return
      }
      if (d?.type === 'cms:undo') return onUndo?.()
      if (d?.type === 'cms:redo') return onRedo?.()
      if (typeof d?.path !== 'string') return
      fromFrame.current = true
      const path = d.path
      if (d.type === 'cms:navigate') {
        onNavigate?.(path)
        return
      }
      if (d.type === 'cms:op') {
        const o = d.value as ArrayOp | undefined
        if (!templates || !o || !['insert', 'remove', 'move'].includes(o.op)) return
        const make = o.op === 'insert' ? templates[o.kind ?? ''] : undefined
        if (o.op === 'insert' && !make) return
        const ask = o.op === 'remove' ? CONFIRM_REMOVE[o.kind ?? ''] : undefined
        if (ask) {
          // Hỏi bằng hộp xác nhận của CMS (không dùng hộp "localhost says" của trình duyệt)
          const name = hasPath(value, `${path}.${o.index}.title`) ? getPath(value, `${path}.${o.index}.title`) : ''
          const title = typeof name === 'string' && name ? `${ask.title.replace(/\?$/, '')} “${name}”?` : ask.title
          void confirm({ ...ask, title, danger: true }).then((ok) => {
            if (!ok) return
            fromFrame.current = true
            onStep?.()
            onChange((v) => applyArrayOp(v, path, o))
            setOpTick((n) => n + 1)
            onArrayOp?.(path, o)
          })
          return
        }
        if (applyArrayOp(value, path, o, make && (() => make(value))) === value) return
        // Cập nhật theo bản mới nhất: khung có thể gửi liền 2 thao tác (Tab = xóa dòng + thêm mục con) hoặc chữ vừa gõ chưa kịp render
        onStep?.()
        onChange((v) => applyArrayOp(v, path, o, make && (() => make(v))))
        setOpTick((n) => n + 1)
        onArrayOp?.(path, o)
        return
      }
      if (d.type === 'cms:text' && typeof d.value === 'string') {
        const text = d.value
        onChange((v) => (hasPath(v, path) ? setPath(v, path, text) : v))
      } else if (d.type === 'cms:pick-image' && hasPath(value, path)) {
        setPick(path)
      } else if (d.type === 'cms:swap-image' && typeof d.value === 'string') {
        // Kéo thả đổi chỗ 2 ảnh cùng nhóm (khung đã đổi ảnh hiển thị): hoán đổi 2 giá trị trong dữ liệu
        const other = d.value
        if (other === path || !sameGroup(path, other)) return
        onChange((v) => (hasPath(v, path) && hasPath(v, other) ? setPath(setPath(v, path, getPath(v, other)), other, getPath(v, path)) : v))
      }
    }
    window.addEventListener('message', on)
    return () => window.removeEventListener('message', on)
  }, [feOrigin, onChange, value, onNavigate, templates, onArrayOp, onUndo, onRedo, onStep, confirm, frameKey])

  const width = DEVICES.find((d) => d.id === device)!.width
  const scale = box.w ? Math.min(1, box.w / width) : 1
  const src =
    nonce > 0
      ? `${preview.feUrl.replace(/\/$/, '')}/xem-truoc/${preview.page}?t=${encodeURIComponent(preview.token)}&o=${encodeURIComponent(window.location.origin)}&n=${nonce}${srcQuery ? `&${srcQuery}` : ''}`
      : null

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      {draftError && (
        <Notice tone="warn" title="Khung xem trước chưa cập nhật thay đổi mới nhất">
          {draftError} Bấm “Tải lại khung” để thử lại.
        </Notice>
      )}
      <div className={`flex min-h-0 flex-1 flex-col ${aside ? 'gap-4 overflow-y-auto lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] lg:overflow-visible' : ''}`}>
      {aside}
      <div ref={boxRef} className="relative min-h-[20rem] flex-1 overflow-hidden rounded-2xl border border-line bg-cream">
        {src && box.w > 0 && (
          <iframe
            key={frameKey}
            ref={frameRef}
            src={src}
            title="Xem trước và sửa trang web"
            onLoad={() => setLoadedKey(frameKey)}
            className="absolute top-0 border-0 bg-white"
            style={{
              width,
              height: box.h / scale,
              left: Math.max(0, (box.w - width * scale) / 2),
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          />
        )}
        {loading && (
          <div className="absolute inset-0 grid place-items-center bg-cream/70">
            <span className="flex items-center gap-2 text-sm text-earth"><Spinner className="size-5" /> Đang tải trang web…</span>
          </div>
        )}
      </div>
      </div>
      {pick && (
        <LibraryDialog
          selected={[]}
          onClose={() => setPick(null)}
          onPick={(m) => {
            const path = pick
            fromFrame.current = true
            onChange((v) => setPath(v, path, m.id))
            const abs = new URL(m.url, window.location.origin).href
            frameRef.current?.contentWindow?.postMessage({ type: 'cms:set-image', path, src: abs, alt: m.alt }, feOrigin)
            setPick(null)
          }}
        />
      )}
    </div>
  )
}
