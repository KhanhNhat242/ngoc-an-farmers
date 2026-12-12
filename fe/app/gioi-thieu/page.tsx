import type { Metadata } from 'next'
import { getAboutContent } from '@/lib/cms'
import { AboutView } from '@/components/about/AboutView'

export const metadata: Metadata = {
  title: 'Giới thiệu',
  description:
    'Câu chuyện Ngọc An Farmers Market – mong muốn người Việt được thưởng thức sản phẩm Việt chất lượng: hàng Việt, đặc sản OCOP, đồ nhà làm.',
  alternates: { canonical: '/gioi-thieu' },
}

export default async function AboutPage() {
  return <AboutView content={await getAboutContent()} />
}
