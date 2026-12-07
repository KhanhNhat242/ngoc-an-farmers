import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { SLOGANS, siteConfig, type SloganKey } from '@/config/site'
import { categories } from '@/data/categories'
import { nb } from '@/lib/format'
import { Section, SectionHeading } from '@/components/common/Section'
import PageBanner from '@/components/common/PageBanner'
import BrandIcon from '@/components/common/BrandIcon'
import { IconArrowRight, IconZalo } from '@/components/common/Icons'
import { UspList } from '@/components/home/HomeSections'
import type { CategoryIconKey } from '@/types'

export const metadata: Metadata = {
  title: 'Giới thiệu',
  description:
    'Câu chuyện Ngọc An Farmers Market – mong muốn người Việt được thưởng thức sản phẩm Việt chất lượng: hàng Việt, đặc sản OCOP, đồ nhà làm.',
}

const SLOGAN_CARDS: { key: SloganKey; icon: CategoryIconKey; for: string }[] = [
  { key: 'binhAn', icon: 'gifts', for: 'Thương hiệu Ngọc An' },
  { key: 'leNghi', icon: 'gifts', for: 'Mâm lễ & thờ cúng' },
  { key: 'yeuThuong', icon: 'flowers', for: 'Hoa tươi & quà tặng' },
  { key: 'ocop', icon: 'nutrition', for: 'Nutrition & đặc sản OCOP' },
  { key: 'tuoiMoi', icon: 'fruit', for: 'Trái cây & đồ nhà làm' },
  { key: 'sinhKhi', icon: 'plant', for: 'Cây xanh phong thủy' },
]

export default function AboutPage() {
  return (
    <>
      <PageBanner
        title="Người Việt được thưởng thức sản phẩm Việt chất lượng"
        lead={`${siteConfig.name} – nơi hoa tươi, trái cây, đặc sản OCOP, mâm lễ và cây xanh hội tụ để trao gửi yêu thương.`}
        crumbs={[{ href: '/', label: 'Trang chủ' }, { label: 'Giới thiệu' }]}
        image="/images/photos/about-farmer.webp"
      />

      {/* Câu chuyện */}
      <Section tone="ivory" fadeFrom="cream" aria-labelledby="story">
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
      <Section tone="sand" fadeFrom="ivory" padding="py-16 lg:py-24" aria-labelledby="usp">
        <div className="container-x">
          <SectionHeading title="Ba giá trị chúng tôi giữ gìn" id="usp" className="mb-0!" />
          <UspList className="mt-8 lg:mt-10" />
        </div>
      </Section>

      {/* 6 slogan */}
      <Section tone="ivory" fadeFrom="sand" aria-labelledby="slogans">
        <div className="container-x">
          <SectionHeading
            title="Mỗi nhóm hàng, một lời trao gửi"
            lead="Sáu câu slogan Ngọc An gửi gắm vào từng sản phẩm, từng dịp lễ."
            id="slogans"
          />
          <ul className="grid border-t border-earth/15 md:grid-cols-2 md:gap-x-12">
            {SLOGAN_CARDS.map((s, i) => (
              <li
                key={s.key}
                data-reveal="up"
                style={{ '--reveal-delay': `${(i % 2) * 80}ms` } as CSSProperties}
                className="flex items-start gap-4 border-b border-earth/15 py-5 sm:py-6"
              >
                <BrandIcon icon={s.icon} className="mt-1 h-9 w-9 shrink-0" />
                <div>
                  <p className="text-[0.9375rem] font-semibold text-earth">{s.for}</p>
                  <p className="mt-1 font-display text-[1.2rem] italic leading-snug text-earth-deep sm:text-[1.3rem]">
                    “{nb(SLOGANS[s.key])}”
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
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
