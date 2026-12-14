import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { siteConfig } from '@/config/site'
import { sectionRef } from '@/config/demo'
import { nb } from '@/lib/format'
import { IconZalo } from '@/components/common/Icons'

/**
 * Đầu trang /san-pham theo ảnh mẫu khách gửi (07/12): ảnh tràn ngang, tiêu đề giữa,
 * mép dưới là cung tròn màu nền (ngoại lệ AGENTS.md §5, như mép xé giấy trang Liên hệ),
 * nút bo tròn đặt trên đỉnh cung.
 */
/** image: ảnh nền riêng (trang nhóm dùng ảnh của nhóm); crumb: tên nhóm trên đường dẫn (khi có, "Sản phẩm" thành link) */
export default function ProductsBanner({ title, image, crumb }: { title: string; image?: string; crumb?: string }) {
  const ref = sectionRef('products-banner')
  return (
    <section className="relative isolate overflow-hidden bg-earth-deep">
      <Image
        src={image ?? ref?.src ?? '/images/photos/fruit-fresh.webp'}
        alt=""
        fill
        preload
        sizes="100vw"
        className="-z-10 object-cover"
      />
      {/* Lớp phủ nâu đất (không dùng đen) để chữ trắng đạt tương phản */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-earth-deep/55" />

      <div className="container-x flex min-h-[15rem] flex-col items-center justify-center pb-20 pt-10 text-center sm:min-h-[18rem] lg:min-h-[22rem] lg:pb-28">
        <nav aria-label="Đường dẫn" className="hero-in mb-3 text-[0.9375rem] text-ivory/85">
          <ol className="flex flex-wrap items-center justify-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-ivory hover:underline">
                Trang chủ
              </Link>
            </li>
            <li aria-hidden>/</li>
            {crumb ? (
              <>
                <li>
                  <Link href="/san-pham" className="hover:text-ivory hover:underline">
                    Sản phẩm
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="font-medium text-ivory">
                  {crumb}
                </li>
              </>
            ) : (
              <li aria-current="page" className="font-medium text-ivory">
                Sản phẩm
              </li>
            )}
          </ol>
        </nav>
        <h1
          className="hero-in text-[2.25rem] font-semibold leading-[1.1] text-ivory sm:text-[3rem] lg:text-[3.75rem]"
          style={{ '--d': '80ms' } as CSSProperties}
        >
          {nb(title)}
        </h1>
      </div>

      {/* Cung tròn màu nền section bên dưới (ivory) */}
      <div
        aria-hidden
        className="absolute -inset-x-[15%] bottom-0 h-16 translate-y-1/2 rounded-[50%] bg-ivory sm:h-20 lg:h-28"
      />
    </section>
  )
}
