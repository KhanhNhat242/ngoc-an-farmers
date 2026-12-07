import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { SLOGANS, siteConfig } from '@/config/site'
import { nb } from '@/lib/format'
import BrandIcon from '@/components/common/BrandIcon'
import { IconArrowRight, IconZalo } from '@/components/common/Icons'
import type { CategoryIconKey, CategoryId } from '@/types'

const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

/** 4 biểu tượng vẽ tay trên logo → lối tắt vào nhóm hàng (giống hàng icon của logo gốc) */
const LOGO_ROW: { icon: CategoryIconKey; label: string; id: CategoryId }[] = [
  { icon: 'fruit', label: 'Trái cây tươi', id: 'trai-cay-tuoi' },
  { icon: 'flowers', label: 'Hoa tươi', id: 'hoa-tuoi' },
  { icon: 'nutrition', label: 'Nutrition', id: 'nutrition' },
  { icon: 'gifts', label: 'Quà tặng', id: 'qua-tang-mam-le' },
]

/**
 * Hero 1 màn hình. Giữ tối giản có chủ đích: slogan, 1 câu mô tả, 2 nút, hàng icon của logo, 1 ảnh.
 * Không dùng: họa tiết rắc nền, thẻ kính nổi, vòng chữ xoay, đốm màu mờ, chỉ báo "cuộn xuống", sóng SVG (REQUIREMENTS 13 – 07/12).
 */
export default function Hero() {
  const [head, tail] = SLOGANS.binhAn.split(' – ')
  return (
    <section className="relative isolate overflow-hidden bg-cream" aria-labelledby="hero-title">
      <div className="container-x grid min-h-[calc(100svh-4rem)] content-center items-center gap-8 pb-10 pt-8 sm:pb-13 sm:pt-13 lg:min-h-[calc(100svh-4.5rem)] lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:py-[min(5.5rem,8vh)] xl:gap-20">
        {/* ── Cột chữ ── */}
        <div className="relative z-10 max-w-[44rem]">
          <h1
            id="hero-title"
            className="hero-in text-[clamp(2.5rem,min(9vw,7.6vh),6rem)] font-semibold leading-[1.06] tracking-[-0.01em]"
            style={d(0)}
          >
            <span className="block">{nb(`${head} –`)}</span>
            <span className="block italic text-terracotta">{nb(tail)}</span>
          </h1>

          <p
            className="hero-in mt-5 max-w-[34rem] text-[1.0625rem] leading-relaxed text-ink/80 sm:text-[1.1875rem] lg:mt-7"
            style={d(90)}
          >
            {nb('Hoa tươi, trái cây Việt, mâm lễ và quà biếu. Đặt online, chọn ngày giờ giao.')}
          </p>

          <div className="hero-in mt-7 flex flex-wrap gap-3 lg:mt-9" style={d(180)}>
            <Link href="/san-pham" className="btn btn-primary px-6! sm:px-7!">
              Xem sản phẩm <IconArrowRight className="h-5 w-5" />
            </Link>
            <a
              href={siteConfig.links.zalo}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline px-5! sm:px-6!"
            >
              <IconZalo className="h-5 w-5 text-[#0068FF] sm:h-6 sm:w-6" /> Hỏi qua Zalo
            </a>
          </div>

          {/* Hàng icon như logo – lối tắt vào nhóm hàng */}
          <ul
            className="hero-in mt-10 hidden max-w-[34rem] grid-cols-4 border-t border-earth/15 pt-6 sm:grid lg:mt-[min(3.5rem,6vh)]"
            style={d(270)}
            aria-label="Nhóm hàng"
          >
            {LOGO_ROW.map((it) => (
              <li key={it.id}>
                <Link
                  href={`/san-pham?nhom=${it.id}`}
                  className="group flex min-h-11 flex-col items-start gap-2 pr-2"
                >
                  <BrandIcon icon={it.icon} className="h-10 w-10 sm:h-11 sm:w-11" />
                  <span className="text-[0.9375rem] font-medium text-earth-deep underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-current">
                    {it.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* ── Cột ảnh: 1 ảnh, không trang trí chồng lên ── */}
        <figure className="hero-in relative mx-auto w-full max-w-[34rem] lg:max-w-none" style={d(60)}>
          <div className="relative ml-auto h-[clamp(14rem,36svh,24rem)] w-full overflow-hidden rounded-[var(--radius-card)] bg-sand/30 sm:h-[28rem] lg:h-[min(74vh,50rem)] lg:rounded-b-[var(--radius-card)] lg:rounded-t-full">
            <Image
              src="/images/photos/hero.webp"
              alt="Giỏ mây đầy trái cây Việt tươi ngon bên bó cúc vàng và vạn thọ trong nắng sớm"
              fill
              preload
              sizes="(min-width: 1024px) 44vw, 100vw"
              className="object-cover object-[50%_60%]"
            />
          </div>
        </figure>
      </div>
    </section>
  )
}
