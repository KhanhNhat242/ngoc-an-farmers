import { ObjectId } from 'mongodb'
import { z } from 'zod'
import { collections } from '@/lib/db'
import { AppError, isDuplicateKey, notFound } from '@/lib/errors'
import { AREA_IDS, assertCan, normalizeAccess, type Actor, type AreaId } from '@/lib/auth/permissions'
import { hashPassword, verifyPassword } from '@/lib/auth/password'
import { sha256 } from '@/lib/auth/tokens'
import type { Role, UserDoc } from '@/lib/types'
import { email, password, requiredText } from '@/schemas/common'
import { parse } from '@/schemas/parse'
import { revokeUserSessions } from './auth'
import { toObjectId } from './media'

/** Tài khoản quản trị (REQUIREMENTS F14a). Chỉ lưu tên + email đăng nhập, không lưu thông tin cá nhân khác. */

const role = z.enum(['admin', 'staff'], { error: 'Chọn vai trò' })
/** Khu vực nhân viên được dùng; Quản trị viên luôn toàn quyền nên lưu rỗng */
const access = z.array(z.enum(AREA_IDS as [AreaId, ...AreaId[]])).default([])

export type UserView = { id: string; name: string; email: string; role: Role; access: AreaId[]; disabled: boolean; lastLoginAt?: Date | null; createdAt: Date }
const view = (u: UserDoc): UserView => ({
  id: u._id.toHexString(),
  name: u.name,
  email: u.email,
  role: u.role,
  access: normalizeAccess(u.role, u.access),
  disabled: !!u.disabled,
  lastLoginAt: u.lastLoginAt,
  createdAt: u.createdAt,
})

export async function listUsers(actor: Actor) {
  assertCan(actor, 'user.manage')
  const { users } = await collections()
  return (await users.find().sort({ role: 1, name: 1 }).toArray()).map(view)
}

export async function getUser(actor: Actor, id: string) {
  assertCan(actor, 'user.manage')
  const { users } = await collections()
  const u = await users.findOne({ _id: toObjectId(id) })
  if (!u) throw notFound('Tài khoản')
  return view(u)
}

export async function createUser(actor: Actor, input: unknown) {
  assertCan(actor, 'user.manage')
  const data = parse(z.object({ name: requiredText(80, 'Vui lòng nhập họ tên'), email, role, access, password }), input)
  const { users } = await collections()
  const now = new Date()
  try {
    const r = await users.insertOne({
      _id: new ObjectId(),
      name: data.name,
      email: data.email,
      role: data.role,
      access: data.role === 'admin' ? [] : data.access,
      passwordHash: await hashPassword(data.password),
      loginAttempts: 0,
      createdAt: now,
      updatedAt: now,
    })
    return r.insertedId.toHexString()
  } catch (err) {
    if (isDuplicateKey(err)) throw new AppError('Email đã có tài khoản.', 409, { email: 'Email đã có tài khoản' })
    throw err
  }
}

/** Phải còn ít nhất 1 quản trị viên đang hoạt động */
async function assertKeepsAnAdmin(target: UserDoc, next: { role: Role; disabled: boolean }) {
  if (target.role !== 'admin' || target.disabled) return
  if (next.role === 'admin' && !next.disabled) return
  const { users } = await collections()
  const others = await users.countDocuments({ role: 'admin', disabled: { $ne: true }, _id: { $ne: target._id } })
  if (others === 0) throw new AppError('Phải còn ít nhất một quản trị viên đang hoạt động.', 409)
}

export async function updateUser(actor: Actor, id: string, input: unknown) {
  assertCan(actor, 'user.manage')
  // password: để trống = giữ mật khẩu cũ; có nhập thì đặt mới và đăng xuất người đó
  const { password: newPassword, ...data } = parse(
    z.object({ name: requiredText(80, 'Vui lòng nhập họ tên'), email, role, access, disabled: z.boolean(), password: z.preprocess((v) => (v === '' ? undefined : v), password.optional()) }),
    input,
  )
  const { users } = await collections()
  const target = await users.findOne({ _id: toObjectId(id) })
  if (!target) throw notFound('Tài khoản')
  await assertKeepsAnAdmin(target, data)
  try {
    await users.updateOne({ _id: target._id }, {
      $set: {
        ...data,
        access: data.role === 'admin' ? [] : data.access,
        ...(newPassword ? { passwordHash: await hashPassword(newPassword), loginAttempts: 0, lockUntil: null } : {}),
        updatedAt: new Date(),
      },
    })
  } catch (err) {
    if (isDuplicateKey(err)) throw new AppError('Email đã có tài khoản.', 409, { email: 'Email đã có tài khoản' })
    throw err
  }
  if (newPassword || data.disabled || data.role !== target.role) await revokeUserSessions(target._id)
}

/** Quản trị viên đặt mật khẩu mới cho tài khoản khác (nhân viên quên mật khẩu, không có email) */
export async function setUserPassword(actor: Actor, id: string, input: unknown) {
  assertCan(actor, 'user.manage')
  const data = parse(z.object({ password }), input)
  const { users } = await collections()
  const r = await users.updateOne(
    { _id: toObjectId(id) },
    { $set: { passwordHash: await hashPassword(data.password), loginAttempts: 0, lockUntil: null, updatedAt: new Date() } },
  )
  if (!r.matchedCount) throw notFound('Tài khoản')
  await revokeUserSessions(toObjectId(id))
}

export async function deleteUser(actor: Actor, id: string) {
  assertCan(actor, 'user.manage')
  if (id === actor.id) throw new AppError('Không thể tự xóa tài khoản đang đăng nhập.', 409)
  const { users } = await collections()
  const target = await users.findOne({ _id: toObjectId(id) })
  if (!target) throw notFound('Tài khoản')
  await assertKeepsAnAdmin(target, { role: 'staff', disabled: true })
  await users.deleteOne({ _id: target._id })
  await revokeUserSessions(target._id)
}

/* ───────── Hồ sơ của chính mình ───────── */

export async function updateOwnProfile(actor: Actor, input: unknown) {
  const data = parse(z.object({ name: requiredText(80, 'Vui lòng nhập họ tên') }), input)
  const { users } = await collections()
  await users.updateOne({ _id: toObjectId(actor.id) }, { $set: { name: data.name, updatedAt: new Date() } })
}

/** Đổi mật khẩu: cần mật khẩu hiện tại; đăng xuất các phiên khác */
export async function changeOwnPassword(actor: Actor, input: unknown, currentToken?: string) {
  const data = parse(
    z
      .object({ current: z.string().min(1, 'Nhập mật khẩu hiện tại'), password, confirm: z.string() })
      .refine((d) => d.password === d.confirm, { path: ['confirm'], message: 'Mật khẩu nhập lại không khớp' }),
    input,
  )
  const { users } = await collections()
  const u = await users.findOne({ _id: toObjectId(actor.id) })
  if (!u) throw notFound('Tài khoản')
  if (!(await verifyPassword(data.current, u.passwordHash)))
    throw new AppError('Mật khẩu hiện tại không đúng.', 400, { current: 'Mật khẩu hiện tại không đúng' })
  await users.updateOne({ _id: u._id }, { $set: { passwordHash: await hashPassword(data.password), updatedAt: new Date() } })
  await revokeUserSessions(u._id, currentToken ? sha256(currentToken) : undefined)
}
