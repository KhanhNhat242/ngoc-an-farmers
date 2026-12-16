import fs from 'fs'
import path from 'path'
import { afterAll, describe, expect, it } from 'vitest'
import { collections } from '@/lib/db'
import { runSeed } from '@/seed/seed'
import { publicCatalog, publicContent } from '@/services/public'

const root = path.resolve(__dirname, '..')

describe('Seed dữ liệu ban đầu', () => {
  it('nhập đủ 81 sản phẩm, 6 nhóm, nội dung trang; chạy lại không trùng', async () => {
    const opts = { dataFile: path.join(root, 'seed/data.json'), publicDir: path.resolve(root, '../fe/public') }
    const first = await runSeed(opts)
    expect(first.products).toBe(81)
    await runSeed(opts)
    const c = await collections()
    expect(await c.products.countDocuments()).toBe(81)
    expect(await c.categories.countDocuments()).toBe(6)
    expect(await c.media.countDocuments()).toBe(first.media)

    const catalog = await publicCatalog()
    expect(catalog.products).toHaveLength(81)
    // Quà tặng: 4 loại quà (Mâm dâng lễ nằm dưới Hoa & trái cây), không còn nhóm con gói
    expect(catalog.categories.find((x) => x.id === 'qua-tang')?.subs).toEqual([
      { id: 'qua-hoa-trai-cay', name: 'Hoa & trái cây' },
      { id: 'qua-mam-dang-le', name: 'Mâm dâng lễ', parent: 'qua-hoa-trai-cay' },
      { id: 'qua-thuc-duong', name: 'Sản phẩm thực dưỡng' },
      { id: 'qua-cay-xanh', name: 'Cây xanh' },
      { id: 'qua-cay-de-ban', name: 'Cây xanh để bàn', parent: 'qua-cay-xanh' },
      { id: 'qua-cay-trong-phong', name: 'Cây xanh trong phòng', parent: 'qua-cay-xanh' },
    ])
    expect(catalog.products.filter((p) => p.category === 'qua-tang').every((p) => p.goi && p.sub?.startsWith('qua-'))).toBe(true)
    expect(catalog.products.filter((p) => p.category === 'thuc-duong').every((p) => (p.price === null || p.goi) && p.alsoIn?.some((m) => m.sub === 'qua-thuc-duong'))).toBe(true)
    const hero = (await publicContent('home-hero')) as { cat: string; image: string }[]
    expect(hero.length).toBeGreaterThan(0)
    expect(hero[0].image).toMatch(/^http:\/\/localhost:3001\/media\//)
    const policy = (await publicContent('policy-page')) as { sections: { blocks: { kind: string }[] }[] }
    expect(policy.sections.flatMap((s) => s.blocks).some((b) => b.kind === 'table')).toBe(true)
    const about = (await publicContent('about-page')) as { gallery: unknown[] }
    expect(about.gallery).toHaveLength(9)
  })
})

// Dọn ảnh test
afterAll(() => fs.rmSync(path.join(root, '.test-media'), { recursive: true, force: true }))
