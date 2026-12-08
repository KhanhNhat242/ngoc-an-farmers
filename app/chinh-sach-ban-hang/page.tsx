import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import {
  POLICY_LEAD,
  POLICY_SECTIONS,
  POLICY_TITLE,
  type PolicyBlock,
  type PolicyItem,
} from '@/config/policyContent'
import { siteConfig } from '@/config/site'
import { nb } from '@/lib/format'
import { Section } from '@/components/common/Section'
import { PolicyToc } from '@/components/policy/PolicyToc'
import { IconPhone, IconZalo } from '@/components/common/Icons'

export const metadata: Metadata = {
  title: POLICY_TITLE,
  description: POLICY_LEAD,
}

const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

/**
 * F10 – Trang Chính sách bán hàng (REQUIREMENTS mục 14), bố cục theo ảnh mẫu khách 08/12/2026:
 * banner ảnh tối bo góc dưới, chữ giữa; dưới là mục lục dính bên trái + nội dung bên phải.
 */
export default function PolicyPage() {
  const toc = POLICY_SECTIONS.map((s) => ({ id: s.id, title: s.title }))

  return (
    <>
      {/* ── Banner ── */}
      <section
        className="relative isolate overflow-hidden rounded-b-[2rem] bg-earth-deep lg:rounded-b-[3rem]"
        aria-labelledby="policy-title"
      >
        <Image
          src="/images/about/cua-hang-loi-di-quay.webp"
          alt=""
          fill
          preload
          sizes="100vw"
          className="-z-20 object-cover"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-earth-deep/80 via-earth-deep/75 to-earth-deep/90" />
        <div className="container-x flex flex-col items-center py-14 text-center lg:py-20">
          <nav aria-label="Đường dẫn" className="hero-in" style={d(0)}>
            <ol className="flex items-center gap-2 rounded-full border border-ivory/60 px-4 py-1.5 text-[0.9375rem] text-ivory/85">
              <li>
                <Link href="/" className="hover:text-ivory hover:underline">
                  Trang chủ
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-ivory">
                {POLICY_TITLE}
              </li>
            </ol>
          </nav>
          <h1
            id="policy-title"
            className="hero-in mt-5 text-[clamp(2.25rem,5vw,4rem)] font-semibold leading-[1.1] text-ivory!"
            style={d(80)}
          >
            {POLICY_TITLE}
          </h1>
          <p className="hero-in mt-4 max-w-[38rem] text-[1.0625rem] leading-relaxed text-ivory/85" style={d(160)}>
            {nb(POLICY_LEAD)}
          </p>
        </div>
      </section>

      {/* ── Mục lục + nội dung ── */}
      <Section tone="ivory" padding="py-12 lg:py-20">
        <div className="container-x grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-16 xl:grid-cols-[19rem_minmax(0,1fr)]">
          <aside>
            <PolicyToc items={toc} />
          </aside>

          <article className="max-w-[48rem]">
            {POLICY_SECTIONS.map((s, i) => (
              <section
                key={s.id}
                id={s.id}
                aria-labelledby={`${s.id}-title`}
                className="scroll-mt-28 border-b border-line pb-10 not-first:pt-10 last:border-b-0"
              >
                <h2 id={`${s.id}-title`} className="text-[clamp(1.5rem,2.4vw,2rem)] font-semibold leading-tight">
                  <span className="text-terracotta">{i + 1}.</span> {nb(s.title)}
                </h2>
                {s.intro && <p className="mt-4 text-[1.0625rem] leading-relaxed">{nb(s.intro)}</p>}
                {s.blocks.map((b, j) => (
                  <Block key={j} block={b} />
                ))}
              </section>
            ))}

            {/* Liên hệ hỏi thêm */}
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
          </article>
        </div>
      </Section>
    </>
  )
}

function Block({ block }: { block: PolicyBlock }) {
  if (block.kind === 'table') {
    return (
      <div className="mt-6 overflow-x-auto rounded-[var(--radius-card)] border border-line">
        <table className="w-full min-w-[32rem] border-collapse text-left text-[1rem]">
          <caption className="sr-only">{block.caption}</caption>
          <thead className="bg-cream">
            <tr>
              {block.head.map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-semibold text-earth-deep">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map(([k, v]) => (
              <tr key={k} className="border-t border-line align-top">
                <th scope="row" className="w-[34%] px-4 py-3 font-semibold text-earth-deep">
                  {k}
                </th>
                <td className="px-4 py-3 leading-relaxed">{nb(v)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }
  return <Items items={block.items} className="mt-5 space-y-4" />
}

function Items({ items, className, nested }: { items: PolicyItem[]; className?: string; nested?: boolean }) {
  return (
    <ul className={className}>
      {items.map((it, i) => (
        <li
          key={i}
          id={it.id}
          className={
            (nested
              ? 'relative pl-5 before:absolute before:top-[0.7em] before:left-0 before:h-1.5 before:w-1.5 before:rounded-full before:border before:border-terracotta-deep'
              : 'relative pl-5 before:absolute before:top-[0.65em] before:left-0 before:h-2 before:w-2 before:rounded-full before:bg-terracotta') +
            ' text-[1.0625rem] leading-relaxed' +
            (it.id ? ' scroll-mt-28' : '')
          }
        >
          {it.label && <strong className="font-semibold text-earth-deep">{it.label}{it.text || it.sub ? ': ' : ''}</strong>}
          {it.text && nb(it.text)}
          {it.sub && <Items items={it.sub} nested className="mt-2 space-y-2" />}
        </li>
      ))}
    </ul>
  )
}
