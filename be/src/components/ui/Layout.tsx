import Link from 'next/link'
import type { ReactNode } from 'react'
import { Icon, type IconName } from './Icon'

/** Tiêu đề trang + nút hành động bên phải (xuống dòng trên điện thoại) */
export function PageHeader({
  title,
  description,
  back,
  actions,
  alignActions = 'end',
  compact,
}: {
  title: ReactNode
  description?: ReactNode
  back?: { href: string; label: string }
  actions?: ReactNode
  /** "start": nút ngang hàng tiêu đề; "end" (mặc định): ngang dòng cuối */
  alignActions?: 'start' | 'end'
  /** Bớt khoảng trống dưới tiêu đề (trang sửa trên giao diện cần chỗ cho khung web) */
  compact?: boolean
}) {
  return (
    <header className={`${compact ? 'mb-1' : 'mb-6'} flex flex-col gap-4 sm:flex-row sm:justify-between ${alignActions === 'start' ? 'sm:items-start' : 'sm:items-end'}`}>
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="mb-2 inline-flex min-h-8 items-center gap-1 text-sm font-medium text-terracotta-deep hover:underline">
            <Icon name="chevron-left" size={16} />
            {back.label}
          </Link>
        )}
        <h1 className={`font-display font-semibold ${compact ? 'text-[1.375rem] sm:text-[1.5rem]' : 'text-[1.625rem] sm:text-[1.875rem]'}`}>{title}</h1>
        {description && <p className="mt-1 max-w-[46rem] text-[0.9375rem] text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}

export function Card({ title, description, actions, children, className = '', bodyClass = 'p-5 sm:p-6' }: {
  title?: ReactNode
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
  className?: string
  bodyClass?: string
}) {
  return (
    <section className={`card ${className}`}>
      {(title || actions) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <div>
            {title && <h2 className="text-base font-semibold text-earth-deep">{title}</h2>}
            {description && <p className="mt-0.5 text-[0.8125rem] text-muted">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      <div className={bodyClass}>{children}</div>
    </section>
  )
}

const TONES = {
  new: 'bg-rose-soft text-rose-deep',
  info: 'bg-amber-soft text-amber-deep',
  progress: 'bg-sand-soft text-earth-deep ring-1 ring-inset ring-sand',
  done: 'bg-leaf-soft text-leaf-deep',
  muted: 'bg-slate-soft text-muted',
  earth: 'bg-earth text-white',
} as const
export type Tone = keyof typeof TONES

export function Badge({ tone = 'muted', children, dot }: { tone?: Tone; children: ReactNode; dot?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[0.8125rem] font-semibold ${TONES[tone]}`}>
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  )
}

export function EmptyState({ icon = 'leaf', title, children }: { icon?: IconName; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="mb-4 grid size-14 place-items-center rounded-full bg-sand-soft text-terracotta-deep">
        <Icon name={icon} size={26} />
      </span>
      <p className="font-semibold text-earth-deep">{title}</p>
      {children && <div className="mt-1.5 max-w-sm text-sm text-muted">{children}</div>}
    </div>
  )
}

/** Phân trang bằng link (giữ nguyên bộ lọc trên URL) */
export function Pagination({ page, pages, total, href }: { page: number; pages: number; total: number; href: (p: number) => string }) {
  // Không có kết quả: trang đã có EmptyState, không lặp "0 kết quả"
  if (total === 0) return null
  if (pages <= 1) return <p className="px-1 py-3 text-sm text-muted">{total} kết quả</p>
  const item = 'inline-grid min-w-10 h-10 place-items-center rounded-lg px-2 text-sm font-semibold'
  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 py-3" aria-label="Phân trang">
      <p className="text-sm text-muted">
        Trang {page}/{pages} · {total} kết quả
      </p>
      <div className="flex items-center gap-1">
        {page > 1 ? (
          <Link className={`${item} text-earth hover:bg-sand-soft`} href={href(page - 1)} aria-label="Trang trước">
            <Icon name="chevron-left" size={18} />
          </Link>
        ) : (
          <span className={`${item} text-line-strong`} aria-hidden="true">
            <Icon name="chevron-left" size={18} />
          </span>
        )}
        {pageList(page, pages).map((p, i) =>
          p === 0 ? (
            <span key={`gap-${i}`} className="px-1 text-muted">
              …
            </span>
          ) : (
            <Link
              key={p}
              href={href(p)}
              aria-current={p === page ? 'page' : undefined}
              className={`${item} ${p === page ? 'bg-earth text-white' : 'text-earth hover:bg-sand-soft'}`}
            >
              {p}
            </Link>
          ),
        )}
        {page < pages ? (
          <Link className={`${item} text-earth hover:bg-sand-soft`} href={href(page + 1)} aria-label="Trang sau">
            <Icon name="chevron-right" size={18} />
          </Link>
        ) : (
          <span className={`${item} text-line-strong`} aria-hidden="true">
            <Icon name="chevron-right" size={18} />
          </span>
        )}
      </div>
    </nav>
  )
}

const pageList = (page: number, pages: number) => {
  const set = new Set([1, pages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pages))
  const sorted = [...set].sort((a, b) => a - b)
  const out: number[] = []
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push(0)
    out.push(p)
  })
  return out
}

/** Thông báo trong trang (không phải toast) */
export function Notice({ tone = 'info', title, children }: { tone?: 'info' | 'warn' | 'danger'; title?: ReactNode; children: ReactNode }) {
  const cls = {
    info: 'border-sand bg-sand-soft text-earth-deep',
    warn: 'border-[#E8C48F] bg-amber-soft text-amber-deep',
    danger: 'border-[#EDBFB2] bg-rose-soft text-rose-deep',
  }[tone]
  return (
    <div className={`flex gap-3 rounded-xl border px-4 py-3 text-sm leading-relaxed ${cls}`} role={tone === 'danger' ? 'alert' : undefined}>
      <Icon name={tone === 'info' ? 'about' : 'alert'} size={18} className="mt-0.5 shrink-0" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  )
}

/** Không có quyền xem trang */
export function NoAccess() {
  return (
    <div className="card mx-auto mt-10 max-w-md">
      <EmptyState icon="key" title="Bạn không có quyền xem trang này">
        Trang này chỉ dành cho Quản trị viên. Nếu cần, hãy nhờ quản trị viên cấp quyền.
      </EmptyState>
    </div>
  )
}
