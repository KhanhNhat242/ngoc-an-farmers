'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Card, Notice } from '@/components/ui/Layout'
import { TextAreaField, TextField } from '@/components/ui/Field'
import { Repeater } from '@/components/admin/Repeater'
import { ContentShell, useContentForm, type ContentHeader } from '@/components/admin/ContentForm'
import type { ArrayOp, PreviewInfo } from '@/components/admin/VisualEditor'
import { saveContentAction } from '../content-actions'
import { SectionOutline } from './SectionOutline'
import { useConfirm } from '@/components/ui/Confirm'

/** Hỏi trước khi rời trang còn thay đổi chưa lưu (dùng chung với SectionOutline) */
export const LEAVE_DIRTY = {
  title: 'Rời trang khi chưa lưu?',
  message: 'Các thay đổi chưa lưu ở trang này sẽ bị bỏ. Muốn giữ thì bấm “Không, quay lại” rồi “Lưu và cập nhật web”.',
  confirmLabel: 'Rời trang, bỏ thay đổi',
}

type Line = { label: string; text: string; anchor: string }
type Item = Line & { sub: Line[] }
type Block = { blockType: 'list'; items: Item[] } | { blockType: 'table'; caption: string; head1: string; head2: string; rows: { c1: string; c2: string }[] }
export type PolicySectionValue = { title: string; anchor: string; intro: string; blocks: Block[] }
export type PolicyValue = { title: string; lead: string; sections: PolicySectionValue[] }

const line = (): Line => ({ label: '', text: '', anchor: '' })

/**
 * Mẫu phần tử mới cho nút thêm trong khung sửa (fe/components/cms/EditOps.tsx): dòng, mục con, danh sách, bảng, hàng, mục.
 * Bảng/hàng mới có sẵn chữ mẫu vì các ô bảng bắt buộc nhập.
 */
const POLICY_TEMPLATES: Record<string, (v: PolicyValue) => unknown> = {
  item: (): Item => ({ ...line(), sub: [] }),
  line,
  list: (): Block => ({ blockType: 'list', items: [{ ...line(), sub: [] }] }),
  table: (): Block => ({ blockType: 'table', caption: 'Bảng mới', head1: 'Cột 1', head2: 'Cột 2', rows: [{ c1: 'Nội dung', c2: 'Nội dung' }] }),
  row: () => ({ c1: 'Nội dung', c2: 'Nội dung' }),
  section: (v): PolicySectionValue => {
    const used = new Set(v.sections.map((x) => x.anchor))
    let anchor = 'muc-moi'
    for (let n = 2; used.has(anchor); n++) anchor = `muc-moi-${n}`
    return { title: 'Mục mới', anchor, intro: '', blocks: [{ blockType: 'list', items: [{ ...line(), sub: [] }] }] }
  },
}

/** Đổi khi thêm/xóa/đổi thứ tự mục, khối, dòng, hàng → lưu nháp xong tải lại khung để khớp */
const policyStructure = (v: PolicyValue) =>
  v.sections
    .map((s) => `${s.anchor}:${s.blocks.map((b) => (b.blockType === 'list' ? `l${b.items.map((it) => it.sub.length).join('.')}` : `t${b.rows.length}`)).join(',')}`)
    .join('|')

function LineFields({ l, up, err }: { l: Line; up: (p: Partial<Line>) => void; err: (k: string) => string | undefined }) {
  return (
    <div className="grid gap-3 md:grid-cols-[1fr_12rem]">
      <TextField label="Nhãn in đậm" value={l.label} onValue={(x) => up({ label: x })} maxLength={160} error={err('label')} />
      <TextField label="Neo (#)" value={l.anchor} onValue={(x) => up({ anchor: x })} placeholder="vd. phi-giao-hang" error={err('anchor')} />
      <TextAreaField className="md:col-span-2" label="Nội dung" rows={2} maxLength={1500} value={l.text} onValue={(x) => up({ text: x })} error={err('text')} />
    </div>
  )
}

const RULE_NOTICE = (
  <Notice tone="warn" title="Phải khớp chính sách đã chốt">
    Mọi con số (phí giao, thời gian, đặt cọc, đổi trả, ưu đãi…) phải đúng REQUIREMENTS mục 14 và file cấu hình <code>fe/config/policy.ts</code>. Giỏ hàng và form đặt hàng trên web đọc số từ file cấu hình đó, không đọc từ trang này – sửa số ở đây mà không sửa file sẽ làm web nói hai kiểu.
  </Notice>
)

/** Tiêu đề chung + mô tả của cả trang Chính sách */
function PageFields({ v, setV, errors }: { v: PolicyValue; setV: (f: (s: PolicyValue) => PolicyValue) => void; errors: Record<string, string> }) {
  return (
    <div className="grid gap-4">
      <TextField label="Tiêu đề chung" hint="Hiện ở đường dẫn trên banner mỗi mục và tiêu đề tab trình duyệt." required value={v.title} onValue={(x) => setV((s) => ({ ...s, title: x }))} maxLength={120} error={errors.title} />
      <TextAreaField label="Mô tả" hint="Không hiện trên trang; dùng làm mô tả cho Google khi mục không có đoạn mở đầu." required rows={3} maxLength={600} value={v.lead} onValue={(x) => setV((s) => ({ ...s, lead: x }))} error={errors.lead} />
    </div>
  )
}

/**
 * /admin/chinh-sach (chỉ khi chưa có mục nào; có mục thì chuyển thẳng tới mục 1): tiêu đề chung, mô tả và mục lục (thêm, kéo đổi thứ tự, xóa). Web không có trang tổng
 * (/chinh-sach-ban-hang chuyển tới mục đầu) nên khung xem trước hiện mục đầu tiên.
 * Nội dung từng mục sửa ở trang riêng /admin/chinh-sach/<mã mục> (PolicySectionForm).
 */
export function PolicyOverviewForm({ initial, preview, previewOff, header }: { header: ContentHeader; initial: PolicyValue; preview: PreviewInfo | null; previewOff?: string }) {
  const router = useRouter()
  const form = useContentForm(initial, (d) => saveContentAction('policy-page', d), () => router.refresh())
  const { v, setV, errors } = form
  const outline = <SectionOutline v={v} setV={setV} saved={initial.sections.map((s) => s.anchor)} dirty={form.dirty} errors={errors} />
  return (
    <ContentShell
      header={header}
      slug="policy-page"
      form={form}
      preview={preview}
      previewOff={previewOff}
      onNavigate={usePolicyNavigate(form.dirty)}
      templates={POLICY_TEMPLATES}
      structureKey={policyStructure(v)}
    >
      <div className="flex flex-col gap-6">
        {RULE_NOTICE}
        <Card>
          <PageFields v={v} setV={setV} errors={errors} />
        </Card>
        <div className="max-w-xl">{outline}</div>
      </div>
    </ContentShell>
  )
}

/**
 * Bấm mục lục / Mục trước / Mục sau trong khung xem trước → mở trang sửa của mục đó trong CMS
 * (khung chặn link của web để bấm chữ là sửa chữ). Còn thay đổi chưa lưu thì hỏi lại.
 */
function usePolicyNavigate(dirty: boolean, current?: string) {
  const router = useRouter()
  const confirm = useConfirm()
  return useCallback(
    async (path: string) => {
      const m = /^\/chinh-sach-ban-hang\/([^/]+)\/?$/.exec(path)
      if (!m) return
      const anchor = decodeURIComponent(m[1])
      if (anchor === current) return
      if (dirty && !(await confirm(LEAVE_DIRTY))) return
      router.push(`/admin/chinh-sach/${encodeURIComponent(anchor)}`)
    },
    [dirty, current, router, confirm],
  )
}

/**
 * Trang sửa 1 mục (/admin/chinh-sach/<mã mục>): khung xem trước hiện đúng trang của mục trên web.
 * Lưu cả trang Chính sách (1 tài liệu); đổi mã mục thì chuyển sang đường dẫn mới sau khi lưu.
 */
export function PolicySectionForm({ initial, index, preview, previewOff, header }: { header: ContentHeader; initial: PolicyValue; index: number; preview: PreviewInfo | null; previewOff?: string }) {
  const router = useRouter()
  // Vị trí mục đang sửa: đổi khi kéo đổi thứ tự mục lục ngay trong khung
  const [cur, setCur] = useState(index)
  const form = useContentForm(
    initial,
    (d) => saveContentAction('policy-page', d),
    (d) => {
      const anchor = d.sections[cur]?.anchor
      const want = anchor && `/admin/chinh-sach/${encodeURIComponent(anchor)}`
      if (want && want !== window.location.pathname) router.replace(want)
      else router.refresh()
    },
  )
  // Bấm mục khác trong khung: đổi mục ngay tại chỗ (cùng bản đang sửa, không mất thay đổi chưa lưu, không tải lại khung),
  // chỉ đổi đường dẫn trên thanh địa chỉ
  const fallbackNavigate = usePolicyNavigate(form.dirty, initial.sections[index]?.anchor)
  const sections = form.v.sections
  const onNavigate = useCallback(
    (path: string) => {
      const m = /^\/chinh-sach-ban-hang\/([^/]+)\/?$/.exec(path)
      const to = m ? sections.findIndex((s) => s.anchor === decodeURIComponent(m[1])) : -1
      if (to < 0) return fallbackNavigate(path)
      setCur(to)
    },
    [sections, fallbackNavigate],
  )
  // Kéo đổi thứ tự / xóa mục trong mục lục của khung: giữ đúng mục đang mở (xóa chính mục đang mở → mở mục ngay trên)
  const onArrayOp = useCallback((path: string, o: ArrayOp) => {
    if (path !== 'sections') return
    const at = o.index
    if (o.op === 'remove') setCur((c) => (at < c ? c - 1 : at === c ? Math.max(0, c - 1) : c))
    else if (o.op === 'move' && o.to !== undefined) {
      const to = o.to
      setCur((c) => (c === at ? to : at < c && to >= c ? c - 1 : at > c && to <= c ? c + 1 : c))
    }
  }, [])
  const { v, setV, errors } = form
  const sec = v.sections[cur] ?? v.sections[0]
  // Đổi mục đang mở (bấm mục khác, xóa mục) → đổi đường dẫn trên thanh địa chỉ, không tải lại trang
  const curAnchor = sec?.anchor
  const lastCur = useRef(cur)
  useEffect(() => {
    if (lastCur.current === cur) return
    lastCur.current = cur
    if (curAnchor) window.history.replaceState(null, '', `/admin/chinh-sach/${encodeURIComponent(curAnchor)}`)
  }, [cur, curAnchor])
  const upSec = (p: Partial<PolicySectionValue>) => setV((s) => ({ ...s, sections: s.sections.map((x, i) => (i === cur ? { ...x, ...p } : x)) }))
  return (
    <ContentShell
      header={{
        ...header,
        title: `${cur + 1}. ${sec.title}`,
        description: `Trang trên web: /chinh-sach-ban-hang/${sec.anchor}.${header.description ? ` ${header.description}` : ''}`,
      }}
      slug="policy-page"
      form={form}
      preview={preview && { ...preview, query: `i=${cur}` }}
      previewOff={previewOff}
      onNavigate={onNavigate}
      templates={POLICY_TEMPLATES}
      onArrayOp={onArrayOp}
      structureKey={policyStructure(v)}
    >
      <div className="flex flex-col gap-6">
        {RULE_NOTICE}
        <Card>
          <SectionFields sec={sec} si={cur} upSec={upSec} errors={errors} />
        </Card>
        <Card title="Thông tin chung của trang" description="Dùng cho mọi mục.">
          <PageFields v={v} setV={setV} errors={errors} />
        </Card>
      </div>
    </ContentShell>
  )
}

/** Các ô của 1 mục: tiêu đề, mã mục, đoạn mở đầu, danh sách và bảng */
function SectionFields({ sec, si, upSec, errors }: { sec: PolicySectionValue; si: number; upSec: (p: Partial<PolicySectionValue>) => void; errors: Record<string, string> }) {
  const e = (k: string) => errors[`sections.${si}.${k}`]
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 md:grid-cols-[1fr_12rem]">
        <TextField label="Tiêu đề mục" required value={sec.title} onValue={(x) => upSec({ title: x })} maxLength={160} error={e('title')} />
        <TextField label="Mã mục (đường dẫn)" required value={sec.anchor} onValue={(x) => upSec({ anchor: x })} placeholder="vd. giao-hang" error={e('anchor')} hint={`Trang của mục: /chinh-sach-ban-hang/${sec.anchor || '…'}`} />
        <TextAreaField className="md:col-span-2" label="Đoạn mở đầu" rows={2} maxLength={1000} value={sec.intro} onValue={(x) => upSec({ intro: x })} error={e('intro')} />
      </div>
      <Repeater
        items={sec.blocks}
        onChange={(blocks) => upSec({ blocks })}
        make={(): Block => ({ blockType: 'list', items: [] })}
        max={10}
        addLabel="Thêm danh sách"
        itemLabel={(b) => (b.blockType === 'list' ? `Danh sách (${b.items.length} dòng)` : `Bảng: ${b.caption || 'chưa đặt tên'}`)}
        render={(b, bi, upBlock) => {
          const be = (k: string) => errors[`sections.${si}.blocks.${bi}.${k}`]
          if (b.blockType === 'table') {
            const up = upBlock as (p: Partial<Extract<Block, { blockType: 'table' }>>) => void
            return (
              <div className="flex flex-col gap-3">
                <TextField label="Chú thích bảng" required value={b.caption} onValue={(x) => up({ caption: x })} maxLength={160} error={be('caption')} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <TextField label="Tên cột 1" required value={b.head1} onValue={(x) => up({ head1: x })} maxLength={80} error={be('head1')} />
                  <TextField label="Tên cột 2" required value={b.head2} onValue={(x) => up({ head2: x })} maxLength={80} error={be('head2')} />
                </div>
                <Repeater
                  items={b.rows}
                  onChange={(rows) => up({ rows })}
                  make={() => ({ c1: '', c2: '' })}
                  max={40}
                  addLabel="Thêm hàng"
                  itemLabel={(r, i) => r.c1 || `Hàng ${i + 1}`}
                  render={(r, ri, upRow) => (
                    <div className="grid gap-3 sm:grid-cols-[1fr_2fr]">
                      <TextField label={b.head1 || 'Cột 1'} value={r.c1} onValue={(x) => upRow({ c1: x })} maxLength={200} error={be(`rows.${ri}.c1`)} />
                      <TextAreaField label={b.head2 || 'Cột 2'} rows={2} maxLength={1500} value={r.c2} onValue={(x) => upRow({ c2: x })} error={be(`rows.${ri}.c2`)} />
                    </div>
                  )}
                />
              </div>
            )
          }
          const up = upBlock as (p: Partial<Extract<Block, { blockType: 'list' }>>) => void
          return (
            <Repeater
              items={b.items}
              onChange={(items) => up({ items })}
              make={() => ({ ...line(), sub: [] })}
              max={40}
              addLabel="Thêm dòng"
              itemLabel={(it, i) => it.label || it.text.slice(0, 50) || `Dòng ${i + 1}`}
              render={(it, ii, upItem) => (
                <div className="flex flex-col gap-3">
                  <LineFields l={it} up={upItem} err={(k) => be(`items.${ii}.${k}`)} />
                  <div className="border-l-2 border-sand pl-3">
                    <Repeater
                      items={it.sub}
                      onChange={(sub) => upItem({ sub })}
                      make={line}
                      max={20}
                      addLabel="Thêm ý con"
                      itemLabel={(s, i) => s.label || s.text.slice(0, 40) || `Ý con ${i + 1}`}
                      render={(s, si2, upSub) => <LineFields l={s} up={upSub} err={(k) => be(`items.${ii}.sub.${si2}.${k}`)} />}
                    />
                  </div>
                </div>
              )}
            />
          )
        }}
      />
      {sec.blocks.length < 10 && (
        <Button type="button" size="sm" variant="ghost" icon="plus" className="self-start" onClick={() => upSec({ blocks: [...sec.blocks, { blockType: 'table', caption: '', head1: '', head2: '', rows: [] }] })}>
          Thêm bảng
        </Button>
      )}
    </div>
  )
}
