import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import type { PolicyBlock, PolicyItem } from '@/config/policyContent'
import type { PolicyContent } from '@/types/content'
import { policySectionHref } from '@/config/policy'
import { cmsText } from '@/lib/cmsEdit'
import { siteConfig } from '@/config/site'
import { cx, nb } from '@/lib/format'
import { Section } from '@/components/common/Section'
import { PolicyNav } from '@/components/policy/PolicyNav'
import { EditGrip, EditOps, EditToolbar, EditTrash, type CmsOp } from '@/components/cms/EditOps'
import { IconChevronLeft, IconChevronRight, IconPhone, IconZalo } from '@/components/common/Icons'

const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

/**
 * F10 – Chính sách bán hàng (REQUIREMENTS mục 14), bố cục theo ảnh mẫu khách 08/12/2026: banner ảnh tối bo góc dưới, chữ giữa.
 * Không có trang tổng: /chinh-sach-ban-hang chuyển tới mục đầu tiên. Mỗi mục 1 trang /chinh-sach-ban-hang/<mã mục>
 * (PolicySectionView: mục lục bên trái, nội dung bên phải, mục trước/sau).
 * Nội dung sửa trong CMS; phải khớp REQUIREMENTS mục 14 (AGENTS §10). `edit`: trang xem trước của trình sửa trên giao diện.
 */

/** plain: chữ thường, không phải trang hiện tại (vd. "Chính sách bán hàng" – không có trang tổng) */
type Crumb = { label: string; href?: string; plain?: boolean }

function PolicyBanner({ crumbs, title, titlePath, lead, leadPath, edit }: { crumbs: Crumb[]; title: string; titlePath: string; lead?: string; leadPath?: string; edit?: boolean }) {
  return (
    <section className="relative isolate overflow-hidden rounded-b-[2rem] bg-earth-deep lg:rounded-b-[3rem]" aria-labelledby="policy-title">
      <Image src="/images/about/cua-hang-loi-di-quay.webp" alt="" fill preload sizes="100vw" className="-z-20 object-cover" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-earth-deep/80 via-earth-deep/75 to-earth-deep/90" />
      <div className="container-x flex flex-col items-center py-14 text-center lg:py-20">
        <nav aria-label="Đường dẫn" className="hero-in" style={d(0)}>
          <ol className="flex flex-wrap items-center justify-center gap-2 rounded-full border border-ivory/60 px-4 py-1.5 text-[0.9375rem] text-ivory/85">
            {crumbs.map((c, i) => (
              <li key={i} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden>/</span>}
                {c.href ? (
                  <Link href={c.href} className="hover:text-ivory hover:underline">
                    {c.label}
                  </Link>
                ) : c.plain ? (
                  <span>{c.label}</span>
                ) : (
                  <span aria-current="page" className="text-ivory">
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 id="policy-title" className="hero-in mt-5 text-[clamp(2.25rem,5vw,4rem)] font-semibold leading-[1.1] text-ivory!" style={d(80)} {...cmsText(edit, titlePath)}>
          {nb(title)}
        </h1>
        {lead !== undefined && (
          <p className="hero-in mt-4 max-w-[38rem] text-[1.0625rem] leading-relaxed text-ivory/85" style={d(160)} {...cmsText(edit, leadPath ?? '')}>
            {nb(lead)}
          </p>
        )}
      </div>
    </section>
  )
}

/** Khối "Cần hỏi thêm" cuối trang */
function AskMore() {
  return (
    <div className="mt-10 rounded-[var(--radius-card)] bg-sand-soft p-6 lg:p-8">
      <p className="text-[1.0625rem] font-semibold text-earth-deep">{nb('Cần hỏi thêm về chính sách?')}</p>
      <p className="mt-1 text-earth">{nb('Nhắn Zalo hoặc gọi cho Ngọc An để được giải đáp.')}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <a href={siteConfig.links.zalo} target="_blank" rel="noopener noreferrer" className="btn btn-earth">
          <IconZalo className="h-5 w-5" /> Nhắn Zalo
        </a>
        <a href={siteConfig.links.tel} className="btn btn-outline">
          <IconPhone className="h-5 w-5" /> {siteConfig.contact.phoneDisplay}
        </a>
      </div>
    </div>
  )
}

export function PolicySectionView({ content, index, edit }: { content: PolicyContent; index: number; edit?: boolean }) {
  const { title, sections } = content
  const s = sections[index]
  const prev = sections[index - 1]
  const next = sections[index + 1]
  return (
    <>
      <PolicyBanner
        crumbs={[{ label: 'Trang chủ', href: '/' }, { label: title, plain: true }, { label: s.title }]}
        title={s.title}
        titlePath={`sections.${index}.title`}
        edit={edit}
      />
      <Section tone="ivory" padding="py-12 lg:py-20">
        <div className="container-x grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-16 xl:grid-cols-[19rem_minmax(0,1fr)]">
          <aside className={cx(edit && 'cms-zone')}>
            {edit && (
              <EditToolbar
                label="Mục lục"
                ops={[{ op: 'insert', path: 'sections', index: sections.length, kind: 'section', label: '+ Thêm mục' }]}
                hint="Kéo để đổi thứ tự · bấm Sửa tên mục để đổi tên"
                toggle="Sửa tên mục"
              />
            )}
            <PolicyNav items={sections.map((x) => ({ id: x.id, title: x.title }))} current={index} edit={edit} />
          </aside>
          <article className={cx('max-w-[48rem]', edit && 'cms-zone')} aria-labelledby="policy-title">
            {edit && (
              <EditToolbar
                label="Nội dung"
                ops={blockOps(`sections.${index}.blocks`, s.blocks.length)}
                hint="Enter: thêm dòng · Backspace ở dòng trống: xóa · Tab: mục con"
              />
            )}
            <p className="text-[0.9375rem] font-semibold text-terracotta-deep">
              Mục {index + 1}/{sections.length}
            </p>
            {(s.intro || edit) && (
              <p className="mt-3 text-[1.0625rem] leading-relaxed" data-ph="Đoạn mở đầu (có thể bỏ trống)" {...cmsText(edit, `sections.${index}.intro`)}>
                {nb(s.intro ?? '')}
              </p>
            )}
            {s.blocks.map((b, j) =>
              edit ? (
                <div key={j} className="cms-block">
                  <Block block={b} path={`sections.${index}.blocks.${j}`} at={{ path: `sections.${index}.blocks`, index: j }} />
                  {/* Thêm dòng/bảng ở thanh nút vùng Nội dung; bảng chỉ còn nút "Xóa bảng" khi rê chuột */}
                  {b.kind === 'table' && (
                    <EditOps hover className="mt-3" ops={[{ op: 'remove', path: `sections.${index}.blocks`, index: j, kind: 'block', label: 'Xóa bảng' }]} />
                  )}
                </div>
              ) : (
                <Block key={j} block={b} />
              ),
            )}

            {(prev || next) && (
              <nav aria-label="Mục trước và mục sau" className="mt-12 grid gap-3 border-t border-line pt-8 sm:grid-cols-2">
                {prev ? <PagerLink dir="prev" id={prev.id} title={prev.title} /> : <span className="hidden sm:block" />}
                {next && <PagerLink dir="next" id={next.id} title={next.title} />}
              </nav>
            )}
            <AskMore />
          </article>
        </div>
      </Section>
    </>
  )
}

/** Vị trí khối trong mảng blocks (để xóa cả khối khi xóa dòng cuối cùng của danh sách) */
type BlockAt = { path: string; index: number }

/** path: đường dẫn khối trong CMS (chỉ có ở trang xem trước) */
function Block({ block, path, at }: { block: PolicyBlock; path?: string; at?: BlockAt }) {
  const edit = !!path
  if (block.kind === 'table') {
    return (
      <div className="mt-6 overflow-x-auto rounded-[var(--radius-card)] border border-line">
        <table className="w-full min-w-[32rem] border-collapse text-left text-[1rem]">
          <caption className="sr-only">{block.caption}</caption>
          <thead className="bg-cream">
            <tr>
              {block.head.map((h, c) => (
                <th key={c} scope="col" className="px-4 py-3 font-semibold text-earth-deep" {...cmsText(edit, `${path}.head${c + 1}`)}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map(([k, v], r) => (
              <tr
                key={r}
                className="border-t border-line align-top"
                {...(edit && {
                  'data-cms-arr': `${path}.rows`,
                  'data-cms-i': r,
                  'data-cms-kind': 'row',
                  'data-cms-keep': block.rows.length === 1 || undefined,
                  'data-cms-move': `${path}.rows`,
                  'data-cms-index': r,
                })}
              >
                <th scope="row" className="w-[34%] px-4 py-3 font-semibold text-earth-deep" {...cmsText(edit, `${path}.rows.${r}.c1`)}>
                  {k}
                </th>
                <td className={cx('px-4 py-3 leading-relaxed', edit && 'relative pr-20')}>
                  <span {...cmsText(edit, `${path}.rows.${r}.c2`)}>{nb(v)}</span>
                  {/* Bảng giữ tối thiểu 1 hàng */}
                  {edit && block.rows.length > 1 && <EditGrip className="cms-grip--row" />}
                  {edit && block.rows.length > 1 && <EditTrash path={`${path}.rows`} index={r} kind="row" label="Xóa hàng này" className="cms-trash--row" />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {edit && block.rows.length === 0 && (
          <EditOps className="m-3" ops={[{ op: 'insert', path: `${path}.rows`, index: 0, kind: 'row', label: '+ Thêm hàng' }]} />
        )}
      </div>
    )
  }
  return <Items items={block.items} className="mt-5 space-y-4" path={path && `${path}.items`} at={at} />
}

/**
 * Danh sách dòng. Trang xem trước sửa như Word (phím xử lý ở components/cms/EditBridge.tsx), không có nút trên từng dòng:
 * mỗi <li> mang data-cms-arr (mảng chứa) + data-cms-i (vị trí) + data-cms-kind; dòng duy nhất của danh sách mang
 * data-cms-block-* để Backspace ở dòng đó xóa luôn cả khối danh sách rỗng.
 */
function Items({ items, className, nested, path, at }: { items: PolicyItem[]; className?: string; nested?: boolean; path?: string; at?: BlockAt }) {
  const edit = !!path
  // Trang thật bỏ dòng trống hoàn toàn (vừa thêm trong CMS mà chưa nhập)
  const list = edit ? items : items.filter((it) => it.label || it.text || it.sub?.length)
  const kind = nested ? 'line' : 'item'
  return (
    <>
      <ul className={className}>
        {list.map((it, i) => {
          const blank = !it.label && !it.text && !it.sub?.length
          return (
            <li
              key={i}
              id={it.id}
              {...(edit && {
                'data-cms-arr': path,
                'data-cms-i': i,
                'data-cms-kind': kind,
                'data-cms-move': path,
                'data-cms-index': i,
                ...(at && list.length === 1 && { 'data-cms-block-arr': at.path, 'data-cms-block-i': at.index }),
              })}
              className={
                (nested
                  ? 'relative pl-5 before:absolute before:top-[0.7em] before:left-0 before:h-1.5 before:w-1.5 before:rounded-full before:border before:border-terracotta-deep'
                  : 'relative pl-5 before:absolute before:top-[0.65em] before:left-0 before:h-2 before:w-2 before:rounded-full before:bg-terracotta') +
                ' text-[1.0625rem] leading-relaxed' +
                (it.id ? ' scroll-mt-28' : '')
              }
            >
              {(it.label || (edit && blank)) && (
                <strong className={cx('font-semibold text-earth-deep', edit && !it.label && 'cms-label-empty')}>
                  <span data-ph="Chữ đậm (có thể bỏ trống)" {...cmsText(edit, `${path}.${i}.label`)}>{it.label}</span>
                  {it.text || it.sub?.length || blank ? ': ' : ''}
                </strong>
              )}
              {(it.text || (edit && blank)) && (
                <span data-ph="Nội dung" {...cmsText(edit, `${path}.${i}.text`)}>
                  {nb(it.text ?? '')}
                </span>
              )}
              {edit && list.length > 1 && <EditGrip />}
              {edit && (
                // Dòng duy nhất của danh sách: xóa cả khối danh sách (không để lại danh sách rỗng)
                <EditTrash
                  {...(at && list.length === 1 ? { path: at.path, index: at.index, kind: 'list' } : { path: path!, index: i, kind })}
                  label={it.sub?.length ? 'Xóa dòng này (cả mục con)' : 'Xóa dòng này'}
                />
              )}
              {!!it.sub?.length && <Items items={it.sub} nested className="mt-2 space-y-2" path={path && `${path}.${i}.sub`} />}
            </li>
          )
        })}
      </ul>
      {/* Danh sách rỗng (dữ liệu cũ): 1 dòng mờ, bấm để thêm dòng đầu tiên */}
      {edit && list.length === 0 && <EditOps ghost className="mt-3" ops={[{ op: 'insert', path: path!, index: 0, kind, label: 'Dòng trống – bấm để nhập' }]} />}
    </>
  )
}

/** Nút thêm khối (dòng chữ / bảng) tại vị trí `index` của mảng blocks */
const blockOps = (path: string, index: number): CmsOp[] => [
  { op: 'insert', path, index, kind: 'list', label: '+ Dòng' },
  { op: 'insert', path, index, kind: 'table', label: '+ Bảng' },
]

/** Nút mục trước / mục sau: 2 nút cùng cỡ, tên mục 1 dòng (dài thì cắt "…", đủ tên ở title) */
function PagerLink({ dir, id, title }: { dir: 'prev' | 'next'; id: string; title: string }) {
  const next = dir === 'next'
  const Icon = next ? IconChevronRight : IconChevronLeft
  return (
    <Link
      href={policySectionHref(id)}
      title={title}
      className={cx(
        'group flex min-h-11 min-w-0 items-center gap-3 rounded-[var(--radius-card)] border border-line px-4 py-3.5 transition-colors hover:border-earth',
        next && 'flex-row-reverse text-right',
      )}
    >
      <Icon className="h-5 w-5 shrink-0 text-terracotta-deep" />
      <span className="min-w-0 flex-1">
        <span className="block text-[0.8125rem] text-muted">{next ? 'Mục sau' : 'Mục trước'}</span>
        <span className="block truncate font-semibold text-earth-deep group-hover:underline">{title}</span>
      </span>
    </Link>
  )
}
