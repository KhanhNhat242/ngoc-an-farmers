import Image from 'next/image'

/** Khung các trang đăng nhập: ảnh thương hiệu bên trái (màn lớn), form bên phải */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden bg-sidebar lg:block">
        <Image src="/cms-static/brand/auth-cover.webp" alt="" fill sizes="55vw" className="object-cover opacity-70" preload />
        <div className="absolute inset-0 bg-gradient-to-t from-sidebar via-sidebar/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-[#F3E8D8]">
          <Image src="/cms-static/brand/logo-wordmark-light.png" alt="Ngọc An Farmers Market" width={220} height={66} className="h-14 w-auto" />
          <p className="mt-5 max-w-md font-display text-2xl leading-snug text-white">Vào Ngọc An – chạm Bình An</p>
          <p className="mt-2 max-w-md text-sm text-sand">Trang quản trị sản phẩm, đơn hàng và nội dung website.</p>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center bg-ivory px-5 py-12">
        <Image src="/cms-static/brand/logo-wordmark.png" alt="Ngọc An Farmers Market" width={180} height={54} className="mb-8 h-12 w-auto lg:hidden" preload />
        <div className="w-full max-w-[25rem]">{children}</div>
      </div>
    </div>
  )
}
