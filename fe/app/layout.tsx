import type { Metadata, Viewport } from 'next'
import { Be_Vietnam_Pro, Lora } from 'next/font/google'
import { Suspense } from 'react'
import './globals.css'
import { siteConfig } from '@/config/site'
import { Toaster } from '@/lib/toast'
import Header from '@/components/layout/Header'
import HeaderFallback from '@/components/layout/HeaderFallback'
import Footer from '@/components/layout/Footer'
import FloatingContact from '@/components/layout/FloatingContact'
import RevealObserver from '@/components/common/RevealObserver'
import { CatalogProvider } from '@/components/providers/CatalogProvider'
import { getCatalogData } from '@/lib/cms'

const body = Be_Vietnam_Pro({
  variable: '--font-body',
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
})

const heading = Lora({
  variable: '--font-heading',
  subsets: ['latin', 'vietnamese'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
})

export const metadata: Metadata = {
  // TODO(xac-nhan): đặt NEXT_PUBLIC_SITE_URL = tên miền thật khi go-live
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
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
            <Suspense fallback={<HeaderFallback />}>
              <Header />
            </Suspense>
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
