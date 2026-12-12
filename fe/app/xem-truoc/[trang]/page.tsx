import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { getPreviewContent } from '@/lib/cms'
import Hero from '@/components/home/Hero'
import { AboutView } from '@/components/about/AboutView'
import { PolicySectionView } from '@/components/policy/PolicyView'
import { EditBridge } from '@/components/cms/EditBridge'

/**
 * Trang xem trước cho trình sửa trên giao diện của CMS (REQUIREMENTS F14d): CMS mở trang này trong khung (iframe)
 * kèm vé xem trước (?t=) và origin của trang quản trị (?o=). Hiện bản nháp, chữ/ảnh sửa được; thay đổi gửi về CMS
 * qua postMessage, chỉ CMS mới lưu. Không có vé hợp lệ thì không xem được. Không đưa vào sitemap, không index.
 */
export const metadata: Metadata = { title: 'Xem trước', robots: { index: false, follow: false } }

const PAGES = { 'trang-chu': 'home-hero', 'gioi-thieu': 'about-page', 'chinh-sach': 'policy-page' } as const

export default function PreviewPage({ params, searchParams }: PageProps<'/xem-truoc/[trang]'>) {
  return (
    <Suspense fallback={null}>
      <Preview params={params} searchParams={searchParams} />
    </Suspense>
  )
}

const one = (v: string | string[] | undefined) => (typeof v === 'string' ? v : '')

/** Origin trang quản trị (http/https), dùng làm đích postMessage */
function adminOrigin(o: string) {
  try {
    const u = new URL(o)
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.origin : null
  } catch {
    return null
  }
}

async function Preview({ params, searchParams }: Pick<PageProps<'/xem-truoc/[trang]'>, 'params' | 'searchParams'>) {
  const { trang } = await params
  const sp = await searchParams
  if (!(trang in PAGES)) notFound()
  const slug = PAGES[trang as keyof typeof PAGES]
  const origin = adminOrigin(one(sp.o))
  const token = one(sp.t)
  if (!token || !origin) return <Message text="Trang này chỉ mở được từ trình sửa trên giao diện của CMS." />

  let view
  if (slug === 'home-hero') {
    const r = await getPreviewContent(slug, token)
    if (!r.ok) return <Message text={r.message} />
    // Sửa banner: chỉ hiện banner (cao bằng khung), ẩn header/footer/nút nổi của layout để khung trong CMS dành hết cho banner
    view = (
      <>
        <style>{'body > :not(main) { display: none !important; } main > section:first-child { height: 100svh !important; max-height: none !important; }'}</style>
        <Hero slides={r.data} edit />
      </>
    )
  } else if (slug === 'about-page') {
    const r = await getPreviewContent(slug, token)
    if (!r.ok) return <Message text={r.message} />
    view = <AboutView content={r.data} edit />
  } else {
    const r = await getPreviewContent(slug, token)
    if (!r.ok) return <Message text={r.message} />
    // ?i=<vị trí mục>: trang của mục đó (không có trang tổng); thiếu/sai → mục đầu tiên
    const i = Number(one(sp.i))
    const index = Number.isInteger(i) && r.data.sections[i] ? i : 0
    if (!r.data.sections[index]) return <Message text="Trang Chính sách chưa có mục nào. Thêm mục ở bảng Mục lục bên trái." />
    // Vẽ sẵn mọi mục (ẩn các mục khác): đổi mục trong CMS chỉ bật/tắt ngay trong khung, không phải gọi lại máy chủ
    view = r.data.sections.map((_, k) => (
      <div key={k} data-cms-page={k} hidden={k !== index}>
        <PolicySectionView content={r.data} index={k} edit />
      </div>
    ))
  }
  return (
    <>
      {view}
      <EditBridge origin={origin} />
    </>
  )
}

function Message({ text }: { text: string }) {
  return (
    <div className="container-x py-24 text-center">
      <p className="mx-auto max-w-[32rem] text-[1.0625rem] text-earth">{text}</p>
    </div>
  )
}
