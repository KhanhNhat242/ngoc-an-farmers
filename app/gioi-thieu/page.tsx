import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { SLOGANS, siteConfig } from '@/config/site'
import { categories } from '@/data/categories'
import { formatPrice, nb } from '@/lib/format'
import { POLICY } from '@/config/policy'
import { sectionRef } from '@/config/demo'
import { Section, SectionHeading } from '@/components/common/Section'
import { IconArrowRight, IconCart, IconCheck, IconHome, IconZalo } from '@/components/common/Icons'
import { USPS } from '@/components/home/HomeSections'
import { ProcessTimeline } from '@/components/about/ProcessTimeline'
import TrustMarquee from '@/components/about/TrustMarquee'
import { StoreGallery } from '@/components/about/StoreGallery'

export const metadata: Metadata = {
  title: 'Giới thiệu',
  description:
    'Câu chuyện Ngọc An Farmers Market – mong muốn người Việt được thưởng thức sản phẩm Việt chất lượng: hàng Việt, đặc sản OCOP, đồ nhà làm.',
}


const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties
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

/** Lĩnh vực kinh doanh (rút gọn từ nội dung khách gửi 08/12/2026) */
const BUSINESS_LINES = ['Hoa & trái cây tươi', 'Dinh dưỡng, OCOP', 'Nông sản sạch, phát thải thấp', 'Cây xanh']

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
              className="hero-in mt-6 text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.08] text-ivory! lg:mt-8"
              style={d(60)}
            >
              <span className="block font-normal">{nb('Hàng Việt chất lượng')}</span>
              <span className="block font-semibold text-sand">{nb('cho người Việt')}</span>
            </h1>
            {/* Lĩnh vực kinh doanh: chip ngắn thay cho danh sách dài */}
            <div className="hero-in mt-6 max-w-[34rem] lg:mt-8" style={d(140)}>
              <ul aria-label="Chuyên kinh doanh" className="flex flex-wrap gap-2">
                {BUSINESS_LINES.map((line) => (
                  <li key={line} className="rounded-full border border-ivory/30 px-3.5 py-1.5 text-[0.9375rem] text-ivory/90">
                    {line}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[1.0625rem] text-ivory/85">
                <span className="font-semibold text-sand">Đặc biệt:</span> quà tặng, mâm cúng lễ
              </p>
            </div>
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
                src={sectionRef('about-hero')?.src ?? '/images/photos/about-farmer.webp'}
                alt={sectionRef('about-hero')?.alt ?? 'Người nông dân Ngọc An cầm giỏ nông sản Việt vừa thu hoạch'}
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
          <div data-reveal="up">
            <ProcessTimeline steps={STEPS.map((s) => ({ ...s, icon: <s.icon className="h-7 w-7 lg:h-8 lg:w-8" /> }))} />
          </div>
        </div>
      </Section>

      {/* Không gian cửa hàng: lưới ảnh so le theo mẫu khách, giữ màu gốc */}
      <StoreGallery tone="cream" fadeFrom="ivory" />

      {/* 3 USP: 2 ảnh tròn nổi bồng bềnh bên trái (ngoại lệ AGENTS.md §5), chữ + danh sách bên phải */}
      <Section tone="sand" fadeFrom="cream" padding="py-16 lg:py-24" aria-labelledby="usp">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16 xl:gap-24">
          <div className="relative mx-auto aspect-square w-full max-w-[34rem]" data-reveal="up">
            {/* Ảnh lớn */}
            <div className="absolute bottom-0 right-0 w-[80%]">
              <div className="float-water relative aspect-square overflow-hidden rounded-full" style={{ '--float-dur': '8s' } as CSSProperties}>
                <Image
                  src="/images/photos/hero.webp"
                  alt="Nia trái cây Việt: xoài, thanh long, măng cụt, chôm chôm, bưởi bên bình cúc vạn thọ"
                  fill
                  sizes="(min-width: 1024px) 34vw, 80vw"
                  className="object-cover object-[50%_60%]"
                />
              </div>
            </div>
            {/* Ảnh nhỏ: viền cùng màu nền để tách khỏi ảnh lớn */}
            <div className="absolute left-0 top-[4%] w-[44%]">
              <div
                className="float-water relative aspect-square overflow-hidden rounded-full border-[6px] border-sand lg:border-8"
                style={{ '--float-dur': '6.5s', '--float-delay': '-2.4s' } as CSSProperties}
              >
                <Image
                  src="/images/photos/homemade-drinks.webp"
                  alt="Nước ép, sinh tố và yaourt nhà làm của Ngọc An"
                  fill
                  sizes="(min-width: 1024px) 15vw, 44vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          <div>
            <SectionHeading
              title="Ba giá trị chúng tôi giữ gìn"
              lead="Mỗi món hàng đến tay khách đều được Ngọc An chọn với cùng một tiêu chí: hàng Việt, tươi lành, trao gửi trọn vẹn."
              id="usp"
              className="mb-8! lg:mb-10!"
            />
            <ul className="grid gap-6 pt-8">
              {USPS.map((u, i) => (
                <li
                  key={u.title}
                  className="group relative pb-5"
                  data-reveal="up"
                  style={{ '--reveal-delay': `${i * 90}ms` } as CSSProperties}
                >
                  <h3 className="text-[1.1875rem] font-semibold transition-colors duration-300 group-hover:text-terracotta-deep motion-reduce:transition-none lg:text-[1.25rem]">
                    {nb(u.title)}
                  </h3>
                  <p className="mt-1 max-w-[32rem] leading-relaxed text-earth">{nb(u.text)}</p>
                  {/* Đường kẻ nền mờ + đường kẻ active chạy từ trái sang phải khi hover */}
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-earth/15" />
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-terracotta-deep transition-transform duration-500 ease-[var(--ease-nature)] group-hover:scale-x-100 motion-reduce:transition-none"
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* Nhãn hàng & chứng nhận: dải logo chạy ngang, hover dừng + tooltip chú thích */}
      <Section tone="ivory" fadeFrom="sand" padding="pt-16 pb-10 lg:pt-24 lg:pb-14" aria-labelledby="trust">
        <div className="container-x">
          <SectionHeading
            title="Nhãn hàng và chứng nhận uy tín"
            align="center"
            id="trust"
            className="mb-0!"
          />
        </div>
        <TrustMarquee />
      </Section>

      {/* CTA */}
      <Section tone="cream" fadeFrom="ivory" padding="py-14 lg:py-20">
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
