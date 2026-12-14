import { MongoClient, type Db } from 'mongodb'
import type {
  CategoryDoc,
  ContentDoc,
  CounterDoc,
  MediaDoc,
  OccasionDoc,
  OrderDoc,
  PasswordResetDoc,
  ProductDoc,
  SessionDoc,
  SubcategoryDoc,
  UserDoc,
} from './types'

/**
 * Kết nối MongoDB (Atlas khi chạy thật, bộ nhớ khi test). Một MongoClient cho cả tiến trình
 * (giữ trên globalThis để hot reload khi dev không mở thêm kết nối).
 * Tên database: MONGODB_DB, nếu không thì lấy từ chuỗi kết nối (…mongodb.net/ngoc-an?…), mặc định "ngoc-an".
 */
type Cache = { client?: Promise<MongoClient>; indexes?: Promise<unknown>; dbName?: string }
const g = globalThis as typeof globalThis & { __ngocAnMongo?: Cache }
const cache: Cache = (g.__ngocAnMongo ??= {})

const dbNameFrom = (uri: string) => {
  const m = uri.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/)
  return process.env.MONGODB_DB || (m?.[1] ? decodeURIComponent(m[1]) : 'ngoc-an')
}

export async function getDb(): Promise<Db> {
  const uri = process.env.DATABASE_URL
  if (!uri) throw new Error('Thiếu DATABASE_URL trong be/.env')
  cache.client ??= MongoClient.connect(uri, { serverSelectionTimeoutMS: 10_000 })
  const client = await cache.client
  const db = client.db(dbNameFrom(uri))
  cache.indexes ??= ensureIndexes(db).catch((err) => {
    cache.indexes = undefined
    throw err
  })
  // Bản chạy thật (Vercel): index đã có sẵn từ lần chạy đầu / npm run seed → không bắt request đầu tiên của mỗi lần
  // khởi động lạnh chờ ~17 lệnh createIndex (mở thêm nhiều kết nối tới Atlas). Dev/test vẫn chờ để chắc có index.
  if (process.env.NODE_ENV === 'production') cache.indexes.catch((err) => console.error(`[db] tạo index lỗi: ${(err as Error).message}`))
  else await cache.indexes
  return db
}

/** Đóng kết nối (test, script seed) */
export async function closeDb() {
  const client = await cache.client
  cache.client = undefined
  cache.indexes = undefined
  await client?.close()
}

export async function collections() {
  const db = await getDb()
  return {
    users: db.collection<UserDoc>('users'),
    sessions: db.collection<SessionDoc>('sessions'),
    passwordResets: db.collection<PasswordResetDoc>('passwordResets'),
    media: db.collection<MediaDoc>('media'),
    categories: db.collection<CategoryDoc>('categories'),
    subcategories: db.collection<SubcategoryDoc>('subcategories'),
    occasions: db.collection<OccasionDoc>('occasions'),
    products: db.collection<ProductDoc>('products'),
    orders: db.collection<OrderDoc>('orders'),
    content: db.collection<ContentDoc>('content'),
    counters: db.collection<CounterDoc>('counters'),
  }
}

async function ensureIndexes(db: Db) {
  await Promise.all([
    db.collection('users').createIndex({ email: 1 }, { unique: true }),
    db.collection('sessions').createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection('sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection('sessions').createIndex({ userId: 1 }),
    db.collection('passwordResets').createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection('passwordResets').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection('media').createIndex({ createdAt: -1 }),
    db.collection('media').createIndex({ sourceKey: 1 }, { unique: true, sparse: true }),
    db.collection('categories').createIndex({ slug: 1 }, { unique: true }),
    db.collection('subcategories').createIndex({ slug: 1 }, { unique: true }),
    db.collection('occasions').createIndex({ slug: 1 }, { unique: true }),
    db.collection('products').createIndex({ slug: 1 }, { unique: true }),
    db.collection('products').createIndex({ active: 1, sortOrder: 1 }),
    db.collection('products').createIndex({ category: 1 }),
    db.collection('orders').createIndex({ code: 1 }, { unique: true }),
    db.collection('orders').createIndex({ idempotencyKey: 1 }, { unique: true, sparse: true }),
    db.collection('orders').createIndex({ status: 1, deliveryDate: 1 }),
    db.collection('orders').createIndex({ createdAt: -1 }),
  ])
}
