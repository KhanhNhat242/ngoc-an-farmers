import type { Metadata, Viewport } from 'next'
import { Be_Vietnam_Pro, Lora } from 'next/font/google'
import './globals.css'

// Cùng font với website (subset vietnamese – AGENTS §4)
const body = Be_Vietnam_Pro({ variable: '--font-body', subsets: ['latin', 'vietnamese'], weight: ['400', '500', '600', '700'] })
const heading = Lora({ variable: '--font-heading', subsets: ['latin', 'vietnamese'], weight: ['500', '600', '700'] })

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
