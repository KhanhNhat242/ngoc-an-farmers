import Image from 'next/image'
import { Icon } from '@/components/ui/Icon'

/** Trang chủ web: FE_URL (admin mở ở tên miền riêng của CMS) hoặc '/' (admin mở qua <tên miền web>/admin) */
const webHome = () => process.env.FE_URL?.replace(/\/+$/, '') || '/'

/** Khung các trang đăng nhập: ảnh thương hiệu bên trái (màn lớn), form bên phải */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const home = webHome()
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden bg-sidebar lg:block">
        <Image src="/cms-static/brand/auth-cover.webp" alt="" fill sizes="55vw" className="object-cover opacity-70" preload />
        <div className="absolute inset-0 bg-gradient-to-t from-sidebar via-sidebar/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-[#F3E8D8]">
          {/* <a> (không dùng Link): trang web là zone khác */}
          <a href={home} className="inline-block rounded-lg" title="Về trang web">
            <Image src="/cms-static/brand/logo-wordmark-light.png" alt="Ngọc An Farmers Market – về trang web" width={220} height={66} className="h-14 w-auto" />
          </a>
          <p className="mt-5 max-w-md font-display text-2xl leading-snug text-white">Vào Ngọc An – chạm Bình An</p>
          <p className="mt-2 max-w-md text-sm text-sand">Trang quản trị sản phẩm, đơn hàng và nội dung website.</p>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center bg-ivory px-5 py-12">
        <a href={home} className="mb-8 rounded-lg lg:hidden" title="Về trang web">
          <Image src="/cms-static/brand/logo-wordmark.png" alt="Ngọc An Farmers Market – về trang web" width={180} height={54} className="h-12 w-auto" preload />
        </a>
        <div className="w-full max-w-[25rem]">{children}</div>
        <a
          href={home}
          className="mt-6 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-earth hover:bg-sand-soft hover:text-earth-deep"
        >
          <Icon name="chevron-left" size={18} />
          Về trang web
        </a>
      </div>
    </div>
  )
}
