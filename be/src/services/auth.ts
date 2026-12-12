import { ObjectId } from 'mongodb'
import { z } from 'zod'
import { collections } from '@/lib/db'
import { AppError } from '@/lib/errors'
import { hashPassword, randomToken, verifyPassword } from '@/lib/auth/password'
import { sha256 } from '@/lib/auth/tokens'
import { normalizeAccess, type Actor } from '@/lib/auth/permissions'
import type { UserDoc } from '@/lib/types'
import { email, password, requiredText } from '@/schemas/common'
import { parse } from '@/schemas/parse'
import { sendMail } from '@/lib/email'
import { escapeHtml } from '@/lib/email/html'

export const SESSION_COOKIE = 'na_session'
/** Tích "Ghi nhớ đăng nhập": phiên 30 ngày, cookie giữ qua khi đóng trình duyệt */
export const REMEMBER_DAYS = 30
/** Không tích: cookie hết khi đóng trình duyệt, phiên trong DB tối đa 1 ngày */
export const SESSION_HOURS = 24
export const MAX_LOGIN_ATTEMPTS = 5
export const LOCK_MINUTES = 10
const RESET_MINUTES = 60

export const toActor = (u: UserDoc): Actor => ({ id: u._id.toHexString(), name: u.name, email: u.email, role: u.role, access: normalizeAccess(u.role, u.access) })

const LOGIN_FAILED = 'Email hoặc mật khẩu không đúng.'

/** Đăng nhập: sai 5 lần liên tiếp → khóa 10 phút. Trả token phiên (đặt vào cookie) và hạn phiên. */
export async function login(input: unknown, now = new Date()) {
  const { email: mail, password: pw, remember } = parse(
    z.object({ email, password: z.string().min(1, 'Vui lòng nhập mật khẩu').max(128), remember: z.boolean().optional() }),
    input,
  )
  const { users, sessions } = await collections()
  const user = await users.findOne({ email: mail })
  if (!user) {
    // Vẫn băm để thời gian phản hồi không lộ email có tồn tại hay không
    await hashPassword(pw)
    throw new AppError(LOGIN_FAILED, 401)
  }
  if (user.lockUntil && user.lockUntil > now) {
    const minutes = Math.ceil((user.lockUntil.getTime() - now.getTime()) / 60_000)
    throw new AppError(`Tài khoản tạm khóa do đăng nhập sai nhiều lần. Thử lại sau ${minutes} phút.`, 423)
  }
  if (!(await verifyPassword(pw, user.passwordHash))) {
    const attempts = (user.lockUntil && user.lockUntil <= now ? 0 : user.loginAttempts) + 1
    const lock = attempts >= MAX_LOGIN_ATTEMPTS
    await users.updateOne(
      { _id: user._id },
      { $set: { loginAttempts: lock ? 0 : attempts, lockUntil: lock ? new Date(now.getTime() + LOCK_MINUTES * 60_000) : null } },
    )
    throw new AppError(
      lock ? `Sai mật khẩu ${MAX_LOGIN_ATTEMPTS} lần. Tài khoản tạm khóa ${LOCK_MINUTES} phút.` : LOGIN_FAILED,
      401,
    )
  }
  if (user.disabled) throw new AppError('Tài khoản đã bị khóa. Liên hệ quản trị viên.', 403)
  await users.updateOne({ _id: user._id }, { $set: { loginAttempts: 0, lockUntil: null, lastLoginAt: now } })
  const token = randomToken()
  const expiresAt = new Date(now.getTime() + (remember ? REMEMBER_DAYS * 86_400_000 : SESSION_HOURS * 3_600_000))
  await sessions.insertOne({
    _id: new ObjectId(),
    tokenHash: sha256(token),
    userId: user._id,
    createdAt: now,
    expiresAt,
  })
  return { token, user: toActor(user), remember: !!remember, expiresAt }
}

export async function logout(token: string) {
  const { sessions } = await collections()
  await sessions.deleteOne({ tokenHash: sha256(token) })
}

/** Người dùng của phiên; phiên hết hạn hoặc tài khoản bị khóa → null */
export async function userFromSession(token: string, now = new Date()): Promise<Actor | null> {
  const { sessions } = await collections()
  // 1 lượt gọi DB thay vì 2 (phiên rồi người dùng): mỗi trang quản trị đều chạy hàm này
  const [row] = await sessions
    .aggregate<{ expiresAt: Date; user: UserDoc[] }>([
      { $match: { tokenHash: sha256(token) } },
      { $limit: 1 },
      { $lookup: { from: 'users', localField: 'userId', foreignField: '_id', as: 'user' } },
      { $project: { expiresAt: 1, user: 1 } },
    ])
    .toArray()
  if (!row || row.expiresAt <= now) return null
  const user = row.user[0]
  if (!user || user.disabled) return null
  return toActor(user)
}

export async function revokeUserSessions(userId: ObjectId, exceptTokenHash?: string) {
  const { sessions } = await collections()
  await sessions.deleteMany({ userId, ...(exceptTokenHash ? { tokenHash: { $ne: exceptTokenHash } } : {}) })
}

/* ───────── Khởi tạo: tài khoản quản trị đầu tiên (chỉ khi chưa có tài khoản nào) ───────── */

export async function needsSetup() {
  const { users } = await collections()
  return (await users.countDocuments({}, { limit: 1 })) === 0
}

export async function setupFirstAdmin(input: unknown) {
  const data = parse(z.object({ name: requiredText(80, 'Vui lòng nhập họ tên'), email, password }), input)
  if (!(await needsSetup())) throw new AppError('Hệ thống đã có tài khoản quản trị.', 409)
  const { users } = await collections()
  const now = new Date()
  await users.insertOne({
    _id: new ObjectId(),
    name: data.name,
    email: data.email,
    role: 'admin',
    passwordHash: await hashPassword(data.password),
    loginAttempts: 0,
    createdAt: now,
    updatedAt: now,
  })
  return login({ email: data.email, password: data.password }, now)
}

/* ───────── Quên mật khẩu ───────── */

/** Luôn trả như nhau dù email có tồn tại hay không (không lộ danh sách tài khoản) */
export async function requestPasswordReset(input: unknown, baseUrl: string) {
  const { email: mail } = parse(z.object({ email }), input)
  const { users, passwordResets } = await collections()
  const user = await users.findOne({ email: mail, disabled: { $ne: true } })
  if (!user) return
  const token = randomToken()
  await passwordResets.deleteMany({ userId: user._id })
  await passwordResets.insertOne({
    _id: new ObjectId(),
    tokenHash: sha256(token),
    userId: user._id,
    expiresAt: new Date(Date.now() + RESET_MINUTES * 60_000),
  })
  const link = `${baseUrl}/admin/dat-lai-mat-khau?token=${token}`
  await sendMail({
    to: [user.email],
    subject: 'Đặt lại mật khẩu – Ngọc An Quản trị',
    text: `Chào ${user.name},\n\nBấm link sau để đặt mật khẩu mới (hết hạn sau ${RESET_MINUTES} phút):\n${link}\n\nNếu bạn không yêu cầu, hãy bỏ qua email này.`,
    html: `<p>Chào ${escapeHtml(user.name)},</p><p>Bấm nút dưới đây để đặt mật khẩu mới (hết hạn sau ${RESET_MINUTES} phút):</p><p><a href="${escapeHtml(link)}" style="display:inline-block;padding:10px 18px;background:#B8462A;color:#fff;border-radius:8px;text-decoration:none">Đặt lại mật khẩu</a></p><p style="color:#75604E">Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>`,
  })
}

export async function resetPassword(input: unknown) {
  const data = parse(z.object({ token: z.string().min(10), password }), input)
  const { passwordResets, users } = await collections()
  const reset = await passwordResets.findOneAndDelete({ tokenHash: sha256(data.token) })
  if (!reset || reset.expiresAt <= new Date())
    throw new AppError('Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn. Vui lòng yêu cầu link mới.', 400)
  await users.updateOne(
    { _id: reset.userId },
    { $set: { passwordHash: await hashPassword(data.password), loginAttempts: 0, lockUntil: null, updatedAt: new Date() } },
  )
  await revokeUserSessions(reset.userId)
}
