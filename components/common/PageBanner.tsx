import Image from 'next/image'
import type { CSSProperties } from 'react'
import Link from 'next/link'
import { nb } from '@/lib/format'

type Crumb = { href?: string; label: string }

/** Banner đầu trang cho các trang con – đồng bộ nền cream + họa tiết nhánh lúa */
export default function PageBanner({
  title,
  lead,
  crumbs,
  image,
}: {
  title: string
  lead?: string
  crumbs: Crumb[]
  image?: string
}) {
  return (
    <section className="relative overflow-hidden bg-cream">
      <div className="container-x relative grid items-center gap-8 py-10 lg:grid-cols-[1.15fr_0.85fr] lg:py-14">
        <div>
          <nav aria-label="Đường dẫn" className="mb-5 text-[0.9375rem] text-muted">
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
            className="hero-in text-[2rem] font-semibold leading-[1.15] sm:text-[2.5rem] lg:text-[3.25rem]"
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
        {image && (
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
