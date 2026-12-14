import type { Metadata } from 'next'
import Link from 'next/link'
import { Section } from '@/components/common/Section'
import { nb } from '@/lib/format'

export const metadata: Metadata = {
  title: 'Không tìm thấy trang',
  robots: { index: false },
}

/**
 * Trang 404 theo giao diện web (link sai, sản phẩm không còn – notFound()). Nằm trong layout gốc nên có
 * header, footer, nút Zalo/Gọi như các trang khác.
 */
export default function NotFound() {
  return (
    <Section tone="cream" padding="py-20 lg:py-28">
      <div className="container-x flex flex-col items-center text-center">
        <p className="font-display text-[4.5rem] leading-none font-semibold text-terracotta lg:text-[6rem]" aria-hidden>
          404
        </p>
        <h1 className="mt-4 text-[1.75rem] font-semibold leading-tight text-earth-deep sm:text-[2.25rem]">{nb('Không tìm thấy trang')}</h1>
        <p className="mt-3 max-w-[34rem] leading-relaxed text-earth">
          {nb('Đường dẫn có thể đã thay đổi hoặc sản phẩm không còn bán. Mời bạn về trang chủ hoặc xem các sản phẩm đang có.')}
        </p>
        <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <Link href="/" className="btn btn-primary min-h-11">
            Về trang chủ
          </Link>
          <Link href="/san-pham" className="btn btn-outline min-h-11">
            Xem sản phẩm
          </Link>
        </div>
      </div>
    </Section>
  )
}
