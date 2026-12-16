import { siteConfig } from '@/config/site'
import { IconClock, IconPhone, IconPin } from '@/components/common/Icons'

/**
 * Thanh thông tin trên cùng, phía trên header (khách yêu cầu 16/12/2026): SĐT · địa chỉ · giờ mở cửa.
 * Dính cùng header khi cuộn (wrapper sticky trong app/layout.tsx). Cao 44px (vùng chạm); tổng chiều cao = --header-h (globals.css).
 * Mobile: SĐT + giờ mở cửa; địa chỉ hiện từ md.
 */
export default function TopBar() {
  const { contact, links } = siteConfig
  const item = 'inline-flex min-h-11 items-center gap-1.5'
  return (
    <div className="bg-earth-deep text-[0.8125rem] text-ivory">
      <div className="container-x flex items-center justify-between gap-4 sm:justify-start sm:gap-8">
        <a href={links.tel} className={`${item} shrink-0 font-semibold underline-offset-4 hover:underline`}>
          <IconPhone className="h-4 w-4 text-sand" />
          {contact.phoneDisplay}
        </a>
        <a
          href={links.googleMaps}
          target="_blank"
          rel="noopener noreferrer"
          className={`${item} hidden min-w-0 underline-offset-4 hover:underline md:inline-flex`}
          aria-label={`Địa chỉ: ${contact.address} (mở Google Maps)`}
        >
          <IconPin className="h-4 w-4 shrink-0 text-sand" />
          <span className="truncate">{contact.address}</span>
        </a>
        <p className={`${item} shrink-0`}>
          <IconClock className="h-4 w-4 text-sand" />
          <span>
            <span className="hidden sm:inline">Mở cửa </span>
            {contact.hours.display}
          </span>
        </p>
      </div>
    </div>
  )
}
