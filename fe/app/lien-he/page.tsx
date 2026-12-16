import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'
import { mapEmbedUrl, siteConfig } from '@/config/site'
import { POLICY } from '@/config/policy'
import { formatPrice, nb } from '@/lib/format'
import { Section } from '@/components/common/Section'
import BulkOrderForm from '@/components/cart/BulkOrderForm'
import JsonLd from '@/components/seo/JsonLd'
import { breadcrumbLd, storeLd } from '@/lib/jsonLd'
import {
  IconArrowRight,
  IconCalendar,
  IconCheck,
  IconFacebook,
  IconHome,
  IconPhone,
  IconPin,
  IconTiktok,
  IconZalo,
} from '@/components/common/Icons'

export const metadata: Metadata = {
  title: 'Liên hệ',
  description: 'Liên hệ Ngọc An Farmers Market qua Zalo, điện thoại, Facebook, TikTok hoặc xem đường đi trên Google Maps.',
  alternates: { canonical: '/lien-he' },
}

const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties
const rd = (i: number) => ({ '--reveal-delay': `${i * 90}ms` }) as CSSProperties
const [expMin, expMax] = POLICY.expressMinutes

export default function ContactPage() {
  const { contact, links } = siteConfig

  /** Thông tin giao hàng – số lấy từ config/policy (REQUIREMENTS 14.2). Giờ mở cửa chưa có (Q7) → không bịa. */
  const delivery: { icon: ReactNode; text: string }[] = [
    { icon: <IconHome className="h-5 w-5" />, text: `Hỏa tốc nội thành TP.HCM ${expMin}–${expMax} phút với mẫu có sẵn` },
    { icon: <IconCheck className="h-5 w-5" />, text: `Miễn phí giao đơn từ ${formatPrice(POLICY.freeShipMin)} trong bán kính ${POLICY.freeShipRadiusKm} km` },
    { icon: <IconCalendar className="h-5 w-5" />, text: `Hàng thiết kế riêng, đơn lớn: đặt trước tối thiểu ${POLICY.customLeadDays} ngày` },
    // TODO(xac-nhan): giờ mở cửa chưa có (REQUIREMENTS Q7) – thay khi sale cung cấp
    { icon: <IconPhone className="h-4 w-4" />, text: 'Giờ mở cửa: vui lòng nhắn Zalo hoặc gọi để được báo' },
  ]

  return (
    <>
      <JsonLd data={[storeLd(), breadcrumbLd([{ name: 'Trang chủ', path: '/' }, { name: 'Liên hệ', path: '/lien-he' }])]} />
      {/* ── Banner: ảnh nền + phủ nâu đất, chữ giữa, mép dưới xé giấy (ngoại lệ AGENTS.md §5 theo mẫu khách) ── */}
      <section className="relative isolate overflow-hidden bg-earth-deep" aria-labelledby="contact-title">
        <Image
          src="/images/photos/flower-table.webp"
          alt=""
          fill
          preload
          sizes="100vw"
          className="-z-20 object-cover"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-earth-deep/75" />
        <div className="container-x flex flex-col items-center pb-24 pt-14 text-center lg:pb-32 lg:pt-20">
          <nav aria-label="Đường dẫn" className="hero-in" style={d(0)}>
            <ol className="flex items-center gap-2 rounded-full border border-ivory/60 px-4 py-1.5 text-[0.9375rem] text-ivory/85">
              <li>
                <Link href="/" className="hover:text-ivory hover:underline">
                  Trang chủ
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-ivory">
                Liên hệ
              </li>
            </ol>
          </nav>
          <h1
            id="contact-title"
            className="hero-in mt-5 text-[clamp(2.25rem,5vw,4rem)] font-semibold leading-[1.1] text-ivory!"
            style={d(80)}
          >
            {nb('Ghé Ngọc An hoặc nhắn cho chúng tôi')}
          </h1>
          <p className="hero-in mt-4 max-w-[38rem] text-[1.0625rem] leading-relaxed text-ivory/85" style={d(160)}>
            {nb('Tư vấn chọn quà, đặt mâm lễ hay hỏi giá – nhắn Zalo là nhanh nhất.')}
          </p>
        </div>
        {/* Mép xé giấy, màu = nền section kế tiếp */}
        <svg
          aria-hidden
          viewBox="0 0 1440 60"
          preserveAspectRatio="none"
          className="absolute inset-x-0 -bottom-px h-7 w-full fill-ivory lg:h-12"
        >
          <path d="M0 34 L38 26 L70 36 L112 22 L150 31 L196 18 L240 30 L282 24 L330 38 L372 27 L418 33 L460 19 L508 29 L552 23 L600 35 L648 21 L690 30 L736 25 L782 37 L826 24 L872 31 L918 17 L962 28 L1010 22 L1054 34 L1100 26 L1146 32 L1190 20 L1236 30 L1282 24 L1326 36 L1370 23 L1410 29 L1440 25 L1440 60 L0 60 Z" />
        </svg>
      </section>

      {/* ── 3 thẻ liên hệ: icon tròn đè mép trên (ngoại lệ AGENTS.md §5 theo mẫu khách); hover thẻ nào thì thẻ đó chuyển nền nâu đậm ── */}
      {/* -mt-px: đè 1px lên banner để không lộ khe nền nâu dưới mép xé giấy (làm tròn subpixel trên mobile) */}
      <Section tone="ivory" padding="pt-14 pb-8 lg:pt-20 lg:pb-12" className="-mt-px">
        <div className="container-x grid gap-12 md:grid-cols-3 md:gap-6 lg:gap-8">
          <ContactCard
            i={0}
            icon={<IconPhone className="h-6 w-6" />}
            title={contact.phoneDisplay}
            note={!contact.hotlineConfirmed ? 'Số liên hệ tạm thời, chờ hotline chính thức' : undefined}
            text="Gọi để đặt nhanh, hỏi mẫu có sẵn hoặc giờ giao."
            action={
              <a href={links.tel} className="btn btn-outline min-h-11! px-4! py-2! group-hover:border-ivory group-hover:bg-ivory group-hover:text-earth-deep group-focus-within:border-ivory group-focus-within:bg-ivory group-focus-within:text-earth-deep hover:border-sand! hover:bg-sand! hover:text-earth-deep!">
                <IconPhone className="h-4 w-4" /> Gọi ngay
              </a>
            }
          />
          <ContactCard
            i={1}
            icon={<IconZalo className="h-7 w-7" />}
            title="Nhắn Zalo"
            text="Kênh nhanh nhất: gửi mẫu muốn đặt, Ngọc An báo giá và gửi ảnh thành phẩm để bạn duyệt trước khi giao."
            action={
              <a
                href={links.zalo}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline min-h-11! px-4! py-2! [--zalo-text:var(--color-cream)] hover:[--zalo-text:var(--color-sand)]! group-hover:[--zalo-text:var(--color-ivory)] group-focus-within:[--zalo-text:var(--color-ivory)] group-hover:border-ivory group-hover:bg-ivory group-hover:text-earth-deep group-focus-within:border-ivory group-focus-within:bg-ivory group-focus-within:text-earth-deep hover:border-sand! hover:bg-sand! hover:text-earth-deep!"
              >
                <IconZalo className="h-5 w-5" /> Chat Zalo
              </a>
            }
          />
          <ContactCard
            i={2}
            icon={<IconPin className="h-6 w-6" />}
            title="Cửa hàng"
            note={!contact.addressConfirmed ? 'Địa chỉ đang chờ sale xác nhận lần cuối' : undefined}
            text={contact.address}
            action={
              <a
                href={links.googleMaps}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-terracotta-deep transition-colors duration-300 hover:underline group-focus-within:text-sand group-hover:text-sand"
              >
                Chỉ đường trên Google Maps <IconArrowRight className="h-4 w-4" />
              </a>
            }
          />
        </div>
      </Section>

      {/* ── Giao hàng + mạng xã hội (trái) · bản đồ cửa hàng (phải) ── */}
      <Section tone="ivory" padding="pt-8 pb-16 lg:pt-12 lg:pb-26">
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:gap-14 xl:gap-20">
          <div className="flex flex-col">
            <div data-reveal="up">
              <h2 className="text-[1.5rem] font-semibold lg:text-[1.75rem]">{nb('Giao hàng tận nơi')}</h2>
              <p className="mt-3 max-w-[38rem] leading-relaxed text-muted">
                {nb('Ngọc An xác nhận giá trị đơn, phí giao và giờ giao dự kiến qua điện thoại hoặc Zalo trước khi giao.')}
              </p>
              <ul className="mt-5 grid max-w-[38rem] gap-2">
                {delivery.map((it) => (
                  <li key={it.text} className="group relative flex items-start gap-3 pb-2.5 text-earth-deep">
                    <span
                      aria-hidden
                      className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-earth text-ivory transition-colors duration-300 group-hover:bg-terracotta-deep motion-reduce:transition-none"
                    >
                      {it.icon}
                    </span>
                    <span className="leading-relaxed">{nb(it.text)}</span>
                    {/* Đường kẻ nền mờ + đường kẻ active chạy từ trái sang phải khi hover (giống khối USP trang Giới thiệu) */}
                    <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-earth/15" />
                    <span
                      aria-hidden
                      className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-terracotta-deep transition-transform duration-500 ease-[var(--ease-nature)] group-hover:scale-x-100 motion-reduce:transition-none"
                    />
                  </li>
                ))}
              </ul>
              {/* TODO: thêm link sang /chinh-sach-ban-hang khi có trang F10 */}
            </div>

            {/* F9: Facebook, TikTok */}
            <div className="mt-6 flex flex-wrap gap-3" data-reveal="up">
              <a href={links.facebook} target="_blank" rel="noopener noreferrer" className="btn btn-outline min-h-11! px-4! py-2!">
                <IconFacebook className="h-5 w-5" /> Fanpage Facebook
              </a>
              <a href={links.tiktok} target="_blank" rel="noopener noreferrer" className="btn btn-outline min-h-11! px-4! py-2!">
                <IconTiktok className="h-5 w-5" /> {links.tiktokHandle}
              </a>
            </div>
          </div>

          {/* Bản đồ cửa hàng: cao bằng cột trái trên desktop */}
          <div className="flex flex-col" data-reveal="up">
            <h2 className="text-[1.5rem] font-semibold lg:text-[1.75rem]">{nb('Vị trí cửa hàng')}</h2>
            <div className="relative mt-4 min-h-[20rem] flex-1 overflow-hidden rounded-[var(--radius-card)] border border-line lg:min-h-[24rem]">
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
        </div>
      </Section>

      {/* ── F13: Báo giá quà tặng doanh nghiệp / đặt số lượng lớn (theo mẫu khách, 09/12) ── */}
      <Section
        id="dat-hang-so-luong-lon"
        tone="cream"
        fadeFrom="ivory"
        aria-labelledby="bulk-order-title"
        className="scroll-mt-[calc(var(--header-h)+1rem)]"
      >
        <div className="container-x">
          <div data-reveal="up">
            <BulkOrderForm titleId="bulk-order-title" />
          </div>
        </div>
      </Section>
    </>
  )
}

function ContactCard({
  i,
  icon,
  title,
  text,
  note,
  action,
}: {
  i: number
  icon: ReactNode
  title: string
  text: string
  note?: string
  action: ReactNode
}) {
  const fade = 'transition-colors duration-300 motion-reduce:transition-none'
  return (
    // data-reveal ở lớp ngoài để transition của nó không đè transition hover của thẻ
    <div data-reveal="up" style={rd(i)} className="flex">
      {/* Mặc định nền kem; hover / focus bên trong → nền nâu đậm, chữ sáng */}
      <div className="group relative flex flex-1 flex-col rounded-[var(--radius-card)] border-[1.5px] border-dashed border-earth/40 bg-cream px-6 pb-6 pt-11 transition-[background-color,border-color,transform,box-shadow] duration-[400ms] ease-[var(--ease-nature)] focus-within:border-earth-deep focus-within:bg-earth-deep hover:-translate-y-1 hover:border-earth-deep hover:bg-earth-deep hover:shadow-[var(--shadow-lift)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
        <span
          aria-hidden
          className={`absolute -top-7 left-6 grid h-14 w-14 place-items-center rounded-full border-4 border-ivory bg-earth text-ivory [--zalo-text:var(--color-earth)] group-focus-within:bg-sand group-focus-within:text-earth-deep group-focus-within:[--zalo-text:var(--color-sand)] group-hover:bg-sand group-hover:text-earth-deep group-hover:[--zalo-text:var(--color-sand)] ${fade}`}
        >
          {icon}
        </span>
        <h2 className={`text-[1.25rem] font-semibold group-focus-within:text-ivory! group-hover:text-ivory! lg:text-[1.375rem] ${fade}`}>{nb(title)}</h2>
        <p className={`mt-2 flex-1 leading-relaxed text-muted group-focus-within:text-ivory/85 group-hover:text-ivory/85 ${fade}`}>{nb(text)}</p>
        {note && (
          <p
            className={`mt-3 inline-flex self-start rounded-full bg-sand/40 px-3 py-1 text-[0.8125rem] italic text-earth-deep group-focus-within:bg-sand group-hover:bg-sand ${fade}`}
          >
            {note}
          </p>
        )}
        <div className="mt-4">{action}</div>
      </div>
    </div>
  )
}
