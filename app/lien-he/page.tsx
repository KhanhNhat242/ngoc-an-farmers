import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { mapEmbedUrl, siteConfig } from '@/config/site'
import { nb } from '@/lib/format'
import { Section } from '@/components/common/Section'
import PageBanner from '@/components/common/PageBanner'
import { IconArrowRight, IconFacebook, IconPhone, IconPin, IconTiktok, IconZalo } from '@/components/common/Icons'

export const metadata: Metadata = {
  title: 'Liên hệ',
  description: 'Liên hệ Ngọc An Farmers Market qua Zalo, điện thoại, Facebook, TikTok hoặc xem đường đi trên Google Maps.',
}

export default function ContactPage() {
  const { contact, links } = siteConfig
  return (
    <>
      <PageBanner
        title="Ghé Ngọc An hoặc nhắn cho chúng tôi"
        lead="Tư vấn chọn quà, đặt mâm lễ hay hỏi giá – nhắn Zalo là nhanh nhất."
        crumbs={[{ href: '/', label: 'Trang chủ' }, { label: 'Liên hệ' }]}
        image="/images/photos/flower-table.webp"
      />

      <Section tone="ivory" fadeFrom="cream" padding="pt-8 pb-16 lg:pt-12 lg:pb-26">
        <div className="container-x grid items-stretch gap-6 lg:grid-cols-[26rem_1fr] lg:gap-8 xl:grid-cols-[28rem_1fr]">
          <div className="flex flex-col gap-4">
            <ContactCard
              icon={<IconPin className="h-6 w-6" />}
              title="Địa chỉ cửa hàng"
              note={!contact.addressConfirmed ? 'Địa chỉ đang chờ sale xác nhận lần cuối' : undefined}
            >
              <p className="text-earth-deep">{nb(contact.address)}</p>
              <a
                href={links.googleMaps}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 text-[0.9rem] font-semibold text-terracotta-deep hover:underline"
              >
                Chỉ đường trên Google Maps <IconArrowRight className="h-4 w-4" />
              </a>
            </ContactCard>

            <ContactCard
              icon={<IconPhone className="h-6 w-6" />}
              title="Điện thoại / Zalo"
              note={!contact.hotlineConfirmed ? 'Số liên hệ tạm thời, chờ hotline chính thức' : undefined}
            >
              <a href={links.tel} className="text-[1.35rem] font-bold text-earth-deep hover:text-cta">
                {contact.phoneDisplay}
              </a>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <a href={links.zalo} target="_blank" rel="noopener noreferrer" className="btn min-h-11! bg-[#0068FF] px-4! py-2! text-white [--zalo-text:#0068FF] hover:bg-[#0052CC]">
                  <IconZalo className="h-5 w-5" /> Chat Zalo
                </a>
                <a href={links.tel} className="btn btn-primary min-h-11! px-4! py-2!">
                  <IconPhone className="h-4 w-4" /> Gọi ngay
                </a>
              </div>
            </ContactCard>

            <ContactCard icon={<IconFacebook className="h-6 w-6" />} title="Mạng xã hội">
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                <a
                  href={links.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-earth/25 px-4 py-3 font-semibold text-earth-deep transition-colors hover:border-[#1877F2] hover:text-[#1877F2]"
                >
                  <IconFacebook className="h-6 w-6 text-[#1877F2]" /> Fanpage Facebook
                </a>
                <a
                  href={links.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-earth/25 px-4 py-3 font-semibold text-earth-deep transition-colors hover:border-ink hover:text-ink"
                >
                  <IconTiktok className="h-6 w-6" /> {links.tiktokHandle}
                </a>
              </div>
            </ContactCard>
          </div>

          <div className="card relative min-h-[22rem] overflow-hidden p-0 lg:min-h-full">
            <iframe
              src={mapEmbedUrl}
              title={`Bản đồ đường đến ${siteConfig.name}`}
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </Section>
    </>
  )
}

function ContactCard({
  icon,
  title,
  note,
  children,
}: {
  icon: ReactNode
  title: string
  note?: string
  children: ReactNode
}) {
  return (
    <div className="card flex gap-4 p-5 sm:p-6" data-reveal="up">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sand/40 text-earth">{icon}</span>
      <div className="min-w-0 flex-1">
        <h2 className="mb-2 font-sans text-[0.8125rem] font-semibold uppercase tracking-[0.18em] text-terracotta-deep!">{title}</h2>
        {children}
        {note && (
          <p className="mt-3 inline-flex rounded-full bg-sand/30 px-3 py-1 text-[0.8125rem] italic text-earth">{note}</p>
        )}
      </div>
    </div>
  )
}
