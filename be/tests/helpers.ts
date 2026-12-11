import { ObjectId } from 'mongodb'
import { collections } from '@/lib/db'
import type { Actor } from '@/lib/auth/permissions'

export const ADMIN: Actor = { id: new ObjectId().toHexString(), name: 'Quản trị', email: 'admin@test.vn', role: 'admin', access: [] }
export const STAFF: Actor = { id: new ObjectId().toHexString(), name: 'Nhân viên', email: 'staff@test.vn', role: 'staff', access: ['orders', 'products', 'categories', 'media'] }

/** Dữ liệu tối thiểu: 6 nhóm, 1 nhóm con, 2 dịp, 1 ảnh (ghi thẳng DB, không qua service) */
export async function seedBasics() {
  const c = await collections()
  await Promise.all(Object.values(c).map((coll) => coll.deleteMany({})))
  const imageId = new ObjectId()
  await c.media.insertOne({ _id: imageId, url: '/media/test.webp', storage: 'local', key: 'test.webp', alt: 'Ảnh thử', width: 800, height: 600, size: 1000, createdAt: new Date() })
  const cats = ['hoa-tuoi', 'trai-cay-tuoi', 'thuc-duong', 'qua-tang', 'nha-ngoc-an', 'dung-cu-trong-cay']
  await c.categories.insertMany(
    cats.map((slug, i) => ({
      _id: new ObjectId(),
      slug,
      name: slug,
      hint: 'gợi ý',
      slogan: 'binhAn' as const,
      icon: 'flowers' as const,
      image: imageId.toHexString(),
      order: i + 1,
      updatedAt: new Date(),
    })),
  )
  await c.subcategories.insertOne({ _id: new ObjectId(), slug: 'hong-mot-bong', name: 'Hồng một bông', category: 'hoa-tuoi', order: 1, updatedAt: new Date() })
  await c.occasions.insertMany([
    { _id: new ObjectId(), slug: 'sinh-nhat', label: 'Sinh nhật', note: 'Hoa, bánh', solemn: false, order: 1, updatedAt: new Date() },
    { _id: new ObjectId(), slug: 'cung-le', label: 'Cúng lễ', note: 'Mâm lễ', solemn: true, order: 2, updatedAt: new Date() },
  ])
  return { imageId: imageId.toHexString() }
}

export const productInput = (imageId: string, over: Record<string, unknown> = {}) => ({
  name: 'Bó hồng đỏ',
  category: 'hoa-tuoi',
  occasions: ['sinh-nhat'],
  price: 350000,
  unit: 'bó',
  images: [imageId],
  short: 'Mười hồng đỏ gói giấy kraft',
  description: 'Bó hoa hồng đỏ tươi.',
  ...over,
})
