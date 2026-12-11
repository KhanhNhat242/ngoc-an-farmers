import { getHeroSlides } from '@/lib/cms'
import { HomeView } from '@/components/home/HomeView'

/** Trang chủ – bố cục ở components/home/HomeView.tsx */
export default async function HomePage() {
  return <HomeView slides={await getHeroSlides()} />
}
