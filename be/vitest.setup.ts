import { randomUUID } from 'crypto'
import { afterAll } from 'vitest'
import { inject } from 'vitest'

// Test không đụng Atlas, Cloudinary, email, fe thật. Mỗi file test một database riêng.
process.env.DATABASE_URL = inject('mongoUri')
process.env.MONGODB_DB = `ngoc-an-test-${randomUUID()}`
process.env.CLOUDINARY_CLOUD_NAME = ''
process.env.EMAIL_PROVIDER = ''
process.env.ORDER_NOTIFY_EMAIL = ''
process.env.FE_URL = ''
process.env.MEDIA_DIR = `.test-media/${process.env.MONGODB_DB}`

afterAll(async () => {
  const { closeDb } = await import('@/lib/db')
  await closeDb()
})
