'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { useToast } from '@/components/ui/Toast'
import { ROLE_LABEL, type Actor } from '@/lib/auth/permissions'
import type { NavGroup } from './nav'
import { logoutAction } from '@/app/admin/(auth)/actions'

const ORDERS_HREF = '/admin/don-hang'

/** Hỏi đơn mới mỗi 15 giây khi tab đang mở (truy vấn nhẹ: đếm theo index + 1 đơn mới nhất) */
const POLL_MS = 15_000

/** Trang hiển thị danh sách đơn → tự làm mới khi có đơn mới (không làm mới trang đang nhập liệu như Tạo đơn, chi tiết đơn) */
const refreshOnNewOrder = (path: string) => path === '/admin' || path === ORDERS_HREF

/**
 * Số đơn Mới cạnh mục Đơn hàng: giá trị đầu từ layout, cập nhật mỗi lần chuyển trang, mỗi 15 giây và khi quay lại tab
 * (layout không chạy lại khi chuyển trang nên không tự có số mới). Có đơn website mới (mã mới nhất đổi) → thông báo
 * và làm mới trang Tổng quan / danh sách Đơn hàng, không cần F5.
 */
function useNewOrders(initial: number, pathname: string) {
  const [n, setN] = useState(initial)
  const router = useRouter()
  const toast = useToast()
  // Mã đơn website mới nhất đã biết; undefined = chưa hỏi lần nào (lần đầu chỉ ghi nhận, không báo)
  const latest = useRef<string | null | undefined>(undefined)
  useEffect(() => {
    let alive = true
    // Route Handler (không dùng Server Action: action chạy lần lượt, sẽ chặn lượt chuyển trang sau)
    const load = () =>
      fetch('/api/admin/new-orders', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((v: { count: number | null; latest?: string | null } | null) => {
          if (!alive || typeof v?.count !== 'number') return
          setN(v.count)
          const prev = latest.current
          latest.current = v.latest ?? null
          if (prev !== undefined && v.latest && v.latest !== prev) {
            toast.success(`Có đơn mới ${v.latest}`)
            if (refreshOnNewOrder(pathname)) router.refresh()
          }
        })
        .catch(() => {})
    load()
    const t = window.setInterval(() => document.visibilityState === 'visible' && load(), POLL_MS)
    const onVisible = () => document.visibilityState === 'visible' && load()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      alive = false
      window.clearInterval(t)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [pathname, router, toast])
  return n
}

/** Sidebar cố định (≥ lg) và ngăn kéo trên điện thoại/máy tính bảng */
export function Shell({ user, nav, newOrders: initialNew, children }: { user: Actor; nav: NavGroup[]; newOrders: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const newOrders = useNewOrders(initialNew, pathname)
  // Mục vừa bấm: đánh dấu ngay + hiện thanh tải trên cùng, không chờ trang mới về
  const [navTo, setNavTo] = useState<string | null>(null)
  // Đóng ngăn kéo khi chuyển trang
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
    setNavTo(null)
  }
  const current = navTo ?? pathname
  const onNav = (href: string) => (e: React.MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (href !== pathname) setNavTo(href)
  }
  // Menu cuộn riêng: biết còn mục bên dưới để hiện bóng mờ, và cuộn tới mục đang mở
  const navRef = useRef<HTMLElement>(null)
  const [more, setMore] = useState(false)
  const checkMore = useCallback(() => {
    const el = navRef.current
    if (el) setMore(el.scrollHeight - el.scrollTop - el.clientHeight > 4)
  }, [])
  useEffect(() => {
    const el = navRef.current
    if (!el) return
    el.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' })
    checkMore()
    const ro = new ResizeObserver(checkMore)
    ro.observe(el)
    return () => ro.disconnect()
  }, [pathname, checkMore])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <div className="min-h-dvh lg:pl-[17rem]">
      {navTo && (
        <div className="fixed inset-x-0 top-0 z-[60] h-[3px] overflow-hidden" role="progressbar" aria-label="Đang chuyển trang">
          <div className="animate-nav-progress h-full origin-left bg-terracotta" />
        </div>
      )}
      {/* Thanh trên cùng cho màn nhỏ */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-ivory/95 px-3 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Mở menu"
          aria-expanded={open}
          aria-controls="admin-nav"
          className="grid size-11 place-items-center rounded-lg text-earth-deep hover:bg-sand-soft"
        >
          <Icon name="menu" size={22} />
        </button>
        <Link href="/admin" className="flex items-center">
          <Image src="/cms-static/brand/logo-wordmark.png" alt="Ngọc An Farmers Market" width={120} height={36} className="h-8 w-auto" preload />
        </Link>
        <span className="ml-1 rounded-md bg-sand-soft px-2 py-0.5 text-xs font-semibold text-earth">Quản trị</span>
      </header>

      {open && <div className="animate-fade fixed inset-0 z-40 bg-ink/45 lg:hidden" onClick={() => setOpen(false)} aria-hidden="true" />}

      <aside
        id="admin-nav"
        className={`fixed inset-y-0 left-0 z-50 flex w-[17rem] flex-col bg-sidebar text-[#F3E8D8] transition-transform duration-300 ease-[var(--ease-nature)] lg:translate-x-0 ${
          open ? 'translate-x-0 shadow-[var(--shadow-pop)]' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[4.5rem] shrink-0 items-center justify-between px-5">
          <Link href="/admin" className="flex flex-col">
            <Image src="/cms-static/brand/logo-wordmark-light.png" alt="Ngọc An Farmers Market" width={150} height={45} className="h-9 w-auto" preload />
          </Link>
          <button type="button" onClick={() => setOpen(false)} aria-label="Đóng menu" className="grid size-10 place-items-center rounded-lg hover:bg-white/10 lg:hidden">
            <Icon name="x" />
          </button>
        </div>

        <nav
          ref={navRef}
          onScroll={checkMore}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-4 [scrollbar-color:color-mix(in_oklab,var(--color-sand)_40%,transparent)_transparent] [scrollbar-width:thin]"
          aria-label="Menu quản trị"
        >
          {nav.map((g) => (
            <div key={g.label} className="mt-4 first:mt-1">
              <p className="px-3 pb-1.5 text-[0.6875rem] font-semibold tracking-[0.08em] text-sand/80 uppercase">{g.label}</p>
              <ul className="flex flex-col gap-0.5">
                {g.items.map((it) => {
                  const active = it.href === '/admin' ? current === '/admin' : current === it.href || current.startsWith(`${it.href}/`)
                  return (
                    <li key={it.href}>
                      <Link
                        href={it.href}
                        onClick={onNav(it.href)}
                        aria-current={active ? 'page' : undefined}
                        className={`group relative flex min-h-10 items-center gap-3 rounded-lg px-3 text-[0.9375rem] transition-colors ${
                          active ? 'bg-[#FAF0DD] font-semibold text-earth-deep' : 'text-[#E9DCC8] hover:bg-white/[0.07] hover:text-white'
                        }`}
                      >
                        {active && <span className="absolute inset-y-2 -left-3 w-1 rounded-r-full bg-terracotta" aria-hidden="true" />}
                        <Icon name={it.icon} size={19} className={active ? 'text-terracotta-deep' : 'opacity-80 group-hover:opacity-100'} />
                        {it.label}
                        {it.href === ORDERS_HREF && newOrders > 0 && (
                          <span
                            className="ml-auto inline-flex min-w-6 items-center justify-center rounded-full bg-cta px-1.5 py-0.5 text-xs font-bold text-white tabular-nums"
                            aria-label={`${newOrders} đơn mới`}
                          >
                            {newOrders > 99 ? '99+' : newOrders}
                          </span>
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div
          className={`relative flex shrink-0 items-center gap-1 border-t border-white/10 p-3 transition-shadow ${
            more ? 'shadow-[0_-14px_18px_-10px_rgb(0_0_0/0.55)]' : ''
          }`}
        >
          <Link href="/admin/ho-so" className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-white/[0.07]">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sand font-semibold text-earth-deep">
              {user.name.trim()[0]?.toUpperCase() ?? '?'}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-white">{user.name}</span>
              <span className="block text-xs text-sand/80">{ROLE_LABEL[user.role]}</span>
            </span>
          </Link>
          <form action={logoutAction} className="shrink-0">
            <button
              type="submit"
              aria-label="Đăng xuất"
              title="Đăng xuất"
              className="grid size-11 place-items-center rounded-lg text-[#E9DCC8] hover:bg-white/[0.07] hover:text-white"
            >
              <Icon name="logout" size={19} />
            </button>
          </form>
        </div>
      </aside>

      <main id="main" className="mx-auto w-full max-w-[90rem] px-4 pt-6 pb-24 sm:px-6 lg:px-10 lg:pt-10">
        {children}
      </main>
    </div>
  )
}
