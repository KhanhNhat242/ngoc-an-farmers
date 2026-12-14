import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'

// Cùng font với website, tự host (src/app/fonts: woff2 cắt còn Latin + tiếng Việt – AGENTS §4, giấy phép OFL).
// Không dùng next/font/google: build trên hosting không tải được font từ Google.
const body = localFont({
  variable: '--font-body',
  src: [
    { path: './fonts/BeVietnamPro-Regular.woff2', weight: '400', style: 'normal' },
    { path: './fonts/BeVietnamPro-Medium.woff2', weight: '500', style: 'normal' },
    { path: './fonts/BeVietnamPro-SemiBold.woff2', weight: '600', style: 'normal' },
    { path: './fonts/BeVietnamPro-Bold.woff2', weight: '700', style: 'normal' },
  ],
})
const heading = localFont({
  variable: '--font-heading',
  src: [{ path: './fonts/Lora.woff2', weight: '400 700', style: 'normal' }],
  adjustFontFallback: 'Times New Roman',
})

export const metadata: Metadata = {
  title: { default: 'Quản trị – Ngọc An Farmers Market', template: '%s · Ngọc An Quản trị' },
  robots: { index: false, follow: false },
}

export const viewport: Viewport = { themeColor: '#3F2A1C' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${body.variable} ${heading.variable}`}>
      <body>{children}</body>
    </html>
  )
}
