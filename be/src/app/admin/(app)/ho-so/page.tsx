import type { Metadata } from 'next'
import { PageHeader } from '@/components/ui/Layout'
import { requireUser } from '@/lib/auth/current'
import { ROLE_LABEL } from '@/lib/auth/permissions'
import { ProfileForms } from './ProfileForms'

export const metadata: Metadata = { title: 'Hồ sơ' }

export default async function ProfilePage() {
  const me = await requireUser()
  return (
    <>
      <PageHeader title="Hồ sơ của bạn" />
      <ProfileForms key={me.name} name={me.name} email={me.email} roleLabel={ROLE_LABEL[me.role]} />
    </>
  )
}
