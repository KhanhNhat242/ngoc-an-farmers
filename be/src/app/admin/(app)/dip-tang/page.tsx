import type { Metadata } from 'next'
import { NoAccess, PageHeader } from '@/components/ui/Layout'
import { requireUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { collections } from '@/lib/db'
import { listOccasions } from '@/services/taxonomy'
import { OccasionTable } from './OccasionTable'

export const metadata: Metadata = { title: 'Dịp tặng' }

export default async function OccasionsPage() {
  const user = await requireUser()
  if (!can(user, 'occasion.write')) return <NoAccess />
  const [occs, { products }] = await Promise.all([listOccasions(), collections()])
  const used = await products.aggregate<{ _id: string; n: number }>([{ $unwind: '$occasions' }, { $group: { _id: '$occasions', n: { $sum: 1 } } }]).toArray()
  const n = new Map(used.map((u) => [u._id, u.n]))
  return (
    <>
      <PageHeader title="Dịp tặng" />
      <OccasionTable items={occs.map((o) => ({ slug: o.slug, label: o.label, note: o.note, solemn: o.solemn, order: o.order, used: n.get(o.slug) ?? 0 }))} />
    </>
  )
}
