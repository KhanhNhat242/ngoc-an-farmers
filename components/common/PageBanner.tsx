import Image from 'next/image'
import type { CSSProperties } from 'react'
import Link from 'next/link'
import { nb } from '@/lib/format'

type Crumb = { href?: string; label: string }

/**
 * Banner đầu trang cho các trang con – nền cream.
 * compact: đầu trang gọn (breadcrumb + tiêu đề trái, ảnh tròn nhỏ phải) cho trang cần đưa nội dung lên sớm (/san-pham).
 */
export default function PageBanner({
  title,
  lead,
  crumbs,
  image,
  compact = false,
}: {
  title: string
  lead?: string
  crumbs: Crumb[]
  image?: string
  compact?: boolean
}) {
  return (
    <section className="relative overflow-hidden bg-cream">
      <div
        className={
          compact
            ? 'container-x relative flex items-center justify-between gap-6 py-7 lg:py-9'
            : 'container-x relative grid items-center gap-8 py-10 lg:grid-cols-[1.15fr_0.85fr] lg:py-14'
        }
      >
        <div>
          <nav aria-label="Đường dẫn" className={compact ? 'mb-2 text-[0.9375rem] text-muted' : 'mb-5 text-[0.9375rem] text-muted'}>
            <ol className="flex flex-wrap items-center gap-1.5">
              {crumbs.map((c, i) => (
                <li key={i} className="flex items-center gap-1.5">
                  {i > 0 && <span aria-hidden>/</span>}
                  {c.href ? (
                    <Link href={c.href} className="hover:text-terracotta-deep">
                      {c.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="font-medium text-earth-deep">
                      {c.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <h1
            className={
              compact
                ? 'hero-in text-[1.75rem] font-semibold leading-[1.15] sm:text-[2.25rem] lg:text-[2.75rem]'
                : 'hero-in text-[2rem] font-semibold leading-[1.15] sm:text-[2.5rem] lg:text-[3.25rem]'
            }
            style={{ '--d': '80ms' } as CSSProperties}
          >
            {nb(title)}
          </h1>
          {lead && (
            <p
              className="hero-in mt-4 max-w-[38rem] text-[1rem] leading-relaxed text-muted sm:text-[1.075rem]"
              style={{ '--d': '160ms' } as CSSProperties}
            >
              {nb(lead)}
            </p>
          )}
        </div>
        {image && compact && (
          <div className="relative hidden h-24 w-24 shrink-0 overflow-hidden rounded-full sm:block lg:h-32 lg:w-32">
            <Image src={image} alt="" fill sizes="8rem" className="object-cover" preload />
          </div>
        )}
        {image && !compact && (
          <div className="relative hidden h-56 lg:block xl:h-64">
            <div className="absolute inset-y-0 right-0 w-full overflow-hidden rounded-[var(--radius-card)]">
              <Image src={image} alt="" fill sizes="40vw" className="object-cover" preload />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
