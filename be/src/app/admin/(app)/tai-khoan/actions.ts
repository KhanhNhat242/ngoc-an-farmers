'use server'

import { revalidatePath } from 'next/cache'
import { requireActor } from '@/lib/auth/current'
import { run } from '@/lib/action'
import { createUser, deleteUser, updateUser } from '@/services/users'

const done = () => revalidatePath('/admin/tai-khoan')

export async function createUserAction(data: unknown) {
  return run(async () => {
    await createUser(await requireActor('user.manage'), data)
    done()
  }, 'Đã tạo tài khoản')
}

/** Lưu popup "Sửa tài khoản": thông tin + mục được dùng; có nhập mật khẩu mới thì đặt luôn */
export async function saveUserAction(id: string, data: unknown) {
  return run(async () => {
    await updateUser(await requireActor('user.manage'), id, data)
    done()
  }, 'Đã lưu tài khoản')
}

export async function deleteUserAction(id: string) {
  return run(async () => {
    await deleteUser(await requireActor('user.manage'), id)
    done()
  }, 'Đã xóa tài khoản')
}
