import { siteUrl } from '@/lib/seo'
import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Suspense } from 'react'
import './globals.css'
import { siteConfig } from '@/config/site'
import { Toaster } from '@/lib/toast'
import Header from '@/components/layout/Header'
import HeaderFallback from '@/components/layout/HeaderFallback'
import TopBar from '@/components/layout/TopBar'
import Footer from '@/components/layout/Footer'
import FloatingContact from '@/components/layout/FloatingContact'
import RevealObserver from '@/components/common/RevealObserver'
import { CatalogProvider } from '@/components/providers/CatalogProvider'
import { getCatalogData } from '@/lib/cms'

// Font tự host (app/fonts: woff2 cắt còn Latin + tiếng Việt – AGENTS §4, giấy phép OFL trong thư mục).
// Không dùng next/font/google: build trên hosting cPanel không tải được font từ Google.
const body = localFont({
  variable: '--font-body',
  src: [
    { path: './fonts/BeVietnamPro-Regular.woff2', weight: '400', style: 'normal' },
    { path: './fonts/BeVietnamPro-Medium.woff2', weight: '500', style: 'normal' },
    { path: './fonts/BeVietnamPro-SemiBold.woff2', weight: '600', style: 'normal' },
    { path: './fonts/BeVietnamPro-Bold.woff2', weight: '700', style: 'normal' },
    { path: './fonts/BeVietnamPro-ExtraBold.woff2', weight: '800', style: 'normal' },
  ],
  display: 'swap',
})

const heading = localFont({
  variable: '--font-heading',
  src: [
    { path: './fonts/Lora.woff2', weight: '400 700', style: 'normal' },
    { path: './fonts/Lora-Italic.woff2', weight: '400 700', style: 'italic' },
  ],
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
})

export const metadata: Metadata = {
  // TODO(xac-nhan): đặt NEXT_PUBLIC_SITE_URL = tên miền thật khi go-live (lib/seo.ts)
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${siteConfig.name} – ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
    images: ['/images/photos/hero.webp'],
  },
}

export const viewport: Viewport = {
  themeColor: '#FBF6EE',
}

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  const catalog = await getCatalogData()
  return (
    <html lang="vi" className={`${body.variable} ${heading.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
          <CatalogProvider data={catalog}>
            {/* TopBar + header dính cùng nhau khi cuộn (cao var(--header-h)) */}
            <div className="sticky top-0 z-50">
              <TopBar />
              <Suspense fallback={<HeaderFallback />}>
                <Header />
              </Suspense>
            </div>
            <main className="flex-1">{children}</main>
            <Footer />
            <FloatingContact />
            <Toaster />
            <Suspense fallback={null}>
              <RevealObserver />
            </Suspense>
          </CatalogProvider>
      </body>
    </html>
  )
}
