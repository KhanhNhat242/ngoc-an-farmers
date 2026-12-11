'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { requireActor } from '@/lib/auth/current'
import { run } from '@/lib/action'
import { SESSION_COOKIE } from '@/services/auth'
import { changeOwnPassword, updateOwnProfile } from '@/services/users'

export async function updateProfileAction(data: unknown) {
  return run(async () => {
    await updateOwnProfile(await requireActor(), data)
    revalidatePath('/admin', 'layout')
  }, 'Đã lưu hồ sơ')
}
export async function changePasswordAction(data: unknown) {
  return run(async () => {
    const token = (await cookies()).get(SESSION_COOKIE)?.value
    await changeOwnPassword(await requireActor(), data, token)
  }, 'Đã đổi mật khẩu. Các thiết bị khác đã bị đăng xuất.')
}
