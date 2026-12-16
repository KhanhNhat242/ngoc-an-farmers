'use client'

import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

/**
 * Cầu nối giữa trang xem trước (/xem-truoc) và trình sửa trên giao diện của CMS (trang cha, iframe).
 * - Phần tử có data-cms="<đường dẫn>": gõ sửa tại chỗ, mỗi lần gõ gửi { type: 'cms:text', path, value } về CMS.
 * - Phần tử có data-cms-img="<đường dẫn>": bấm vào (hoặc nút "Đổi ảnh" hiện ở góc khi rê chuột) → gửi
 *   { type: 'cms:pick-image', path }; CMS mở thư viện ảnh rồi trả { type: 'cms:set-image', path, src } để thay ảnh ngay trong khung.
 * - Kéo 1 ảnh thả lên ảnh khác cùng nhóm (đường dẫn chỉ khác số thứ tự, vd. gallery.0 ↔ gallery.4) → đổi chỗ 2 ảnh ngay
 *   trong khung và gửi { type: 'cms:swap-image', path, value: <đường dẫn ảnh kia> } để CMS hoán đổi dữ liệu.
 * - Nút có data-cms-op (components/cms/EditOps.tsx): gửi { type: 'cms:op', path: <mảng>, value: { op, index, kind } } để CMS
 *   thêm/xóa dòng, mục con, bảng, hàng, mục.
 * - Sửa danh sách/bảng như Word: dòng (<li>/<tr>) mang data-cms-arr (mảng) + data-cms-i + data-cms-kind.
 *   Enter → thêm dòng ngay dưới; xóa hết chữ rồi Backspace → xóa dòng (dòng duy nhất: xóa cả khối nếu có data-cms-block-*,
 *   giữ lại nếu có data-cms-keep); Tab ở dòng trống → thành mục con của dòng trên, Shift+Tab → trả về cấp trên.
 *   Sau khi CMS vẽ lại, con trỏ tự đặt vào dòng mới / dòng trên.
 * - Phần tử có data-cms-move="<mảng>" + data-cms-index (kéo cả phần tử nếu draggable, hoặc kéo từ tay nắm data-cms-grip bên trong): kéo thả lên phần tử khác cùng mảng → gửi
 *   { type: 'cms:op', path, value: { op: 'move', index, to } } (vd. đổi thứ tự mục lục chính sách).
 * - Nhận { type: 'cms:refresh' } (CMS vừa lưu nháp sau khi thêm/xóa/đổi thứ tự) → router.refresh(): vẽ lại từ bản nháp,
 *   không tải lại cả trang (không trắng khung, giữ vị trí cuộn).
 * - Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y trong khung → gửi { type: 'cms:undo' | 'cms:redo' } (CMS giữ lịch sử).
 * - Nhận { type: 'cms:sync', texts: { <đường dẫn>: <chữ> } } (sau hoàn tác / Hủy) → đặt lại chữ các ô data-cms.
 * - Sau mỗi lần chuyển trang gửi { type: 'cms:at', value: <location.search> } để CMS kiểm tra khung đã hiện đúng mục chưa.
 * - Nhận { type: 'cms:goto', query }: trang có sẵn các khối data-cms-page (xem trước Chính sách vẽ mọi mục) và query có i
 *   → chỉ đổi khối đang hiện (tức thì); không có thì → router.replace sang cùng trang với query mới (vd. i=<mục chính sách>), không tải lại cả trang.
 * - Chặn chuyển trang khi bấm link (giữ khung đứng yên trên trang đang sửa); link neo (#…) thì cuộn tới phần tử đó trong khung; link nội bộ thì gửi
 *   { type: 'cms:navigate', path: <pathname> } để CMS tự mở trang sửa tương ứng (vd. mục chính sách khác).
 * Chỉ gửi/nhận tin với đúng trang cha và đúng origin của CMS. Không lưu gì ở đây – CMS lưu.
 */
const STYLE = `
[data-cms]{cursor:text;-webkit-user-select:text!important;user-select:text!important;outline:1.5px dashed transparent;outline-offset:3px;border-radius:4px;transition:outline-color .15s}
[data-cms]:hover{outline-color:color-mix(in srgb,var(--color-cta) 70%,transparent)}
[data-cms]:focus{outline:2px solid var(--color-cta);outline-offset:3px}
[data-cms]:empty::before{content:'(trống – bấm để nhập)';opacity:.55;font-style:italic}
[data-cms-img]{cursor:pointer}
[data-cms-img]:hover{outline:3px dashed var(--color-cta);outline-offset:-3px}
.cms-img-btn{position:absolute;top:14px;right:14px;z-index:60;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border:0;border-radius:999px;background:#fff;color:var(--color-earth-deep);font:600 15px/1 var(--font-body,inherit);box-shadow:0 8px 24px -8px rgb(58 42 30/.5);cursor:pointer;opacity:0;transform:translateY(-4px);transition:opacity .15s,transform .15s;pointer-events:none}
[data-cms-img]:hover>.cms-img-btn,.cms-img-btn:focus-visible{opacity:1;transform:none;pointer-events:auto}
.cms-img-btn:hover{background:var(--color-cta);color:#fff}
.cms-img-btn svg{width:18px;height:18px}
[data-cms-img][draggable=true]{cursor:grab}
.cms-dragging{opacity:.45}
.cms-drop-ok{outline:3px solid var(--color-cta)!important;outline-offset:-3px}
[data-cms][data-ph]:empty::before{content:attr(data-ph)}
.cms-ops{display:inline-flex;flex-wrap:wrap;gap:6px;vertical-align:middle;user-select:none}
.cms-ops--hover{opacity:0;transition:opacity .15s}
li:hover:not(:has(li:hover))>.cms-ops--hover,.cms-block:hover>.cms-ops--hover,.cms-ops--hover:focus-within{opacity:1}
.cms-op{display:inline-flex;align-items:center;min-height:32px;padding:0 12px;border:1.5px dashed color-mix(in srgb,var(--color-earth) 45%,transparent);border-radius:999px;background:#fff;color:var(--color-earth-deep);font:600 13px/1 var(--font-body,inherit);white-space:nowrap;cursor:pointer}
.cms-op:hover{border-style:solid;border-color:var(--color-cta);color:var(--color-cta)}
.cms-op--danger:hover{background:#fbeae5}
[data-cms-move]{cursor:grab}
.cms-ops--ghost .cms-op{border:0;background:none;padding:0;min-height:28px;font:italic 400 16px/1.5 var(--font-body,inherit);color:var(--color-muted);opacity:.7}
.cms-ops--ghost .cms-op:hover{color:var(--color-cta);opacity:1}
li:not(:hover):not(:focus-within)>.cms-label-empty{display:none}
.cms-trash.cms-trash--nav{left:auto;right:6px;top:50%;margin-top:-16px}
.cms-grip{position:absolute;left:-40px;top:2px;display:grid;place-items:center;width:28px;height:30px;border-radius:8px;color:var(--color-muted);cursor:grab;opacity:0;transition:opacity .15s,background .15s;user-select:none}
.cms-grip svg{width:18px;height:18px}
.cms-grip:hover{background:var(--color-cream);color:var(--color-earth-deep)}
.cms-grip:active{cursor:grabbing}
li:hover:not(:has(li:hover))>.cms-grip,tr:hover .cms-grip{opacity:1}
.cms-grip--row{left:auto;right:44px;top:8px}
.cms-trash{position:absolute;left:-76px;top:0;display:grid;place-items:center;width:32px;height:32px;padding:0;border:0;border-radius:8px;background:#fff;color:var(--color-muted);box-shadow:0 2px 8px -2px rgb(58 42 30/.3);cursor:pointer;opacity:0;transition:opacity .15s,color .15s,background .15s;user-select:none}
.cms-trash svg{width:17px;height:17px}
.cms-trash:hover{background:#fbeae5;color:var(--color-cta)}
li:hover:not(:has(li:hover))>.cms-trash,tr:hover .cms-trash,.cms-trash:focus-visible{opacity:1}
.cms-trash--row{left:auto;right:8px;top:8px}
.cms-zone{position:relative}
.cms-toggle-on,.cms-editing .cms-toggle-off{display:none}
.cms-editing .cms-toggle-on{display:inline}
.cms-editing .cms-toggle{border-style:solid;border-color:var(--color-cta);background:var(--color-cta);color:#fff}
.cms-editing::after{border-color:var(--color-cta)!important}
.cms-editing [data-cms]{cursor:text}
.cms-editing>.cms-zone-pin>.cms-zone-bar{opacity:1;transform:none;pointer-events:auto}
.cms-zone::after{content:'';position:absolute;inset:-12px;border:1.5px dashed transparent;border-radius:16px;pointer-events:none;transition:border-color .15s}
.cms-zone:hover::after{border-color:color-mix(in srgb,var(--color-earth) 30%,transparent)}
.cms-zone-pin{position:sticky;top:calc(84px + var(--cms-bar-h,72px) + 14px);z-index:60;height:0}
.cms-zone-bar{position:absolute;left:-12px;bottom:14px;display:flex;flex-wrap:wrap;align-items:center;gap:8px;max-width:calc(100% + 24px);padding:6px 8px 6px 12px;border-radius:14px;background:#fff;box-shadow:0 8px 24px -10px rgb(58 42 30/.45);opacity:0;transform:translateY(4px);transition:opacity .15s,transform .15s;pointer-events:none;user-select:none}
.cms-zone:hover>.cms-zone-pin>.cms-zone-bar,.cms-zone-bar:focus-within{opacity:1;transform:none;pointer-events:auto}
.cms-zone-bar::after{content:'';position:absolute;left:0;right:0;top:100%;height:18px}
.cms-zone-label{font:700 13px/1 var(--font-body,inherit);color:var(--color-earth-deep)}
.cms-zone-hint{font-size:12px;color:var(--color-muted)}
`

/** 2 ảnh đổi chỗ được khi đường dẫn chỉ khác số thứ tự (khớp sameGroup ở be/src/components/admin/VisualEditor.tsx) */
const group = (path: string | null) => (path ?? '').replace(/\d+/g, '#')

/** Nút "Đổi ảnh" gắn vào góc mỗi vùng ảnh sửa được (chỉ hiện khi rê chuột) để người sửa biết bấm vào đổi ảnh */
const IMG_BTN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/></svg>Đổi ảnh'

const text = (el: Element) => (el.textContent ?? '').replace(/ /g, ' ')

export function EditBridge({ origin }: { origin: string }) {
  const router = useRouter()
  // Báo CMS trang đang hiện sau mỗi lần chuyển (cms:at) để CMS gửi lại cms:goto nếu lệnh trước bị lạc
  const search = useSearchParams().toString()
  useEffect(() => {
    if (window.parent !== window) window.parent.postMessage({ type: 'cms:at', value: `?${search}` }, origin)
  }, [search, origin])
  useEffect(() => {
    if (window.parent === window) return
    const post = (msg: Record<string, unknown>) => window.parent.postMessage(msg, origin)

    const style = document.createElement('style')
    style.textContent = STYLE
    document.head.append(style)

    // Bật sửa cho mọi phần tử data-cms, kể cả phần tử render sau (slide hero…)
    const mode = (() => {
      const probe = document.createElement('div')
      probe.contentEditable = 'plaintext-only'
      return probe.contentEditable === 'plaintext-only' ? 'plaintext-only' : 'true'
    })()
    // Mục đang hiện khi trang vẽ sẵn nhiều mục (data-cms-page); giữ đúng mục sau khi CMS vẽ lại
    let page: string | null = null
    const showPage = () => {
      if (page === null) return
      document.querySelectorAll<HTMLElement>('[data-cms-page]').forEach((el) => {
        const hide = el.dataset.cmsPage !== page
        if (el.hidden !== hide) el.hidden = hide
      })
    }
    const enable = () => {
      showPage()
      // Chiều cao thanh nút từng vùng → khoảng dính khi cuộn: thanh nằm ngay dưới header (72px + 12px), không bị header che
      document.querySelectorAll<HTMLElement>('.cms-zone-bar').forEach((bar) => {
        const h = `${bar.offsetHeight}px`
        const zone = bar.closest<HTMLElement>('.cms-zone')
        if (zone && zone.style.getPropertyValue('--cms-bar-h') !== h) zone.style.setProperty('--cms-bar-h', h)
      })
      // Phần tử mới vẽ lại (sau khi CMS lưu nháp) trong vùng đang bật sửa: bật sửa luôn
      document.querySelectorAll<HTMLElement>('.cms-editing [data-cms-lazy]:not([data-cms])').forEach((el) => el.setAttribute('data-cms', el.dataset.cmsLazy ?? ''))
      document.querySelectorAll<HTMLElement>('.cms-editing [data-cms-move][draggable=true], .cms-editing a').forEach((el) => (el.draggable = false))
      document.querySelectorAll('[data-cms]:not([contenteditable])').forEach((el) => {
        el.setAttribute('contenteditable', mode)
        el.setAttribute('spellcheck', 'false')
      })
      const boxes = [...document.querySelectorAll<HTMLElement>('[data-cms-img]')]
      const count = new Map<string, number>()
      boxes.forEach((b) => count.set(group(b.dataset.cmsImg ?? null), (count.get(group(b.dataset.cmsImg ?? null)) ?? 0) + 1))
      boxes.forEach((box) => {
        // Kéo thả đổi chỗ: chỉ khi nhóm có từ 2 ảnh; ảnh bên trong không tự kéo riêng.
        // data-cms-noswap: ảnh gắn với chữ riêng (vd. logo + tên nhãn hàng) → không đổi chỗ riêng ảnh
        if ((count.get(group(box.dataset.cmsImg ?? null)) ?? 0) > 1 && !box.draggable && !box.hasAttribute('data-cms-noswap')) {
          box.draggable = true
          box.querySelectorAll('img').forEach((img) => (img.draggable = false))
        }
        if (box.querySelector(':scope > .cms-img-btn')) return
        if (getComputedStyle(box).position === 'static') box.style.position = 'relative'
        const btn = document.createElement('button')
        btn.type = 'button'
        btn.className = 'cms-img-btn'
        btn.innerHTML = IMG_BTN
        box.append(btn)
      })
    }
    // Ô cần đặt con trỏ sau khi CMS vẽ lại (dòng vừa thêm / dòng trên dòng vừa xóa)
    let pending: { path: string; until: number } | null = null
    const focusPending = () => {
      if (!pending) return
      if (Date.now() > pending.until) return void (pending = null)
      const el = document.querySelector<HTMLElement>(`[data-cms="${CSS.escape(pending.path)}"]`)
      if (!el) return
      pending = null
      el.focus()
      const sel = window.getSelection()
      sel?.selectAllChildren(el)
      sel?.collapseToEnd()
    }
    const focusLater = (path: string) => (pending = { path, until: Date.now() + 5000 })
    enable()
    const mo = new MutationObserver(() => {
      enable()
      focusPending()
    })
    mo.observe(document.body, { childList: true, subtree: true })

    const onInput = (e: Event) => {
      const el = (e.target as Element | null)?.closest?.('[data-cms]')
      if (el) post({ type: 'cms:text', path: el.getAttribute('data-cms'), value: text(el) })
    }
    const onKeyDown = (e: KeyboardEvent) => {
      // Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y: hoàn tác / làm lại theo lịch sử của CMS (không dùng hoàn tác riêng của ô chữ)
      const k = e.key.toLowerCase()
      if ((e.ctrlKey || e.metaKey) && !e.altKey && (k === 'z' || k === 'y')) {
        e.preventDefault()
        e.stopPropagation()
        post({ type: k === 'y' || e.shiftKey ? 'cms:redo' : 'cms:undo' })
        return
      }
      const el = (e.target as Element | null)?.closest?.('[data-cms]')
      if (!el) return
      // Không cho xuống dòng; không để phím (←/→ của slider…) chạy tiếp tới trang
      e.stopPropagation()
      const row = el.closest<HTMLElement>('[data-cms-arr]')
      if (row && !e.isComposing) rowKey(e, el, row)
      else if (e.key === 'Enter') e.preventDefault()
    }
    const sendOp = (path: string, value: Record<string, unknown>) => post({ type: 'cms:op', path, value })
    /** Ô chữ của chính dòng này (bỏ qua mục con lồng bên trong) */
    const ownFields = (row: HTMLElement) => [...row.querySelectorAll<HTMLElement>('[data-cms]')].filter((f) => f.closest('[data-cms-arr]') === row)
    const firstField = (kind: string) => (kind === 'row' ? 'c1' : 'text')
    const lastField = (kind: string) => (kind === 'row' ? 'c2' : 'text')
    const rowKey = (e: KeyboardEvent, el: Element, row: HTMLElement) => {
      const { cmsArr: arr = '', cmsKind: kind = '' } = row.dataset
      const i = Number(row.dataset.cmsI)
      const blank = ownFields(row).every((f) => !text(f).trim()) && !row.querySelector('[data-cms-arr]')
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        sendOp(arr, { op: 'insert', index: i + 1, kind })
        focusLater(`${arr}.${i + 1}.${firstField(kind)}`)
      } else if (e.key === 'Backspace' && !text(el).trim() && blank) {
        e.preventDefault()
        const { cmsBlockArr, cmsBlockI } = row.dataset
        if (cmsBlockArr && cmsBlockI !== undefined) return sendOp(cmsBlockArr, { op: 'remove', index: Number(cmsBlockI), kind: 'list' })
        if (row.dataset.cmsKeep !== undefined) return
        sendOp(arr, { op: 'remove', index: i, kind })
        if (i > 0) focusLater(`${arr}.${i - 1}.${lastField(kind)}`)
      } else if (e.key === 'Tab' && kind !== 'row') {
        e.preventDefault()
        if (!blank) return
        if (!e.shiftKey && kind === 'item' && i > 0) {
          // Thành mục con cuối của dòng trên
          const prev = row.parentElement?.children[i - 1]
          const n = prev ? prev.querySelectorAll(':scope > ul > li').length : 0
          sendOp(arr, { op: 'remove', index: i, kind })
          sendOp(`${arr}.${i - 1}.sub`, { op: 'insert', index: n, kind: 'line' })
          focusLater(`${arr}.${i - 1}.sub.${n}.text`)
        } else if (e.shiftKey && kind === 'line') {
          // Trả về cấp trên, ngay dưới dòng cha
          const m = /^(.*)\.(\d+)\.sub$/.exec(arr)
          if (!m) return
          const p = Number(m[2])
          sendOp(arr, { op: 'remove', index: i, kind })
          sendOp(m[1], { op: 'insert', index: p + 1, kind: 'item' })
          focusLater(`${m[1]}.${p + 1}.text`)
        }
      }
    }
    const onClick = (e: MouseEvent) => {
      const t = e.target as Element | null
      if (!t?.closest) return
      const op = t.closest<HTMLElement>('[data-cms-op]')
      if (op) {
        e.preventDefault()
        e.stopPropagation()
        const d = op.dataset
        post({ type: 'cms:op', path: d.cmsPath, value: { op: d.cmsOp, index: Number(d.cmsIndex), kind: d.cmsKind } })
        // Thêm dòng bằng nút → đặt con trỏ vào dòng mới để gõ luôn
        if (d.cmsOp === 'insert') {
          const at = `${d.cmsPath}.${d.cmsIndex}`
          if (d.cmsKind === 'list') focusLater(`${at}.items.0.text`)
          else if (d.cmsKind === 'item' || d.cmsKind === 'line') focusLater(`${at}.text`)
          else if (d.cmsKind === 'row') focusLater(`${at}.c1`)
        }
        return
      }
      // Bật/tắt sửa chữ của 1 vùng (vd. tên các mục trong Mục lục)
      const toggle = t.closest('[data-cms-toggle]')
      if (toggle) {
        e.preventDefault()
        e.stopPropagation()
        const zone = toggle.closest('.cms-zone')
        if (!zone) return
        const on = zone.classList.toggle('cms-editing')
        zone.querySelectorAll<HTMLElement>('[data-cms-lazy]').forEach((el) => {
          if (on) el.setAttribute('data-cms', el.dataset.cmsLazy ?? '')
          else {
            el.removeAttribute('data-cms')
            el.removeAttribute('contenteditable')
          }
        })
        // Đang sửa chữ thì tạm tắt kéo thả (cả kéo link mặc định của trình duyệt) để đặt con trỏ, bôi chọn chữ được
        zone.querySelectorAll<HTMLElement>('[data-cms-move], a').forEach((el) => (el.draggable = !on))
        // Đổi thuộc tính không kích hoạt MutationObserver (chỉ theo dõi thêm/bớt nút) → tự bật contenteditable ngay
        enable()
        if (on) zone.querySelector<HTMLElement>('[data-cms]')?.focus()
        else (document.activeElement as HTMLElement | null)?.blur()
        return
      }
      if (t.closest('.cms-editing a')) {
        // Đang sửa tên mục: bấm vào mục không chuyển trang
        e.preventDefault()
        e.stopPropagation()
        return
      }
      const btn = t.closest('.cms-img-btn')
      if (btn) {
        e.preventDefault()
        e.stopPropagation()
        post({ type: 'cms:pick-image', path: btn.parentElement?.getAttribute('data-cms-img') })
        return
      }
      if (t.closest('[data-cms]')) {
        if (t.closest('a')) e.preventDefault()
        e.stopPropagation()
        return
      }
      const imgBox = t.closest('[data-cms-img]')
      const control = t.closest('a, button')
      // Ảnh: bấm vào vùng ảnh (hoặc nút chỉ chứa ảnh, vd. ô ảnh cửa hàng) → chọn ảnh khác
      if (imgBox && (!control || !imgBox.contains(control) || control.querySelector('img'))) {
        e.preventDefault()
        e.stopPropagation()
        post({ type: 'cms:pick-image', path: imgBox.getAttribute('data-cms-img') })
        return
      }
      const a = t.closest('a')
      if (a) {
        e.preventDefault()
        // Link neo trong trang (vd. mục lục Chính sách): cuộn tới mục ngay trong khung
        const href = a.getAttribute('href') ?? ''
        if (href.startsWith('#')) {
          document.getElementById(decodeURIComponent(href.slice(1)))?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          return
        }
        const url = new URL(a.href, location.href)
        if (url.origin === location.origin) post({ type: 'cms:navigate', path: url.pathname })
      }
    }
    const onMessage = (e: MessageEvent) => {
      if (e.source !== window.parent || e.origin !== origin) return
      const d = e.data as { type?: string; path?: unknown; src?: unknown; alt?: unknown }
      if (d?.type === 'cms:refresh') {
        router.refresh()
        return
      }
      if (d?.type === 'cms:sync') {
        // Hoàn tác / Hủy trong CMS: đặt lại chữ đang hiện cho khớp dữ liệu (sửa thẳng nút chữ để React vẫn giữ được nút đó)
        const texts = (d as { texts?: unknown }).texts
        if (!texts || typeof texts !== 'object') return
        document.querySelectorAll<HTMLElement>('[data-cms]').forEach((el) => {
          const want = (texts as Record<string, unknown>)[el.dataset.cms ?? '']
          if (typeof want !== 'string' || text(el) === want.replace(/\u00a0/g, ' ')) return
          const only = el.childNodes.length === 1 ? el.firstChild : null
          if (only?.nodeType === Node.TEXT_NODE) only.nodeValue = want
          else el.textContent = want
        })
        return
      }
      if (d?.type === 'cms:goto' && typeof (d as { query?: unknown }).query === 'string') {
        // Đổi trang trong khung (vd. mục chính sách khác) không tải lại cả trang
        const q = new URLSearchParams((d as { query: string }).query)
        const u = new URL(location.href)
        q.forEach((v, k) => u.searchParams.set(k, v))
        // Trang vẽ sẵn mọi mục (data-cms-page): chỉ đổi mục đang hiện, tức thì, không gọi máy chủ
        const i = q.get('i')
        if (i !== null && document.querySelector(`[data-cms-page="${CSS.escape(i)}"]`)) {
          page = i
          showPage()
          window.history.replaceState(null, '', u.pathname + u.search)
          window.scrollTo(0, 0)
          return
        }
        router.replace(u.pathname + u.search)
        return
      }
      if (d?.type !== 'cms:set-image' || typeof d.path !== 'string' || typeof d.src !== 'string') return
      document.querySelectorAll(`[data-cms-img="${CSS.escape(d.path)}"] img`).forEach((img) => {
        img.removeAttribute('srcset')
        img.setAttribute('src', d.src as string)
        if (typeof d.alt === 'string' && img.getAttribute('alt')) img.setAttribute('alt', d.alt)
      })
    }

    // Kéo thả đổi chỗ ảnh cùng nhóm
    // + kéo thả đổi thứ tự phần tử cùng mảng (data-cms-move)
    let dragged: HTMLElement | null = null
    // Đang kéo dòng: tìm phần tử gần nhất CÙNG mảng (bỏ qua mục con lồng bên trong mang mảng khác)
    const boxOf = (t: EventTarget | null) =>
      ((t as Element | null)?.closest?.(
        dragged?.dataset.cmsMove ? `[data-cms-move="${CSS.escape(dragged.dataset.cmsMove)}"]` : '[data-cms-move], [data-cms-img]',
      ) as HTMLElement | null) ?? null
    const canDrop = (box: HTMLElement | null): box is HTMLElement =>
      !!box &&
      !!dragged &&
      box !== dragged &&
      (dragged.dataset.cmsMove
        ? box.dataset.cmsMove === dragged.dataset.cmsMove
        : group(box.dataset.cmsImg ?? null) === group(dragged.dataset.cmsImg ?? null))
    const clearDrop = () => document.querySelectorAll('.cms-drop-ok').forEach((el) => el.classList.remove('cms-drop-ok'))
    const onDragStart = (e: DragEvent) => {
      // Dòng/hàng có chữ sửa được: chỉ kéo từ tay nắm (data-cms-grip), kéo ở chữ là bôi chọn chữ
      const grip = (e.target as Element | null)?.closest?.('[data-cms-grip]')
      const box = grip ? grip.closest<HTMLElement>('[data-cms-move]') : boxOf(e.target)
      if (!box || !(grip || box.draggable)) return
      if (grip) e.dataTransfer?.setDragImage(box, 16, 16)
      if (box.dataset.cmsMove) e.stopPropagation()
      dragged = box
      box.classList.add('cms-dragging')
      e.dataTransfer?.setData('text/plain', box.dataset.cmsImg ?? '')
      if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move'
    }
    const onDragOver = (e: DragEvent) => {
      const box = boxOf(e.target)
      if (!canDrop(box)) return
      e.preventDefault()
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move'
      if (!box.classList.contains('cms-drop-ok')) {
        clearDrop()
        box.classList.add('cms-drop-ok')
      }
    }
    const onDrop = (e: DragEvent) => {
      const box = boxOf(e.target)
      if (!canDrop(box) || !dragged) return
      e.preventDefault()
      if (dragged.dataset.cmsMove) {
        post({ type: 'cms:op', path: dragged.dataset.cmsMove, value: { op: 'move', index: Number(dragged.dataset.cmsIndex), to: Number(box.dataset.cmsIndex) } })
        clearDrop()
        return
      }
      // Đổi ảnh hiển thị ngay trong khung
      const a = dragged.querySelector('img')
      const b = box.querySelector('img')
      if (a && b) {
        for (const attr of ['src', 'srcset', 'alt']) {
          const va = a.getAttribute(attr)
          const vb = b.getAttribute(attr)
          if (vb === null) a.removeAttribute(attr)
          else a.setAttribute(attr, vb)
          if (va === null) b.removeAttribute(attr)
          else b.setAttribute(attr, va)
        }
      }
      post({ type: 'cms:swap-image', path: dragged.dataset.cmsImg, value: box.dataset.cmsImg })
      clearDrop()
    }
    const onDragEnd = () => {
      dragged?.classList.remove('cms-dragging')
      dragged = null
      clearDrop()
    }

    document.addEventListener('dragstart', onDragStart, true)
    document.addEventListener('dragover', onDragOver, true)
    document.addEventListener('drop', onDrop, true)
    document.addEventListener('dragend', onDragEnd, true)
    document.addEventListener('input', onInput, true)
    document.addEventListener('keydown', onKeyDown, true)
    document.addEventListener('click', onClick, true)
    window.addEventListener('message', onMessage)
    return () => {
      mo.disconnect()
      style.remove()
      document.querySelectorAll('.cms-img-btn').forEach((b) => b.remove())
      document.removeEventListener('dragstart', onDragStart, true)
      document.removeEventListener('dragover', onDragOver, true)
      document.removeEventListener('drop', onDrop, true)
      document.removeEventListener('dragend', onDragEnd, true)
      document.removeEventListener('input', onInput, true)
      document.removeEventListener('keydown', onKeyDown, true)
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('message', onMessage)
    }
  }, [origin, router])

  return null
}
