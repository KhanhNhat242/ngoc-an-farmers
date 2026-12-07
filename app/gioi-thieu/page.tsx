import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { SLOGANS, siteConfig } from '@/config/site'
import { categories } from '@/data/categories'
import { formatPrice, nb } from '@/lib/format'
import { POLICY } from '@/config/policy'
import { Section, SectionHeading } from '@/components/common/Section'
import { IconArrowRight, IconCart, IconCheck, IconHome, IconZalo } from '@/components/common/Icons'
import { UspList } from '@/components/home/HomeSections'

export const metadata: Metadata = {
  title: 'Giới thiệu',
  description:
    'Câu chuyện Ngọc An Farmers Market – mong muốn người Việt được thưởng thức sản phẩm Việt chất lượng: hàng Việt, đặc sản OCOP, đồ nhà làm.',
}


const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties
const rd = (i: number) => ({ '--reveal-delay': `${i * 90}ms` }) as CSSProperties
const [expMin, expMax] = POLICY.expressMinutes

/** 3 bước lấy đúng theo Chính sách bán hàng (REQUIREMENTS 14.2, 14.3, 14.8) – số đọc từ config/policy */
const STEPS = [
  {
    icon: IconCart,
    title: 'Chọn món và đặt hàng',
    text: 'Đặt trên web hoặc nhắn Zalo: chọn ngày giờ giao, ghi người nhận và nội dung thiệp. Thiệp, lời chúc theo dịp được tặng kèm.',
  },
  {
    icon: IconCheck,
    title: 'Xác nhận và duyệt mẫu',
    text: `Ngọc An báo giá trị đơn, phí giao, giờ giao dự kiến, rồi gửi ảnh hoặc video thành phẩm qua ${POLICY.approveChannels} để bạn duyệt trước khi giao.`,
  },
  {
    icon: IconHome,
    title: 'Giao tận nơi',
    text: `Nội thành TP.HCM giao hỏa tốc ${expMin}–${expMax} phút với mẫu có sẵn. Miễn phí giao cho đơn từ ${formatPrice(POLICY.freeShipMin)} trong bán kính ${POLICY.freeShipRadiusKm} km.`,
  },
]

export default function AboutPage() {
  return (
    <>
      {/* ── Hero: dải nâu đất cắt chéo, chữ trái, ảnh phải đè qua đường chéo ── */}
      <section className="relative isolate overflow-hidden pb-4 lg:pb-0" aria-labelledby="about-title">
        {/* Nền nâu đất, mép dưới chéo lên bên phải. Nền dưới là kem của section kế tiếp. */}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 -z-10 h-[78%] bg-earth-deep [clip-path:polygon(0_0,100%_0,100%_82%,0_100%)] lg:h-[calc(100%-4rem)] lg:[clip-path:polygon(0_0,100%_0,100%_70%,0_100%)]"
        />
        <div className="container-x grid items-center gap-10 pt-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pt-14 xl:gap-20">
          <div className="text-ivory lg:pb-52 xl:pb-56">
            <nav aria-label="Đường dẫn" className="hero-in text-[0.9375rem] text-ivory/75" style={d(0)}>
              <Link href="/" className="underline-offset-4 hover:text-ivory hover:underline">
                Trang chủ
              </Link>
              <span aria-hidden className="mx-2">/</span>
              <span aria-current="page" className="text-ivory">Giới thiệu</span>
            </nav>
            <h1
              id="about-title"
              className="hero-in mt-6 text-[clamp(2.25rem,5vw,4.5rem)] leading-[1.06] text-ivory! lg:mt-8"
              style={d(60)}
            >
              <span className="block font-normal">{nb('Người Việt được thưởng thức')}</span>
              <span className="block font-semibold text-sand">{nb('sản phẩm Việt chất lượng')}</span>
            </h1>
            <p className="hero-in mt-5 max-w-[34rem] text-[1.0625rem] leading-relaxed text-ivory/85 lg:mt-7 lg:text-[1.1875rem]" style={d(140)}>
              {nb(`${siteConfig.name}: hoa tươi, trái cây, đặc sản Việt, mâm lễ và cây xanh hội tụ ở một chỗ để trao gửi yêu thương.`)}
            </p>
            <div className="hero-in mt-7 flex flex-wrap gap-3 lg:mt-9" style={d(220)}>
              <Link href="/san-pham" className="btn btn-primary">
                Khám phá sản phẩm <IconArrowRight className="h-5 w-5" />
              </Link>
              <a
                href={siteConfig.links.zalo}
                target="_blank"
                rel="noopener noreferrer"
                className="btn border-[1.5px] border-ivory/70 text-ivory transition-colors hover:bg-ivory hover:text-earth-deep"
              >
                <IconZalo className="h-5 w-5" /> Tư vấn qua Zalo
              </a>
            </div>
          </div>

          {/* Ảnh: bo lớn góc dưới phải như mẫu, kéo xuống đè qua đường chéo */}
          <figure className="hero-in relative mx-auto w-full max-w-[34rem] lg:max-w-none" style={d(120)}>
            <div className="relative aspect-[4/4.4] overflow-hidden rounded-[var(--radius-card)] rounded-br-[4.5rem] bg-sand/30 sm:aspect-[4/3.6] lg:aspect-[4/4.6] lg:rounded-br-[6rem]">
              <Image
                src="/images/photos/about-farmer.webp"
                alt="Người nông dân Ngọc An cầm giỏ nông sản Việt vừa thu hoạch"
                fill
                preload
                sizes="(min-width: 1024px) 44vw, 100vw"
                className="object-cover"
              />
            </div>
          </figure>
        </div>
      </section>

      {/* ── Quy trình: 3 bước có thứ tự thật (REQUIREMENTS 14.2–14.3) ── */}
      <Section tone="ivory" padding="pt-16 pb-16 lg:pt-24 lg:pb-24" aria-labelledby="process">
        <div className="container-x">
          <SectionHeading
            eyebrow="Quy trình đặt hàng"
            title="Ba bước để món quà đến tay người nhận"
            align="center"
            id="process"
          />
          <ol className="grid gap-12 sm:gap-10 md:grid-cols-3 md:gap-6 lg:gap-10">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative flex flex-col items-center text-center" data-reveal="up" style={rd(i)}>
                {/* Mũi tên nối sang bước sau (desktop) */}
                {i < STEPS.length - 1 && (
                  <svg
                    aria-hidden
                    viewBox="0 0 120 40"
                    fill="none"
                    className="absolute left-[calc(50%+4.5rem)] top-8 hidden w-[calc(100%-9rem)] max-w-[9rem] text-earth/45 md:block lg:left-[calc(50%+5rem)] lg:w-[calc(100%-10rem)]"
                  >
                    <path d="M4 30 C 40 4, 80 4, 112 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="5 6" />
                    <path d="M103 14 L113 23 L100 27" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
                <div className="relative">
                  <span className="grid h-22 w-22 place-items-center rounded-full bg-cream text-earth-deep lg:h-24 lg:w-24">
                    <s.icon className="h-10 w-10 lg:h-11 lg:w-11" />
                  </span>
                  <span className="absolute -right-1 -top-1 grid h-9 w-9 place-items-center rounded-full border-2 border-ivory bg-terracotta-deep text-[0.875rem] font-semibold tabular-nums text-ivory">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-6 text-[1.25rem] font-semibold lg:text-[1.375rem]">{nb(s.title)}</h3>
                <p className="mt-2 max-w-[22rem] text-[1rem] leading-relaxed text-muted">{nb(s.text)}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* Câu chuyện */}
      <Section tone="cream" aria-labelledby="story">
        <div className="container-x grid items-center gap-10 lg:grid-cols-2 lg:gap-16 xl:gap-20">
          <div className="relative" data-reveal="left">
            <div className="relative aspect-[4/3.2] overflow-hidden rounded-[var(--radius-card)]">
              <Image
                src="/images/photos/fruit-fresh.webp"
                alt="Trái cây Việt tươi: xoài, bưởi, thanh long, chôm chôm, măng cụt trên lá chuối"
                fill
                sizes="(min-width: 1024px) 46vw, 100vw"
                className="reveal-zoom object-cover"
              />
            </div>
          </div>
          <div>
            <SectionHeading
              eyebrow="Câu chuyện Ngọc An"
              title="Từ mong muốn giản dị đến khu chợ nông sản Việt"
              align="left"
              id="story"
            />
            <div className="max-w-[38rem] space-y-4 leading-relaxed text-ink/85" data-reveal="up">
              <p>
                {nb(
                  'Ngọc An bắt đầu từ một mong muốn: người Việt cũng được thưởng thức sản phẩm Việt chất lượng. Vì vậy, chúng tôi ưu tiên hàng Việt chất lượng cao, đặc sản OCOP và nông sản đạt chuẩn xuất khẩu, thay vì chạy theo hàng nhập khẩu.',
                )}
              </p>
              <p>
                {nb(
                  'Ở Ngọc An, hoa tươi, trái cây, quà tặng, mâm lễ và cây xanh có đủ ở một chỗ. Bên cạnh đó là những món nhà làm mỗi ngày – nước ép, sinh tố, bánh bò, yaourt – giữ trọn vị lành tự nhiên.',
                )}
              </p>
              <p className="font-display text-[1.2rem] italic text-terracotta-deep">“{nb(siteConfig.tagline)}”</p>
            </div>
          </div>
        </div>
      </Section>

      {/* 3 USP */}
      <Section tone="sand" fadeFrom="cream" padding="py-16 lg:py-24" aria-labelledby="usp">
        <div className="container-x">
          <SectionHeading title="Ba giá trị chúng tôi giữ gìn" id="usp" className="mb-0!" />
          <UspList className="mt-8 lg:mt-10" />
        </div>
      </Section>

      {/* CTA */}
      <Section tone="ivory" padding="py-14 lg:py-20">
        <div className="container-x">
          <div
            className="relative overflow-hidden rounded-[var(--radius-card)] bg-earth px-6 py-10 text-center sm:px-10 lg:px-16 lg:py-14"
            data-reveal="up"
          >
            <h2 className="relative text-[1.75rem] font-semibold text-ivory! sm:text-[2.25rem]">{nb(SLOGANS.binhAn)}</h2>
            <p className="relative mx-auto mt-3 max-w-[34rem] text-ivory/80">
              {nb(`Ghé ${categories.length} nhóm hàng của Ngọc An hoặc nhắn Zalo để được tư vấn quà theo dịp.`)}
            </p>
            <div className="relative mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/san-pham" className="btn btn-primary">
                Khám phá sản phẩm <IconArrowRight className="h-5 w-5" />
              </Link>
              <a
                href={siteConfig.links.zalo}
                target="_blank"
                rel="noopener noreferrer"
                className="btn border-[1.5px] border-ivory/60 text-ivory [--zalo-text:var(--color-earth)] hover:bg-ivory hover:text-earth-deep hover:[--zalo-text:var(--color-cream)]"
              >
                <IconZalo className="h-6 w-6" /> Tư vấn qua Zalo
              </a>
            </div>
          </div>
        </div>
      </Section>
    </>
  )
}
