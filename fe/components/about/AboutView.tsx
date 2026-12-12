import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { SLOGANS, siteConfig } from '@/config/site'
import type { AboutContent } from '@/types/content'
import { cmsImg, cmsText } from '@/lib/cmsEdit'
import { formatPrice, nb } from '@/lib/format'
import { POLICY } from '@/config/policy'
import { Section, SectionHeading } from '@/components/common/Section'
import { IconArrowRight, IconCart, IconCheck, IconHome, IconZalo } from '@/components/common/Icons'
import { ProcessTimeline } from '@/components/about/ProcessTimeline'
import TrustMarquee from '@/components/about/TrustMarquee'
import { StoreGallery } from '@/components/about/StoreGallery'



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

/**
 * Nội dung trang Giới thiệu. Chữ, ảnh, lĩnh vực kinh doanh, USP, ảnh cửa hàng, nhãn hàng: sửa trong CMS (trang Giới thiệu);
 * quy trình 3 bước đọc từ config/policy. `edit`: trang xem trước của trình sửa trên giao diện (gắn data-cms cho chữ/ảnh sửa được).
 */
export function AboutView({ content: { hero, usp, gallery, trust, texts }, edit }: { content: AboutContent; edit?: boolean }) {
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
              <span className="block font-normal" {...cmsText(edit, 'hero.titleLine1')}>{nb(hero.titleLine1)}</span>
              <span className="block font-semibold text-sand" {...cmsText(edit, 'hero.titleLine2')}>{nb(hero.titleLine2)}</span>
            </h1>
            {/* Lĩnh vực kinh doanh: chip ngắn thay cho danh sách dài */}
            <div className="hero-in mt-6 max-w-[34rem] lg:mt-8" style={d(140)}>
              <ul aria-label="Chuyên kinh doanh" className="flex flex-wrap gap-2">
                {hero.businessLines.map((line, i) => (
                  <li key={line} className="rounded-full border border-ivory/30 px-3.5 py-1.5 text-[0.9375rem] text-ivory/90" {...cmsText(edit, `hero.businessLines.${i}`)}>
                    {line}
                  </li>
                ))}
              </ul>
              {hero.highlight && (
                <p className="mt-4 text-[1.0625rem] text-ivory/85">
                  <span className="font-semibold text-sand">Đặc biệt:</span> <span {...cmsText(edit, 'hero.highlight')}>{hero.highlight}</span>
                </p>
              )}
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
          <figure className="hero-in relative mx-auto w-full max-w-[34rem] lg:max-w-none" style={d(120)} {...cmsImg(edit, 'hero.image')}>
            <div className="relative aspect-[4/4.4] overflow-hidden rounded-[var(--radius-card)] rounded-br-[4.5rem] bg-sand/30 sm:aspect-[4/3.6] lg:aspect-[4/4.6] lg:rounded-br-[6rem]">
              <Image
                src={hero.image.src}
                alt={hero.image.alt}
                fill
                preload
                sizes="(min-width: 1024px) 76vw, (min-width: 640px) 46rem, 165vw" // ô cao hơn rộng + object-cover: ảnh ngang 3:2 hiển thị rộng ≈ 1,7× ô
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
            eyebrow={texts.processEyebrow}
            title={texts.processTitle}
            cms={edit ? { eyebrow: 'texts.processEyebrow', title: 'texts.processTitle' } : undefined}
            align="center"
            id="process"
          />
          <div data-reveal="up">
            <ProcessTimeline steps={STEPS.map((s) => ({ ...s, icon: <s.icon className="h-7 w-7 lg:h-8 lg:w-8" /> }))} />
          </div>
        </div>
      </Section>

      {/* Không gian cửa hàng: lưới ảnh so le theo mẫu khách, giữ màu gốc */}
      <StoreGallery tone="cream" fadeFrom="ivory" images={gallery} texts={texts} edit={edit} />

      {/* 3 USP: 2 ảnh tròn nổi bồng bềnh bên trái (ngoại lệ AGENTS.md §5), chữ + danh sách bên phải */}
      <Section tone="sand" fadeFrom="cream" padding="py-16 lg:py-24" aria-labelledby="usp">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16 xl:gap-24">
          <div className="relative mx-auto aspect-square w-full max-w-[34rem]" data-reveal="up">
            {/* Ảnh lớn */}
            <div className="absolute bottom-0 right-0 w-[80%]" {...cmsImg(edit, 'usp.imageLarge')}>
              <div className="float-water relative aspect-square overflow-hidden rounded-full" style={{ '--float-dur': '8s' } as CSSProperties}>
                <Image
                  src={usp.imageLarge.src}
                  alt={usp.imageLarge.alt}
                  fill
                  sizes="(min-width: 640px) 52rem, 120vw" // ô tròn vuông: ảnh ngang 3:2 rộng 1,5× ô (≤ 80% × 34rem; dư cho html 20px ở màn lớn)
                  className="object-cover object-[50%_60%]"
                />
              </div>
            </div>
            {/* Ảnh nhỏ: viền cùng màu nền để tách khỏi ảnh lớn */}
            <div className="absolute left-0 top-[4%] w-[44%]" {...cmsImg(edit, 'usp.imageSmall')}>
              <div
                className="float-water relative aspect-square overflow-hidden rounded-full border-[6px] border-sand lg:border-8"
                style={{ '--float-dur': '6.5s', '--float-delay': '-2.4s' } as CSSProperties}
              >
                <Image
                  src={usp.imageSmall.src}
                  alt={usp.imageSmall.alt}
                  fill
                  sizes="(min-width: 640px) 29rem, 66vw" // như trên: 1,5× ô (≤ 44% × 34rem)
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          <div>
            <SectionHeading
              title={usp.title}
              lead={usp.lead}
              id="usp"
              className="mb-8! lg:mb-10!"
              cms={edit ? { title: 'usp.title', lead: 'usp.lead' } : undefined}
            />
            <ul className="grid gap-6 pt-8">
              {usp.items.map((u, i) => (
                <li
                  key={u.title}
                  className="group relative pb-5"
                  data-reveal="up"
                  style={{ '--reveal-delay': `${i * 90}ms` } as CSSProperties}
                >
                  <h3 className="text-[1.1875rem] font-semibold transition-colors duration-300 group-hover:text-terracotta-deep motion-reduce:transition-none lg:text-[1.25rem]" {...cmsText(edit, `usp.items.${i}.title`)}>
                    {nb(u.title)}
                  </h3>
                  <p className="mt-1 max-w-[32rem] leading-relaxed text-earth" {...cmsText(edit, `usp.items.${i}.text`)}>{nb(u.text)}</p>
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
            title={texts.trustTitle}
            cms={edit ? { title: 'texts.trustTitle' } : undefined}
            align="center"
            id="trust"
            className="mb-0!"
          />
        </div>
        <TrustMarquee marks={trust} edit={edit} />
      </Section>

      {/* CTA */}
      <Section tone="cream" fadeFrom="ivory" padding="py-14 lg:py-20">
        <div className="container-x">
          <div
            className="relative overflow-hidden rounded-[var(--radius-card)] bg-earth px-6 py-10 text-center sm:px-10 lg:px-16 lg:py-14"
            data-reveal="up"
          >
            <h2 className="relative text-[1.75rem] font-semibold text-ivory! sm:text-[2.25rem]">{nb(SLOGANS.binhAn)}</h2>
            <p className="relative mx-auto mt-3 max-w-[34rem] text-ivory/80" {...cmsText(edit, 'texts.ctaText')}>
              {nb(texts.ctaText)}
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
