import { randomBytes, scrypt as scryptCb, timingSafeEqual, type ScryptOptions } from 'crypto'

/** Băm mật khẩu bằng scrypt (có sẵn trong Node, không cần thư viện). Định dạng: scrypt$N$r$p$salt$hash (base64url). */
const N = 16384
const R = 8
const P = 1
const KEYLEN = 64

const scrypt = (pw: string, salt: Buffer, keylen: number, opts: ScryptOptions) =>
  new Promise<Buffer>((resolve, reject) =>
    scryptCb(pw, salt, keylen, opts, (err, key) => (err ? reject(err) : resolve(key))),
  )

export async function hashPassword(password: string) {
  const salt = randomBytes(16)
  const key = await scrypt(password.normalize('NFKC'), salt, KEYLEN, { N, r: R, p: P })
  return ['scrypt', N, R, P, salt.toString('base64url'), key.toString('base64url')].join('$')
}

export async function verifyPassword(password: string, stored: string) {
  const [alg, n, r, p, saltB64, keyB64] = stored.split('$')
  if (alg !== 'scrypt' || !saltB64 || !keyB64) return false
  const expected = Buffer.from(keyB64, 'base64url')
  const key = await scrypt(password.normalize('NFKC'), Buffer.from(saltB64, 'base64url'), expected.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
  })
  return timingSafeEqual(key, expected)
}

/** Token ngẫu nhiên (phiên đăng nhập, link đặt lại mật khẩu, API key) */
export const randomToken = (bytes = 32) => randomBytes(bytes).toString('base64url')
