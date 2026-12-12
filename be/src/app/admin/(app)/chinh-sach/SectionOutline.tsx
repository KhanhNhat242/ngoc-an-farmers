import { useState, type Dispatch, type SetStateAction } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useConfirm } from '@/components/ui/Confirm'
import { Button, IconButton, buttonClass } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { slugify } from '@/lib/shared'
import { LEAVE_DIRTY, type PolicyValue } from './PolicyForm'

/**
 * Mục lục trang Chính sách (trang tổng /admin/chinh-sach): kéo thả (hoặc nút lên/xuống) để đổi thứ tự, thêm/xóa mục.
 * Số thứ tự trên web tính theo vị trí nên tự đổi; khung xem trước tải lại sau mỗi thay đổi.
 * Mỗi mục đã lưu có nút "Sửa" mở trang sửa riêng của mục (/admin/chinh-sach/<mã mục>); mục mới phải lưu trước.
 */
export function SectionOutline({
  v,
  setV,
  saved,
  dirty,
  errors,
}: {
  v: PolicyValue
  setV: Dispatch<SetStateAction<PolicyValue>>
  /** Mã các mục đã lưu (có trang sửa riêng) */
  saved: string[]
  dirty: boolean
  errors: Record<string, string>
}) {
  const confirm = useConfirm()
  const router = useRouter()
  const [drag, setDrag] = useState<number | null>(null)
  const [over, setOver] = useState<number | null>(null)

  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= v.sections.length) return
    setV((s) => {
      const sections = [...s.sections]
      const [it] = sections.splice(from, 1)
      sections.splice(to, 0, it)
      return { ...s, sections }
    })
  }
  const add = () =>
    setV((s) => {
      const used = new Set(s.sections.map((x) => x.anchor))
      let anchor = slugify('Mục mới') || 'muc-moi'
      for (let n = 2; used.has(anchor); n++) anchor = `muc-moi-${n}`
      const blank = { label: '', text: 'Nhập nội dung', anchor: '', sub: [] }
      return { ...s, sections: [...s.sections, { title: 'Mục mới', anchor, intro: '', blocks: [{ blockType: 'list' as const, items: [blank] }] }] }
    })
  const remove = async (i: number) => {
    const ok = await confirm({
      title: `Xóa mục “${v.sections[i].title || `Mục ${i + 1}`}”?`,
      message: 'Toàn bộ nội dung trong mục sẽ bị xóa. Có thể bấm Ctrl+Z để lấy lại trước khi lưu.',
      confirmLabel: 'Xóa mục',
      danger: true,
    })
    if (!ok) return
    setV((s) => ({ ...s, sections: s.sections.filter((_, j) => j !== i) }))
  }

  return (
    <aside className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-3 lg:min-h-0 lg:overflow-y-auto">
      <div className="px-1">
        <h2 className="font-semibold text-earth-deep">Mục lục</h2>
        <p className="text-[0.8125rem] text-muted">Kéo để đổi thứ tự; bấm “Sửa” để sửa nội dung mục.</p>
      </div>
      <ol className="flex flex-col gap-1">
        {v.sections.map((s, i) => (
          <li
            key={s.anchor || i}
            draggable
            onDragStart={(e) => {
              setDrag(i)
              e.dataTransfer.effectAllowed = 'move'
            }}
            onDragOver={(e) => {
              e.preventDefault()
              setOver(i)
            }}
            onDragLeave={() => setOver((o) => (o === i ? null : o))}
            onDrop={(e) => {
              e.preventDefault()
              if (drag !== null) move(drag, i)
              setDrag(null)
              setOver(null)
            }}
            onDragEnd={() => {
              setDrag(null)
              setOver(null)
            }}
            className={`group flex items-center gap-1 rounded-lg border px-1.5 py-1 transition-colors ${
              over === i && drag !== i ? 'border-terracotta bg-sand-soft' : 'border-transparent hover:bg-ivory'
            } ${drag === i ? 'opacity-50' : ''}`}
          >
            <span className="cursor-grab text-muted active:cursor-grabbing" aria-hidden>
              <Icon name="grip" size={16} />
            </span>
            <span className="w-6 shrink-0 text-right text-sm font-semibold text-terracotta-deep">{i + 1}.</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm text-ink" title={s.title}>
                {s.title || 'Mục chưa có tên'}
              </span>
              {errors[`sections.${i}.anchor`] && <span className="block text-xs text-rose-deep">{errors[`sections.${i}.anchor`]}</span>}
            </span>
            {saved.includes(s.anchor) ? (
              <Link
                href={`/admin/chinh-sach/${s.anchor}`}
                onClick={async (e) => {
                  if (!dirty) return
                  e.preventDefault()
                  if (await confirm(LEAVE_DIRTY)) router.push(`/admin/chinh-sach/${s.anchor}`)
                }}
                className={buttonClass('secondary', 'sm', '!min-h-8 shrink-0')}
              >
                Sửa
              </Link>
            ) : (
              <span className="shrink-0 rounded-md bg-sand-soft px-2 py-1 text-xs text-earth" title="Bấm “Lưu và cập nhật web” để mở trang sửa của mục này">
                Chưa lưu
              </span>
            )}
            <span className="flex opacity-70 group-hover:opacity-100">
              <IconButton icon="arrow-up" label={`Đưa mục ${i + 1} lên`} disabled={i === 0} onClick={() => move(i, i - 1)} className="!size-8" />
              <IconButton icon="arrow-down" label={`Đưa mục ${i + 1} xuống`} disabled={i === v.sections.length - 1} onClick={() => move(i, i + 1)} className="!size-8" />
              <IconButton icon="trash" label={`Xóa mục ${i + 1}`} onClick={() => remove(i)} className="!size-8 hover:!text-rose-deep" />
            </span>
          </li>
        ))}
      </ol>
      <Button size="sm" icon="plus" onClick={add} className="self-start">
        Thêm mục
      </Button>
      <p className="px-1 text-[0.8125rem] text-muted">Mục mới hiện ở cuối danh sách. Lưu xong bấm “Sửa” để viết nội dung.</p>
    </aside>
  )
}
