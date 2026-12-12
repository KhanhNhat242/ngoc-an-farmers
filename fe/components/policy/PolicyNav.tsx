import Link from 'next/link'
import { policySectionHref } from '@/config/policy'
import { cx } from '@/lib/format'
import { EditTrash } from '@/components/cms/EditOps'

type NavItem = { id: string; title: string }

/**
 * Mục lục trang mục chính sách (F10, theo mẫu khách 08/12/2026): mỗi mục là 1 trang riêng, mục đang xem tô nền nâu đất.
 * Desktop: cột trái dính khi cuộn. Mobile: thu gọn trong <details>.
 * `edit` (trình sửa CMS): kéo thả đổi thứ tự (data-cms-move), bấm "Sửa tên mục" rồi mới sửa được tên các mục, bấm mục khác để mở mục đó,
 * rê chuột vào mục hiện thùng rác xóa mục, nút "+ Thêm mục" ở thanh nút của vùng Mục lục (PolicySectionView, EditToolbar).
 */
export function PolicyNav({ items, current, edit }: { items: NavItem[]; current: number; edit?: boolean }) {
  const list = (
    <ol className="space-y-1">
      {items.map((it, i) => {
        const on = i === current
        return (
          <li key={it.id} className={cx(edit && 'relative')} {...(edit ? { draggable: true, 'data-cms-move': 'sections', 'data-cms-index': i } : {})}>
            <Link
              href={policySectionHref(it.id)}
              aria-current={on ? 'page' : undefined}
              className={cx(
                'flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-[0.9375rem] leading-snug transition-colors',
                on ? 'bg-earth-deep font-medium text-ivory' : 'text-earth hover:bg-sand/40',
                edit && items.length > 1 && 'pr-11',
              )}
            >
              <span className={cx('w-5 shrink-0 text-right tabular-nums', on ? 'text-sand' : 'text-muted')}>{i + 1}.</span>
              {/* Tên mục chỉ sửa được sau khi bấm "Sửa tên mục" ở thanh nút vùng Mục lục (data-cms-lazy) */}
              <span {...(edit ? { 'data-cms-lazy': `sections.${i}.title` } : {})}>{it.title}</span>
            </Link>
            {/* Xóa mục (CMS hỏi lại trước khi xóa); còn 1 mục thì không cho xóa */}
            {edit && items.length > 1 && <EditTrash path="sections" index={i} kind="section" label={`Xóa mục "${it.title}"`} className="cms-trash--nav" />}
          </li>
        )
      })}
    </ol>
  )
  return (
    <>
      {/* Mobile / tablet */}
      <details className="group rounded-[var(--radius-card)] border border-line bg-ivory lg:hidden">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-4 py-3 font-semibold text-earth-deep">
          Mục lục
          <span aria-hidden className="transition-transform group-open:rotate-180">
            ▾
          </span>
        </summary>
        <nav aria-label="Mục lục chính sách" className="px-2 pb-3">
          {list}
        </nav>
      </details>

      {/* Desktop: dính khi cuộn */}
      <nav aria-label="Mục lục chính sách" className="sticky top-24 hidden lg:block">
        <p className="mb-3 px-3 font-semibold text-earth-deep">Mục lục</p>
        {list}
      </nav>
    </>
  )
}
