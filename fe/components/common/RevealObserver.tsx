'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/**
 * Thêm .is-revealed cho phần tử [data-reveal] khi cuộn tới (hiện 1 lần).
 * Theo dõi cả phần tử thêm mới (lọc sản phẩm, chuyển trang).
 * Lưu ý: khối client trong <Suspense> có thể hydrate SAU khi observer đã gắn class → phần tử [data-reveal]
 * render trong component client phải có `suppressHydrationWarning` (React không vá lại className, class giữ nguyên).
 */
export default function RevealObserver() {
  const pathname = usePathname()

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-revealed'))
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-revealed')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    )

    const scan = (root: ParentNode) =>
      root.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-revealed)').forEach((el) => io.observe(el))

    scan(document)

    const mo = new MutationObserver((muts) => {
      for (const m of muts) {
        m.addedNodes.forEach((n) => {
          if (!(n instanceof HTMLElement)) return
          if (n.matches('[data-reveal]:not(.is-revealed)')) io.observe(n)
          scan(n)
        })
      }
    })
    mo.observe(document.body, { childList: true, subtree: true })

    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [pathname])

  return null
}
