'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { siteConfig } from '@/config/site'
import { categories } from '@/data/categories'
import { useCart } from '@/lib/cart'
import { cx } from '@/lib/format'
import BrandIcon from '@/components/common/BrandIcon'
import { IconCart, IconChevronDown, IconClose, IconMenu, IconPhone, IconZalo } from '@/components/common/Icons'

const isActive = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname.startsWith(href)

/** Trang có hero nằm dưới header trong suốt (section đánh dấu data-header-overlay + .under-header) */
const OVERLAY_ROUTES = ['/', '/san-pham', '/gioi-thieu', '/lien-he']

export default function Header() {
  const pathname = usePathname()
  const { count } = useCart()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  // Còn ở trong vùng hero? Mặc định true để lần render đầu (đầu trang) đã trong suốt, không nháy nền kem
  const [inHero, setInHero] = useState(true)
  // Dropdown "Sản phẩm" mở bằng CSS hover/focus-within → sau khi bấm 1 mục thì ép đóng,
  // giữ đóng cho tới khi chuột rời khỏi mục menu (tránh mở lại ngay vì chuột còn nằm trên đó)
  const [dropdownShut, setDropdownShut] = useState(false)
  const shutDropdown = () => {
    ;(document.activeElement as HTMLElement | null)?.blur()
    setDropdownShut(true)
  }
  const headerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8)
      const hero = document.querySelector<HTMLElement>('[data-header-overlay]')
      const h = headerRef.current?.offsetHeight ?? 64
      // Hết hero khi mép dưới hero đi qua mép dưới header
      setInHero(!!hero && hero.getBoundingClientRect().bottom > h)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [pathname])

  // Đóng menu khi chuyển trang
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
  }

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [open])

  // Trong suốt: trang có hero, còn trong vùng hero, menu mobile đang đóng
  const clear = OVERLAY_ROUTES.includes(pathname) && inHero && !open
  // Chữ/icon trên nền trong suốt dùng màu sáng
  const tone = clear ? 'text-ivory' : 'text-earth-deep'

  return (
    <header
      ref={headerRef}
      data-clear={clear || undefined}
      className={cx(
        'group/header sticky top-0 z-50 border-b transition-[border-color,box-shadow] duration-500 ease-[var(--ease-nature)]',
        clear ? 'border-transparent' : scrolled ? 'border-line shadow-[var(--shadow-soft)]' : 'border-transparent',
      )}
    >
      {/* Nền đặc: "rèm" kéo từ trên xuống khi rời hero, cuộn ngược lên thì thu lại (tắt khi reduced-motion) */}
      <div
        aria-hidden
        className={cx(
          'absolute inset-0 -z-10 origin-top transition-[scale,background-color] duration-500 ease-[var(--ease-nature)] motion-reduce:transition-none',
          clear ? 'scale-y-0' : 'scale-y-100',
          scrolled ? 'bg-ivory' : 'bg-cream',
        )}
      />
      {/* Đã cuộn nhưng vẫn trong hero: nền nâu đất mờ (cùng tông lớp phủ hero) để chữ hero không chồng lên menu */}
      <div
        aria-hidden
        className={cx(
          'absolute inset-0 -z-20 bg-earth-deep/85 transition-opacity duration-500 motion-reduce:transition-none',
          clear && scrolled ? 'opacity-100' : 'opacity-0',
        )}
      />
      {/* Lớp tối nhẹ phía trên để chữ sáng luôn đọc được trên mọi ảnh hero */}
      <div
        aria-hidden
        className={cx(
          'pointer-events-none absolute inset-x-0 top-0 -z-20 h-[160%] bg-linear-to-b from-earth-deep/55 to-transparent transition-opacity duration-500 motion-reduce:transition-none',
          clear && !scrolled ? 'opacity-100' : 'opacity-0',
        )}
      />
      <div className="container-x flex h-16 items-center justify-between gap-6 lg:h-[4.5rem]">
        {/* Logo */}
        <Link href="/" className="relative z-10 shrink-0" aria-label={`${siteConfig.name} – Trang chủ`}>
          <Image
            src="/images/brand/logo-wordmark.png"
            alt={siteConfig.name}
            width={1200}
            height={363}
            preload
            className={cx('h-10 w-auto transition-opacity duration-500 lg:h-12', clear && 'opacity-0')}
            sizes="180px"
          />
          {/* Logo sáng (dùng ở footer) chồng lên khi header trong suốt */}
          <Image
            src="/images/brand/logo-wordmark-light.png"
            alt=""
            aria-hidden
            width={1200}
            height={363}
            preload
            className={cx(
              'absolute inset-0 h-10 w-auto transition-opacity duration-500 lg:h-12',
              clear ? 'opacity-100' : 'opacity-0',
            )}
            sizes="180px"
          />
        </Link>

        {/* Menu desktop */}
        <nav aria-label="Menu chính" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {siteConfig.nav.map((item) => {
              const active = isActive(pathname, item.href)
              const linkCls = cx(
                'relative inline-flex items-center gap-1 rounded-full px-4 py-2 text-[0.95rem] font-medium transition-colors',
                'transition-colors duration-500',
                clear
                  ? active
                    ? 'text-sand'
                    : 'text-ivory hover:text-sand'
                  : active
                    ? 'text-terracotta-deep'
                    : 'text-earth-deep hover:text-terracotta-deep',
              )
              if (!('hasMenu' in item)) {
                return (
                  <li key={item.href}>
                    <Link href={item.href} className={linkCls} aria-current={active ? 'page' : undefined}>
                      {item.label}
                      {active && <ActiveDot />}
                    </Link>
                  </li>
                )
              }
              return (
                <li key={item.href} className="group relative" onMouseLeave={() => setDropdownShut(false)}>
                  <Link href={item.href} className={linkCls} aria-current={active ? 'page' : undefined} aria-haspopup="true">
                    {item.label}
                    <IconChevronDown
                      className={cx(
                        'h-4 w-4 transition-transform duration-300',
                        !dropdownShut && 'group-hover:rotate-180 group-focus-within:rotate-180',
                      )}
                    />
                    {active && <ActiveDot />}
                  </Link>
                  {/* Dropdown 7 nhóm */}
                  <div
                    onClick={(e) => {
                      if ((e.target as HTMLElement).closest('a')) shutDropdown()
                    }}
                    className={cx(
                      'invisible absolute left-1/2 top-full w-[40rem] -translate-x-1/2 translate-y-2 pt-3 opacity-0 transition-all duration-300',
                      !dropdownShut &&
                        'group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100',
                    )}
                  >
                    <div className="card grid grid-cols-2 gap-1 p-3 shadow-[var(--shadow-lift)]">
                      {categories.map((c, i) => (
                        <Link
                          key={c.id}
                          href={`/san-pham?nhom=${c.id}`}
                          className="flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-cream"
                        >
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream p-1.5">
                            <BrandIcon icon={c.icon} className="h-full w-full" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[0.9rem] font-semibold leading-snug text-earth-deep">
                              <span className="mr-1.5 text-terracotta-deep">{String(i + 1).padStart(2, '0')}</span>
                              {c.name}
                            </span>
                            <span className="block truncate text-[0.875rem] text-muted">{c.hint}</span>
                          </span>
                        </Link>
                      ))}
                      <Link
                        href="/san-pham"
                        className="flex items-center justify-center gap-2 rounded-xl bg-earth p-2.5 text-[0.9rem] font-semibold text-ivory transition-colors hover:bg-earth-deep"
                      >
                        Xem tất cả sản phẩm
                      </Link>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Hành động */}
        <div className="flex items-center gap-2">
          <a
            href={siteConfig.links.zalo}
            target="_blank"
            rel="noopener noreferrer"
            className={cx(
              'btn btn-ghost hidden min-h-0! px-4! py-2.5! transition-colors duration-500 xl:inline-flex',
              clear && 'bg-ivory/15! text-ivory! hover:bg-ivory/25!',
            )}
          >
            <IconPhone className="h-4 w-4" />
            {siteConfig.contact.phoneDisplay}
          </a>
          <Link
            href="/gio-hang"
            className={cx('relative inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-500 hover:bg-sand/30', tone)}
            aria-label={`Giỏ hàng, ${count} sản phẩm`}
          >
            <IconCart className="h-6 w-6" />
            {count > 0 && (
              /* key = count → mỗi lần thêm hàng, số nảy nhẹ (badge-pop, tắt khi reduced-motion) */
              <span
                key={count}
                className="badge-pop absolute -right-1 -top-1 flex h-[1.375rem] min-w-[1.375rem] items-center justify-center rounded-full bg-cta px-1 text-[0.8125rem] font-bold text-white ring-2 ring-cream"
                aria-hidden
              >
                {count > 99 ? '99+' : count}
              </span>
            )}
          </Link>
          <button
            type="button"
            className={cx('inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-500 hover:bg-sand/30 lg:hidden', tone)}
            aria-label={open ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <IconClose className="h-6 w-6" /> : <IconMenu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      <div
        id="mobile-menu"
        className={cx(
          'fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-cream transition-[opacity,transform] duration-300 lg:hidden',
          open ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-3 opacity-0',
        )}
        aria-hidden={!open}
        inert={!open}
      >
        <nav aria-label="Menu di động" className="container-x pb-28 pt-4">
          <ul className="divide-y divide-line border-y border-line">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cx(
                    'flex items-center justify-between py-4 font-display text-[1.3rem] font-semibold',
                    isActive(pathname, item.href) ? 'text-terracotta-deep' : 'text-earth-deep',
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="eyebrow mb-3 mt-7">7 nhóm sản phẩm</p>
          <ul className="grid grid-cols-2 gap-2.5">
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/san-pham?nhom=${c.id}`}
                  className="card flex h-full items-center gap-2.5 p-2.5 text-[0.875rem] font-semibold leading-snug text-earth-deep"
                >
                  <BrandIcon icon={c.icon} className="h-9 w-9 shrink-0" />
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-7 grid grid-cols-2 gap-3">
            <a href={siteConfig.links.zalo} target="_blank" rel="noopener noreferrer" className="btn btn-primary [--zalo-text:var(--color-cta)]">
              <IconZalo className="h-5 w-5" /> Chat Zalo
            </a>
            <a href={siteConfig.links.tel} className="btn btn-outline">
              <IconPhone className="h-5 w-5" /> Gọi ngay
            </a>
          </div>
        </nav>
      </div>
    </header>
  )
}

function ActiveDot() {
  return <span className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-cta" aria-hidden />
}
