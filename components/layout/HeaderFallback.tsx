import Image from 'next/image'
import Link from 'next/link'
import { siteConfig } from '@/config/site'

/** Khung header tĩnh hiển thị trong lúc Header (client) chưa sẵn sàng */
export default function HeaderFallback() {
  return (
    <header className="header-fallback sticky top-0 z-50 border-b border-transparent bg-cream">
      <div className="container-x flex h-16 items-center justify-between lg:h-[4.5rem]">
        <Link href="/" aria-label={`${siteConfig.name} – Trang chủ`}>
          <Image
            src="/images/brand/logo-wordmark.png"
            alt={siteConfig.name}
            width={1200}
            height={363}
            className="logo-dark h-10 w-auto lg:h-12"
            sizes="180px"
          />
          {/* Trang có hero dưới header: CSS (globals.css) đổi sang logo sáng, nền trong suốt – không cần JS */}
          <Image
            src="/images/brand/logo-wordmark-light.png"
            alt=""
            aria-hidden
            width={1200}
            height={363}
            className="logo-light hidden h-10 w-auto lg:h-12"
            sizes="180px"
          />
        </Link>
      </div>
    </header>
  )
}
