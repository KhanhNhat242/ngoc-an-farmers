import type { CSSProperties, ReactNode } from 'react'
import { cx, nb } from '@/lib/format'

/** Màu nền section theo bảng định mức (luân phiên ivory → cream → ivory …) */
export const TONES = {
  ivory: '#FFFDF9',
  cream: '#FBF6EE',
  sand: '#FAF0DD',
  earth: '#6B4A2F',
} as const

export type Tone = keyof typeof TONES

type SectionProps = {
  id?: string
  tone?: Tone
  /** Màu section phía trên → phủ gradient để chuyển nền mượt */
  fadeFrom?: Tone
  /** Padding dọc riêng (class Tailwind), mặc định .section = 64 / 104 */
  padding?: string
  className?: string
  children: ReactNode
  'aria-labelledby'?: string
}

export function Section({
  id,
  tone = 'ivory',
  fadeFrom,
  padding,
  className,
  children,
  ...rest
}: SectionProps) {
  const style = {
    background: TONES[tone],
    ...(fadeFrom ? { '--fade-from': TONES[fadeFrom] } : {}),
  } as CSSProperties
  return (
    <section
      id={id}
      style={style}
      className={cx(
        padding ? 'relative' : 'section',
        padding,
        fadeFrom && 'section-fade',
        // REQUIREMENTS 9.1: chữ trên nền vàng cát dùng nâu đất (muted chỉ đạt 3.7:1)
        tone === 'sand' && '[&_.text-muted]:text-earth',
        className,
      )}
      {...rest}
    >
      <div className="relative">{children}</div>
    </section>
  )
}

type HeadingProps = {
  eyebrow?: string
  title: string
  /** Phần tiêu đề tô màu nhấn (italic terracotta) – phải là đoạn cuối của title */
  accent?: string
  lead?: string
  align?: 'center' | 'left'
  id?: string
  className?: string
  as?: 'h1' | 'h2'
  invert?: boolean
  /** Phần nhấn xuống dòng riêng (tránh ngắt giữa từ ghép) */
  breakAccent?: boolean
  /** Đường dẫn trường CMS của tiêu đề/đoạn dẫn – chỉ truyền ở trang xem trước của trình sửa trên giao diện */
  cms?: { eyebrow?: string; title?: string; lead?: string }
}

export function SectionHeading({
  eyebrow,
  title,
  accent,
  lead,
  align = 'left',
  id,
  className,
  as: Tag = 'h2',
  invert,
  breakAccent,
  cms,
}: HeadingProps) {
  const main = accent && title.endsWith(accent) ? title.slice(0, -accent.length) : title
  return (
    <div
      data-reveal="up"
      // RevealObserver có thể gắn .is-revealed trước khi khối này hydrate → bỏ qua lệch className (AGENTS §9)
      suppressHydrationWarning
      className={cx(
        'mb-8 lg:mb-12',
        align === 'center' ? 'mx-auto max-w-[46rem] text-center' : 'max-w-[44rem]',
        className,
      )}
    >
      {eyebrow && (
        <p className="eyebrow mb-3" {...(cms?.eyebrow ? { 'data-cms': cms.eyebrow } : {})}>{eyebrow}</p>
      )}
      <Tag
        id={id}
        {...(cms?.title && !accent ? { 'data-cms': cms.title } : {})}
        className={cx(
          'text-[1.75rem] font-semibold leading-[1.22] sm:text-[2.125rem] lg:text-[2.625rem]',
          invert && 'text-ivory!',
        )}
      >
        {accent && main !== title ? (
          <>
            {main}
            {breakAccent && <br />}
            <em className="font-medium italic text-terracotta">{nb(accent)}</em>
          </>
        ) : (
          nb(title)
        )}
      </Tag>
      {lead && (
        <p
          className={cx(
            'mt-4 text-[1rem] leading-relaxed sm:text-[1.0625rem]',
            align === 'center' && 'mx-auto',
            'max-w-[38rem]',
            invert ? 'text-ivory/80' : 'text-muted',
          )}
          {...(cms?.lead ? { 'data-cms': cms.lead } : {})}
        >
          {nb(lead)}
        </p>
      )}
    </div>
  )
}
