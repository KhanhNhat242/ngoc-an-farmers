import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ButtonLink } from '@/components/ui/Button'
import { NoAccess, Badge, EmptyState, PageHeader, Pagination } from '@/components/ui/Layout'
import { Icon } from '@/components/ui/Icon'
import { requireUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { priceOrContact, str, withParams } from '@/lib/format'
import { getMediaMap } from '@/services/media'
import { listProducts } from '@/services/products'
import { listCategories, listOccasions } from '@/services/taxonomy'
import { ActiveToggle } from './ActiveToggle'
import { RowActions } from './RowActions'
import { AutoFilterForm } from '@/components/admin/AutoFilterForm'

export const metadata: Metadata = { title: 'Sản phẩm' }

export default async function ProductsPage({ searchParams }: PageProps<'/admin/san-pham'>) {
  const user = await requireUser()
  if (!can(user, 'product.write')) return <NoAccess />
  const canDelete = can(user, 'product.delete')
  const sp = await searchParams
  const f = {
    q: str(sp.q),
    category: str(sp.category),
    occasion: str(sp.occasion),
    status: (['active', 'hidden'] as const).find((s) => s === sp.status),
    needsPhoto: sp.needsPhoto === '1' || undefined,
    page: Number(str(sp.page)) || 1,
  }
  const [{ items, total, pages }, cats, occs] = await Promise.all([listProducts(f), listCategories(), listOccasions()])
  const media = await getMediaMap(items.map((p) => p.images[0]))
  const catName = new Map(cats.map((c) => [c.slug, c.name]))
  const href = (p: Record<string, string | number | undefined>) =>
    withParams('/admin/san-pham', { ...f, needsPhoto: f.needsPhoto ? 1 : undefined, ...p })
  const sel = 'control !min-h-10 !py-1.5 text-sm'

  return (
    <>
      <PageHeader title="Sản phẩm" description="Bật/tắt để hiện hoặc ẩn sản phẩm trên website ngay lập tức." actions={<ButtonLink href="/admin/san-pham/moi" variant="primary" icon="plus">Thêm sản phẩm</ButtonLink>} />
      {/* Lọc tự áp dụng khi chọn/gõ (QA 13/12: phải bấm "Lọc") */}
      <AutoFilterForm action="/admin/san-pham" className="card mb-4 grid items-center gap-3 p-4 sm:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_0.8fr_auto_auto]">
        <label className="relative sm:col-span-2 xl:col-span-1">
          <Icon name="search" size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={f.q} placeholder="Tên hoặc mô tả sản phẩm" className="control !min-h-10 pl-10" aria-label="Tìm sản phẩm" />
        </label>
        <select name="category" defaultValue={f.category ?? ''} className={sel} aria-label="Nhóm">
          <option value="">Mọi nhóm</option>
          {cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <select name="occasion" defaultValue={f.occasion ?? ''} className={sel} aria-label="Dịp">
          <option value="">Mọi dịp</option>
          {occs.map((o) => <option key={o.slug} value={o.slug}>{o.label}</option>)}
        </select>
        <select name="status" defaultValue={f.status ?? ''} className={sel} aria-label="Trạng thái">
          <option value="">Hiện và ẩn</option>
          <option value="active">Đang hiện</option>
          <option value="hidden">Đang ẩn</option>
        </select>
        <label className="inline-flex min-h-10 items-center gap-2 text-sm font-medium whitespace-nowrap">
          <input type="checkbox" name="needsPhoto" value="1" defaultChecked={f.needsPhoto} className="size-4 accent-[#6B4A2F]" />
          Cần ảnh thật
        </label>
        {f.q || f.category || f.occasion || f.status || f.needsPhoto ? (
          <Link href="/admin/san-pham" className="inline-flex min-h-11 items-center px-2 text-sm font-medium whitespace-nowrap text-terracotta-deep hover:underline">
            Xóa lọc
          </Link>
        ) : (
          <span className="hidden xl:block" />
        )}
      </AutoFilterForm>

      <div className="card overflow-hidden">
        {items.length === 0 ? (
          <EmptyState icon="product" title="Không có sản phẩm">Thử đổi bộ lọc hoặc thêm sản phẩm mới.</EmptyState>
        ) : (
          <ul className="divide-y divide-line">
            {items.map((p) => {
              const img = media.get(p.images[0])
              const link = `/admin/san-pham/${p._id.toHexString()}`
              return (
                <li key={link} className="relative flex items-center gap-4 px-4 py-3 hover:bg-ivory sm:px-5">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-cream">
                    {img && <Image src={img.url} alt="" fill sizes="64px" className="object-cover" style={p.imageFocus ? { objectPosition: p.imageFocus } : undefined} />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link href={link} className="font-semibold text-ink after:absolute after:inset-0 hover:text-terracotta-deep">{p.name}</Link>
                    <p className="truncate text-sm text-muted">{catName.get(p.category)} · {p.unit}</p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {!p.active && <Badge>Đang ẩn</Badge>}
                      {p.needsRealPhoto && <Badge tone="info">Cần ảnh thật</Badge>}
                      {p.featured && <Badge tone="earth">Nổi bật</Badge>}
                    </div>
                  </div>
                  <span className="hidden text-right font-semibold tabular-nums sm:block">{priceOrContact(p.price)}</span>
                  <ActiveToggle id={p._id.toHexString()} active={p.active} name={p.name} />
                  <RowActions id={p._id.toHexString()} name={p.name} canDelete={canDelete} />
                </li>
              )
            })}
          </ul>
        )}
      </div>
      <Pagination page={f.page} pages={pages} total={total} href={(p) => href({ page: p })} />
    </>
  )
}
