import { beforeEach, describe, expect, it } from 'vitest'
import { collections } from '@/lib/db'
import { LOCK_MINUTES, login, needsSetup, setupFirstAdmin, userFromSession } from '@/services/auth'
import { createUser, deleteUser, listUsers, updateUser } from '@/services/users'
import { can, DEFAULT_STAFF_AREAS, type Actor } from '@/lib/auth/permissions'

const PW = 'mat-khau-dai-123'
let admin: Actor

beforeEach(async () => {
  const c = await collections()
  await Promise.all([c.users.deleteMany({}), c.sessions.deleteMany({})])
  admin = (await setupFirstAdmin({ name: 'Chủ cửa hàng', email: 'Admin@NgocAn.vn', password: PW })).user
})

describe('Đăng nhập', () => {
  it('tài khoản đầu tiên là quản trị viên; không khởi tạo lại được', async () => {
    expect(admin).toMatchObject({ role: 'admin', email: 'admin@ngocan.vn' })
    expect(await needsSetup()).toBe(false)
    await expect(setupFirstAdmin({ name: 'Khác', email: 'x@y.vn', password: PW })).rejects.toMatchObject({ status: 409 })
  })

  it('đúng mật khẩu → phiên dùng được; phiên hết hạn → không còn đăng nhập', async () => {
    const { token } = await login({ email: 'admin@ngocan.vn', password: PW })
    expect(await userFromSession(token)).toMatchObject({ id: admin.id })
    expect(await userFromSession(token, new Date(Date.now() + 8 * 86_400_000))).toBeNull()
    expect(await userFromSession('token-gia')).toBeNull()
  })

  it('ghi nhớ đăng nhập → phiên 30 ngày; không ghi nhớ → tối đa 1 ngày', async () => {
    const now = new Date()
    const day = 86_400_000
    const short = await login({ email: 'admin@ngocan.vn', password: PW }, now)
    expect(short.remember).toBe(false)
    expect(await userFromSession(short.token, new Date(now.getTime() + day - 60_000))).toMatchObject({ id: admin.id })
    expect(await userFromSession(short.token, new Date(now.getTime() + day + 60_000))).toBeNull()
    const long = await login({ email: 'admin@ngocan.vn', password: PW, remember: true }, now)
    expect(long.remember).toBe(true)
    expect(await userFromSession(long.token, new Date(now.getTime() + 29 * day))).toMatchObject({ id: admin.id })
    expect(await userFromSession(long.token, new Date(now.getTime() + 31 * day))).toBeNull()
  })

  it('sai 5 lần → khóa 10 phút, kể cả khi nhập đúng; hết hạn khóa thì đăng nhập lại được', async () => {
    const now = new Date()
    for (let i = 0; i < 4; i++)
      await expect(login({ email: 'admin@ngocan.vn', password: 'sai' }, now)).rejects.toMatchObject({ message: 'Email hoặc mật khẩu không đúng.' })
    await expect(login({ email: 'admin@ngocan.vn', password: 'sai' }, now)).rejects.toMatchObject({ message: expect.stringContaining('tạm khóa') })
    await expect(login({ email: 'admin@ngocan.vn', password: PW }, now)).rejects.toMatchObject({ status: 423 })
    const later = new Date(now.getTime() + (LOCK_MINUTES + 1) * 60_000)
    await expect(login({ email: 'admin@ngocan.vn', password: PW }, later)).resolves.toMatchObject({ user: { id: admin.id } })
  })

  it('tài khoản bị khóa: không đăng nhập được, phiên cũ mất hiệu lực', async () => {
    const id = await createUser(admin, { name: 'Lan', email: 'lan@ngocan.vn', role: 'staff', password: PW })
    const { token } = await login({ email: 'lan@ngocan.vn', password: PW })
    await updateUser(admin, id, { name: 'Lan', email: 'lan@ngocan.vn', role: 'staff', disabled: true })
    expect(await userFromSession(token)).toBeNull()
    await expect(login({ email: 'lan@ngocan.vn', password: PW })).rejects.toMatchObject({ status: 403 })
  })
})

describe('Tài khoản', () => {
  it('nhân viên không tạo được tài khoản; email trùng bị từ chối', async () => {
    const id = await createUser(admin, { name: 'Lan', email: 'lan@ngocan.vn', role: 'staff', password: PW })
    const staff = (await listUsers(admin)).find((u) => u.id === id)!
    await expect(createUser({ ...staff, role: 'staff' }, { name: 'A', email: 'a@b.vn', role: 'admin', password: PW })).rejects.toMatchObject({ status: 403 })
    await expect(createUser(admin, { name: 'Lan 2', email: 'LAN@ngocan.vn', role: 'staff', password: PW })).rejects.toMatchObject({ status: 409 })
  })

  it('không hạ quyền, khóa hay xóa được quản trị viên cuối cùng', async () => {
    await expect(updateUser(admin, admin.id, { name: 'A', email: admin.email, role: 'staff', disabled: false })).rejects.toMatchObject({ status: 409 })
    await expect(updateUser(admin, admin.id, { name: 'A', email: admin.email, role: 'admin', disabled: true })).rejects.toMatchObject({ status: 409 })
    const id2 = await createUser(admin, { name: 'Admin 2', email: 'a2@ngocan.vn', role: 'admin', password: PW })
    await expect(deleteUser(admin, admin.id)).rejects.toMatchObject({ status: 409 })
    await deleteUser(admin, id2)
    expect(await listUsers(admin)).toHaveLength(1)
  })
})

describe('Phân quyền nhân viên theo mục menu', () => {
  it('nhân viên chỉ dùng được các mục được chọn; đổi mục có hiệu lực ngay', async () => {
    const id = await createUser(admin, { name: 'Lan', email: 'lan@ngocan.vn', role: 'staff', access: ['orders', 'banner'], password: PW })
    const { token } = await login({ email: 'lan@ngocan.vn', password: PW })
    const lan = (await userFromSession(token))!
    expect(lan.access).toEqual(['orders', 'banner'])
    expect(can(lan, 'order.write')).toBe(true)
    expect(can(lan, 'content.home-hero')).toBe(true)
    expect(can(lan, 'media.write')).toBe(true) // gắn ảnh banner
    expect(can(lan, 'media.library')).toBe(false)
    expect(can(lan, 'product.write')).toBe(false)
    expect(can(lan, 'content.policy-page')).toBe(false)
    expect(can(lan, 'order.delete')).toBe(false)
    expect(can(lan, 'user.manage')).toBe(false)

    await updateUser(admin, id, { name: 'Lan', email: 'lan@ngocan.vn', role: 'staff', access: ['products'], disabled: false })
    const after = (await userFromSession(token))!
    expect(can(after, 'order.read')).toBe(false)
    expect(can(after, 'product.write')).toBe(true)
  })

  it('nhân viên cũ chưa có danh sách mục giữ quyền mặc định; mục lạ bị từ chối', async () => {
    const id = await createUser(admin, { name: 'Lan', email: 'lan@ngocan.vn', role: 'staff', password: PW })
    const { users } = await collections()
    await users.updateOne({ email: 'lan@ngocan.vn' }, { $unset: { access: '' } })
    expect((await listUsers(admin)).find((u) => u.id === id)!.access).toEqual(DEFAULT_STAFF_AREAS)
    await expect(updateUser(admin, id, { name: 'Lan', email: 'lan@ngocan.vn', role: 'staff', access: ['khong-co'], disabled: false })).rejects.toMatchObject({ status: 400 })
  })

  it('sửa tài khoản: mật khẩu trống giữ nguyên, nhập mới thì đổi và đăng xuất', async () => {
    const id = await createUser(admin, { name: 'Lan', email: 'lan@ngocan.vn', role: 'staff', password: PW })
    const base = { name: 'Lan', email: 'lan@ngocan.vn', role: 'staff', access: ['orders'], disabled: false }
    const { token } = await login({ email: 'lan@ngocan.vn', password: PW })
    await updateUser(admin, id, { ...base, password: '' })
    expect(await userFromSession(token)).not.toBeNull()
    await expect(updateUser(admin, id, { ...base, password: 'ngan' })).rejects.toMatchObject({ status: 400 })
    await updateUser(admin, id, { ...base, password: 'mat-khau-moi-456' })
    expect(await userFromSession(token)).toBeNull()
    await expect(login({ email: 'lan@ngocan.vn', password: 'mat-khau-moi-456' })).resolves.toMatchObject({ user: { id } })
  })
})
