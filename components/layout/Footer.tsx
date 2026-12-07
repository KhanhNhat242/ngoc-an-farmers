import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { SLOGANS, siteConfig } from '@/config/site'
import { categories } from '@/data/categories'
import { nb } from '@/lib/format'
import { IconFacebook, IconPhone, IconPin, IconTiktok, IconZalo } from '@/components/common/Icons'

export default function Footer() {
  const { contact, links } = siteConfig
  return (
    <footer className="relative overflow-hidden bg-earth text-ivory/85">
      {/* Họa tiết nhánh lúa mờ */}
      <Image
        src="/images/brand/icon-wheat.png"
        alt=""
        width={120}
        height={209}
        className="pointer-events-none absolute -right-6 -top-6 h-72 w-auto rotate-12 opacity-[0.07]"
        aria-hidden
      />
      <div className="container-x relative py-12 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.35fr_1fr_0.8fr_1.25fr] lg:gap-12">
          {/* Thương hiệu */}
          <div>
            <Link href="/" aria-label={`${siteConfig.name} – Trang chủ`} className="inline-block">
              <Image
                src="/images/brand/logo-wordmark-light.png"
                alt={siteConfig.name}
                width={1200}
                height={363}
                className="h-14 w-auto lg:h-16"
                sizes="220px"
              />
            </Link>
            <p className="mt-5 font-display text-[1.15rem] italic text-sand">“{nb(siteConfig.tagline)}”</p>
            <p className="mt-3 max-w-[26rem] text-[0.92rem] leading-relaxed text-ivory/75">
              {nb(
                'Chợ nông sản Việt giữa lòng Bình Dương: hoa tươi, trái cây, đặc sản OCOP, mâm lễ, quà tặng và cây xanh – tuyển chọn tận tâm cho mọi nhà.',
              )}
            </p>
            <div className="mt-6 flex gap-3">
              <Social href={links.facebook} label="Facebook Ngọc An">
                <IconFacebook className="h-5 w-5" />
              </Social>
              <Social href={links.tiktok} label={`TikTok ${links.tiktokHandle}`}>
                <IconTiktok className="h-5 w-5" />
              </Social>
              <Social href={links.zalo} label="Zalo Ngọc An">
                <IconZalo className="h-6 w-6" />
              </Social>
            </div>
          </div>

          {/* Sản phẩm */}
          <nav aria-label="Nhóm sản phẩm">
            <h2 className="mb-4 font-sans text-[0.875rem] font-semibold uppercase tracking-[0.2em] text-sand!">Sản phẩm</h2>
            <ul className="space-y-2.5 text-[0.92rem]">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={`/san-pham?nhom=${c.id}`} className="transition-colors hover:text-sand">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Thông tin */}
          <nav aria-label="Thông tin">
            <h2 className="mb-4 font-sans text-[0.875rem] font-semibold uppercase tracking-[0.2em] text-sand!">Thông tin</h2>
            <ul className="space-y-2.5 text-[0.92rem]">
              <li><Link href="/gioi-thieu" className="hover:text-sand">Giới thiệu</Link></li>
              <li><Link href="/lien-he" className="hover:text-sand">Liên hệ</Link></li>
              <li><Link href="/gio-hang" className="hover:text-sand">Giỏ hàng</Link></li>
              <li><Link href="/dat-hang" className="hover:text-sand">Đặt hàng</Link></li>
            </ul>
          </nav>

          {/* Liên hệ (NAP) */}
          <div>
            <h2 className="mb-4 font-sans text-[0.875rem] font-semibold uppercase tracking-[0.2em] text-sand!">Liên hệ</h2>
            <ul className="space-y-4 text-[0.92rem]">
              <li className="flex gap-3">
                <IconPin className="mt-0.5 h-5 w-5 shrink-0 text-sand" />
                <span>
                  <a href={links.googleMaps} target="_blank" rel="noopener noreferrer" className="hover:text-sand">
                    {nb(contact.address)}
                  </a>
                  {!contact.addressConfirmed && <Pending />}
                </span>
              </li>
              <li className="flex gap-3">
                <IconPhone className="mt-0.5 h-5 w-5 shrink-0 text-sand" />
                <span>
                  <a href={links.tel} className="font-semibold text-ivory hover:text-sand">
                    {contact.phoneDisplay}
                  </a>
                  {!contact.hotlineConfirmed && <Pending text="Số liên hệ tạm, chờ hotline chính thức" />}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-ivory/15 pt-6 text-[0.875rem] text-ivory/80 md:flex-row md:items-center md:justify-between">
          <p>© 2026 {siteConfig.name}. {nb(SLOGANS.binhAn)}.</p>
          <p>{nb('Ảnh sản phẩm là ảnh minh họa – giá trên web là giá tham khảo.')}</p>
        </div>
      </div>
    </footer>
  )
}

function Social({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-ivory/25 text-ivory transition-colors hover:border-sand hover:bg-sand hover:text-earth-deep [--zalo-text:var(--color-earth)] hover:[--zalo-text:var(--color-sand)]"
    >
      {children}
    </a>
  )
}

function Pending({ text = 'Chờ xác nhận lần cuối' }: { text?: string }) {
  return (
    <span className="mt-1 block text-[0.8125rem] italic text-sand/80">({text})</span>
  )
}
