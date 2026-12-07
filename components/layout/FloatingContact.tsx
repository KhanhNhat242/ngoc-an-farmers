import type { ReactNode } from 'react'
import { siteConfig } from '@/config/site'
import { IconPhone, IconZalo } from '@/components/common/Icons'

/** Cụm 2 nút tròn Zalo + Gọi ghim góc dưới phải trên mọi trang (F7) */
export default function FloatingContact() {
  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col gap-3 sm:bottom-6 sm:right-6" aria-label="Liên hệ nhanh">
      <a
        href={siteConfig.links.zalo}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat Zalo ${siteConfig.contact.phoneDisplay}`}
        className="group relative isolate flex h-13 w-13 items-center justify-center rounded-full bg-[#0068FF] text-white [--zalo-text:#0068FF] shadow-[var(--shadow-soft)] transition-transform duration-300 ease-[var(--ease-nature)] hover:-translate-y-1 active:scale-95"
      >
        <IconZalo className="h-8 w-8" />
        <Tip>Chat Zalo</Tip>
      </a>
      <a
        href={siteConfig.links.tel}
        aria-label={`Gọi ${siteConfig.contact.phoneDisplay}`}
        className="group relative isolate flex h-13 w-13 items-center justify-center rounded-full bg-cta text-white shadow-[var(--shadow-soft)] transition-transform duration-300 ease-[var(--ease-nature)] hover:-translate-y-1 active:scale-95"
      >
        <IconPhone className="h-6 w-6" />
        <Tip>{siteConfig.contact.phoneDisplay}</Tip>
      </a>
    </div>
  )
}

function Tip({ children }: { children: ReactNode }) {
  return (
    <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full bg-earth-deep px-3 py-1.5 text-[0.875rem] font-semibold text-ivory translate-x-1 opacity-0 transition-[opacity,transform] duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 md:block">
      {children}
    </span>
  )
}
