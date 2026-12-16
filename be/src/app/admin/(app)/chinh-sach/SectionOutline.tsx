import { useState, type Dispatch, type SetStateAction } from 'react'
import { useConfirm } from '@/components/ui/Confirm'
import { Button, IconButton } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { slugify } from '@/lib/shared'
import type { PolicyValue } from './PolicyForm'

/**
 * Mục lục trang Chính sách ở dạng form (/admin/chinh-sach): kéo thả (hoặc nút lên/xuống) để đổi thứ tự, thêm/xóa mục,
 * bấm tên mục để sửa nội dung mục đó ngay bên cạnh. Số thứ tự trên web tính theo vị trí nên tự đổi.
 */
export function SectionOutline({
  v,
  setV,
  current,
  onSelect,
  errors,
}: {
  v: PolicyValue
  setV: Dispatch<SetStateAction<PolicyValue>>
  /** Vị trí mục đang sửa */
  current: number
  onSelect: (i: number) => void
  errors: Record<string, string>
}) {
  const confirm = useConfirm()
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
    // Giữ đúng mục đang sửa sau khi đổi thứ tự
    if (current === from) onSelect(to)
    else if (from < current && to >= current) onSelect(current - 1)
    else if (from > current && to <= current) onSelect(current + 1)
  }
  const add = () => {
    onSelect(v.sections.length)
    setV((s) => {
      const used = new Set(s.sections.map((x) => x.anchor))
      let anchor = slugify('Mục mới') || 'muc-moi'
      for (let n = 2; used.has(anchor); n++) anchor = `muc-moi-${n}`
      const blank = { label: '', text: 'Nhập nội dung', anchor: '', sub: [] }
      return { ...s, sections: [...s.sections, { title: 'Mục mới', anchor, intro: '', blocks: [{ blockType: 'list' as const, items: [blank] }] }] }
    })
  }
  const remove = async (i: number) => {
    const ok = await confirm({
      title: `Xóa mục “${v.sections[i].title || `Mục ${i + 1}`}”?`,
      message: 'Toàn bộ nội dung trong mục sẽ bị xóa. Có thể bấm Ctrl+Z để lấy lại trước khi lưu.',
      confirmLabel: 'Xóa mục',
      danger: true,
    })
    if (!ok) return
    setV((s) => ({ ...s, sections: s.sections.filter((_, j) => j !== i) }))
    if (i < current || (i === current && current > 0)) onSelect(current - 1)
  }

  return (
    <aside className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-3 lg:min-h-0 lg:overflow-y-auto">
      <div className="px-1">
        <h2 className="font-semibold text-earth-deep">Mục lục</h2>
        <p className="text-[0.8125rem] text-muted">Kéo để đổi thứ tự; bấm tên mục để sửa nội dung.</p>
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
              over === i && drag !== i ? 'border-terracotta bg-sand-soft' : i === current ? 'border-line bg-sand-soft' : 'border-transparent hover:bg-ivory'
            } ${drag === i ? 'opacity-50' : ''}`}
          >
            <span className="cursor-grab text-muted active:cursor-grabbing" aria-hidden>
              <Icon name="grip" size={16} />
            </span>
            <span className="w-6 shrink-0 text-right text-sm font-semibold text-terracotta-deep">{i + 1}.</span>
            <button type="button" onClick={() => onSelect(i)} aria-current={i === current ? 'true' : undefined} className="min-h-8 min-w-0 flex-1 text-left">
              <span className={`block truncate text-sm ${i === current ? 'font-semibold text-earth-deep' : 'text-ink'}`} title={s.title}>
                {s.title || 'Mục chưa có tên'}
              </span>
              {errors[`sections.${i}.anchor`] && <span className="block text-xs text-rose-deep">{errors[`sections.${i}.anchor`]}</span>}
            </button>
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
      <p className="px-1 text-[0.8125rem] text-muted">Mục mới hiện ở cuối danh sách.</p>
    </aside>
  )
}
