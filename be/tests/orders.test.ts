import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createProduct, listProducts, productStats, setProductActive } from '@/services/products'
import { createManualOrder, createWebOrder, deleteOrder, getOrder, listOrders, orderStats, revenueStats, setOrderStatus } from '@/services/orders'
import { ObjectId } from 'mongodb'
import { collections } from '@/lib/db'
import type { OrderDoc } from '@/lib/types'
import { verifyApiKey } from '@/services/apiKeys'
import { POST } from '@/app/api/public/orders/route'
import { vnDateKey } from '@/lib/shared'
import { ADMIN, STAFF, productInput, seedBasics } from './helpers'

let imageId: string
// 09:00 giờ Việt Nam ngày 11/12/2026
const NOW = new Date('2026-12-11T02:00:00Z')
const order = (over: Record<string, unknown> = {}) => ({
  name: 'Nguyễn Thị Lan',
  phone: '0912 345 678',
  address: '70 Đường Số 1, TP.HCM',
  date: '2026-12-11',
  slot: 12,
  items: [{ slug: 'bo-hong-do', qty: 2 }],
  ...over,
})

beforeEach(async () => {
  ;({ imageId } = await seedBasics())
  await createProduct(ADMIN, productInput(imageId))
})

describe('Đơn hàng từ website', () => {
  it('cùng idempotencyKey (bấm Đặt hàng nhiều lần) chỉ tạo 1 đơn, kể cả gửi cùng lúc', async () => {
    const input = order({ idempotencyKey: 'ck-test-abc12345' })
    const first = await createWebOrder(input, NOW)
    const again = await createWebOrder(input, NOW)
    expect(again.code).toBe(first.code)
    const burst = await Promise.all([1, 2, 3].map(() => createWebOrder(order({ idempotencyKey: 'ck-test-burst9999' }), NOW)))
    expect(new Set(burst.map((o) => o.code)).size).toBe(1)
    const { orders } = await collections()
    expect(await orders.countDocuments()).toBe(2)
    // Không gửi mã → mỗi lần là 1 đơn (đơn nhập tay, fe cũ)
    await createWebOrder(order(), NOW)
    expect(await orders.countDocuments()).toBe(3)
  })

  it('địa chỉ giao quá ngắn (< 10 ký tự) bị từ chối', async () => {
    await expect(createWebOrder(order({ address: 'a' }), NOW)).rejects.toMatchObject({ status: 400 })
    await expect(createWebOrder(order({ address: '  abc     ' }), NOW)).rejects.toMatchObject({ status: 400 })
    await expect(createWebOrder(order({ address: '12 Lê Lợi' }), NOW)).rejects.toMatchObject({ status: 400 })
    await expect(createWebOrder(order({ address: '12 Lê Lợi, Q1' }), NOW)).resolves.toMatchObject({ status: 'moi' })
  })

  it('từ chối idempotencyKey sai định dạng', async () => {
    await expect(createWebOrder(order({ idempotencyKey: 'x y' }), NOW)).rejects.toThrow()
  })

  it('tính lại giá từ DB (bỏ qua giá client gửi), mã đơn tăng theo ngày', async () => {
    const a = await createWebOrder(order({ items: [{ slug: 'bo-hong-do', qty: 2, price: 1 }] }), NOW)
    const b = await createWebOrder(order(), NOW)
    expect(a).toMatchObject({ code: 'NA-20261211-001', status: 'moi', channel: 'web', subtotal: 700000 })
    expect(a.items[0]).toMatchObject({ name: 'Bó hồng đỏ', unitPrice: 350000, quantity: 2, lineTotal: 700000 })
    expect(a.customer.phone).toBe('0912345678')
    expect(b.code).toBe('NA-20261211-002')
  })

  it('khung giờ phải bắt đầu sau lúc đặt ≥ 120 phút; không nhận ngày quá khứ', async () => {
    await expect(createWebOrder(order({ slot: 10 }), NOW)).rejects.toMatchObject({ message: expect.stringContaining('120 phút') })
    await expect(createWebOrder(order({ date: '2026-12-10' }), NOW)).rejects.toMatchObject({ status: 400 })
    await expect(createWebOrder(order({ slot: 11 }), NOW)).rejects.toMatchObject({ status: 400 })
  })

  it('SĐT sai, giỏ trống, sản phẩm ẩn hoặc "liên hệ báo giá" bị từ chối', async () => {
    await expect(createWebOrder(order({ phone: '12345' }), NOW)).rejects.toMatchObject({ fieldErrors: { phone: expect.any(String) } })
    await expect(createWebOrder(order({ items: [] }), NOW)).rejects.toMatchObject({ status: 400 })
    const id = await createProduct(ADMIN, productInput(imageId, { name: 'Giỏ quà lớn', price: '' }))
    await expect(createWebOrder(order({ items: [{ slug: 'gio-qua-lon', qty: 1 }] }), NOW)).rejects.toMatchObject({
      message: expect.stringContaining('liên hệ báo giá'),
    })
    await setProductActive(ADMIN, id, false)
    await expect(createWebOrder(order({ items: [{ slug: 'gio-qua-lon', qty: 1 }] }), NOW)).rejects.toMatchObject({
      message: expect.stringContaining('không còn bán'),
    })
  })
})

describe('Nâng cấp quà tặng (14.14)', () => {
  it('phụ thu tính lại ở server theo 1 sản phẩm × số lượng; giỏ mây tăng giá khi chọn size lớn; "theo thời giá" không cộng', async () => {
    const c = await collections()
    await c.subcategories.insertOne({ _id: new ObjectId(), slug: 'goi-pho-thong', name: 'Gói phổ thông', category: 'qua-tang', order: 2, updatedAt: new Date() })
    await createProduct(ADMIN, productInput(imageId, { name: 'Giỏ trái cây Sum Vầy', category: 'qua-tang', price: 800000 }))
    const addons = [
      { id: 'gio-lon', qty: 1 },
      { id: 'gio-may', qty: 1 },
      { id: 'thu-tot-nghiep', qty: 2 },
      { id: 'phu-kien-khac', qty: 1 },
    ]
    const o = await createWebOrder(order({ items: [{ slug: 'gio-trai-cay-sum-vay', qty: 2, addons }, { slug: 'bo-hong-do', qty: 1 }] }), NOW)
    // 1 giỏ: 800.000 + 35.000 + 60.000 + 2 × 120.000 = 1.135.000
    expect(o.items[0]).toMatchObject({ unitPrice: 800000, quantity: 2, lineTotal: 2270000 })
    expect(o.items[0].addons?.map((a) => [a.id, a.total])).toEqual([
      ['gio-lon', 35000],
      ['gio-may', 60000],
      ['thu-tot-nghiep', 240000],
      ['phu-kien-khac', 0],
    ])
    expect(o.items[1].addons).toBeUndefined()
    expect(o.subtotal).toBe(2270000 + 350000)
  })

  it('sản phẩm không thuộc Quà tặng hoặc hạng mục lạ → từ chối', async () => {
    await expect(createWebOrder(order({ items: [{ slug: 'bo-hong-do', qty: 1, addons: [{ id: 'den-led', qty: 1 }] }] }), NOW)).rejects.toMatchObject({
      message: expect.stringContaining('không có tùy chọn nâng cấp'),
    })
    await expect(createWebOrder(order({ items: [{ slug: 'bo-hong-do', qty: 1, addons: [{ id: 'kim-cuong', qty: 1 }] }] }), NOW)).rejects.toMatchObject({ status: 400 })
  })
})

describe('Xử lý đơn trong trang quản trị', () => {
  it('đổi trạng thái ghi lịch sử kèm người đổi; nhân viên không xóa được đơn', async () => {
    const o = await createWebOrder(order(), NOW)
    const id = o._id.toHexString()
    await setOrderStatus(STAFF, id, 'da-xac-nhan')
    await setOrderStatus(STAFF, id, 'da-xac-nhan')
    const saved = await getOrder(STAFF, id)
    expect(saved.status).toBe('da-xac-nhan')
    expect(saved.statusHistory.map((h) => h.status)).toEqual(['moi', 'da-xac-nhan'])
    expect(saved.statusHistory[1].by?.name).toBe('Nhân viên')
    await expect(setOrderStatus(STAFF, id, 'khong-co')).rejects.toMatchObject({ status: 400 })
    await expect(deleteOrder(STAFF, id)).rejects.toMatchObject({ status: 403 })
    await deleteOrder(ADMIN, id)
  })

  it('sắp xếp tên khách A→Z theo chữ cái tiếng Việt (Đ sau D, không phân biệt dấu/hoa thường)', async () => {
    const { orders } = await collections()
    await orders.deleteMany({})
    for (const name of ['Đức Anh', 'bình', 'Ánh Dương', 'Dũng', 'Yến']) await createWebOrder(order({ name }), NOW)
    const names = async (sort: 'ten-a-z' | 'ten-z-a') => (await listOrders(STAFF, { sort })).items.map((o) => o.customer.name)
    expect(await names('ten-a-z')).toEqual(['Ánh Dương', 'bình', 'Dũng', 'Đức Anh', 'Yến'])
    expect(await names('ten-z-a')).toEqual(['Yến', 'Đức Anh', 'Dũng', 'bình', 'Ánh Dương'])
  })

  it('nhân viên chỉ chuyển từng bước hoặc hủy; Quản trị viên bỏ qua bước, đổi ngược được', async () => {
    const id = (await createWebOrder(order(), NOW))._id.toHexString()
    await expect(setOrderStatus(STAFF, id, 'hoan-tat')).rejects.toMatchObject({ status: 403 })
    await expect(setOrderStatus(STAFF, id, 'dang-giao')).rejects.toMatchObject({ status: 403 })
    await setOrderStatus(STAFF, id, 'da-xac-nhan')
    await setOrderStatus(STAFF, id, 'dang-giao')
    await expect(setOrderStatus(STAFF, id, 'moi')).rejects.toMatchObject({ status: 403 })
    await setOrderStatus(STAFF, id, 'huy')
    await expect(setOrderStatus(STAFF, id, 'moi')).rejects.toMatchObject({ status: 403 })
    await setOrderStatus(ADMIN, id, 'moi')
    await setOrderStatus(ADMIN, id, 'hoan-tat')
    expect((await getOrder(ADMIN, id)).status).toBe('hoan-tat')
    await expect(setOrderStatus(STAFF, id, 'huy')).rejects.toMatchObject({ status: 403 })
  })

  it('đơn nhập tay (điện thoại) không áp quy tắc 120 phút', async () => {
    const id = await createManualOrder(STAFF, { ...order({ slot: 8, date: vnDateKey(NOW) }), channel: 'phone' }, NOW)
    expect(await getOrder(ADMIN, id)).toMatchObject({ channel: 'phone', subtotal: 700000 })
  })
})

describe('API tạo đơn cho fe', () => {
  const call = (key: string | null, body: unknown) =>
    POST(
      new Request('http://localhost/api/public/orders', {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...(key ? { 'x-api-key': key } : {}) },
        body: JSON.stringify(body),
      }),
    )

  const KEY = 'na_test_key_trong_env_1234567890'
  beforeEach(() => {
    process.env.CMS_API_KEY = KEY
  })
  afterEach(() => {
    delete process.env.CMS_API_KEY
  })

  it('sai hoặc thiếu API key → 401; be/.env chưa đặt CMS_API_KEY (hoặc quá ngắn) → luôn 401', async () => {
    expect((await call(null, order())).status).toBe(401)
    expect((await call('na_sai_key_khong_ton_tai_123456', order())).status).toBe(401)
    expect(verifyApiKey(KEY)).toBe(true)
    expect(verifyApiKey(KEY, '')).toBe(false)
    expect(verifyApiKey('ngan', 'ngan')).toBe(false)
    delete process.env.CMS_API_KEY
    expect((await call(KEY, order())).status).toBe(401)
  })

  it('key đúng → 201 kèm mã đơn; lỗi nghiệp vụ → 400 câu tiếng Việt', async () => {
    const key = KEY
    const far = vnDateKey(new Date(Date.now() + 3 * 86_400_000))
    const ok = await call(key, order({ date: far }))
    expect(ok.status).toBe(201)
    expect((await ok.json()).code).toMatch(/^NA-\d{8}-\d{3}$/)
    const bad = await call(key, order({ date: far, phone: '123' }))
    expect(bad.status).toBe(400)
    expect((await bad.json()).error).toContain('Số điện thoại')
  })
})

describe('Doanh thu ở Tổng quan', () => {
  it('chỉ cộng đơn Hoàn tất theo ngày giao; chia đúng ngày, tuần (từ thứ Hai), tháng, quý, năm', async () => {
    const { orders } = await collections()
    await orders.deleteMany({})
    const mk = (deliveryDate: string, subtotal: number, status = 'hoan-tat') =>
      ({ _id: new ObjectId(), code: `NA-${deliveryDate}-${subtotal}`, status, deliveryDate, subtotal }) as unknown as OrderDoc
    await orders.insertMany([
      mk('2026-12-11', 500_000), // hôm nay (thứ Sáu)
      mk('2026-12-11', 100_000, 'huy'), // hủy: không tính
      mk('2026-12-11', 200_000, 'dang-giao'), // chưa hoàn tất: không tính
      mk('2026-12-10', 300_000), // hôm qua
      mk('2026-12-08', 50_000), // 3 ngày trước (thứ Ba)
      mk('2026-12-07', 70_000), // thứ Hai đầu tuần
      mk('2026-12-06', 40_000), // Chủ nhật tuần trước
      mk('2026-10-01', 1_000_000), // đầu quý 4
      mk('2026-09-30', 2_000_000), // quý 3
      mk('2025-12-31', 9_000_000), // năm trước
    ])
    const r = await revenueStats(ADMIN, NOW)
    expect(r.days.map((d) => [d.key, d.revenue, d.orders])).toEqual([
      ['2026-12-11', 500_000, 1],
      ['2026-12-10', 300_000, 1],
      ['2026-12-09', 0, 0],
      ['2026-12-08', 50_000, 1],
    ])
    const p = Object.fromEntries(r.periods.map((x) => [x.key, x.revenue]))
    expect(p).toEqual({ week: 920_000, month: 960_000, quarter: 1_960_000, year: 3_960_000 })
    await expect(revenueStats(STAFF, NOW)).rejects.toMatchObject({ status: 403 })
  })
})

describe('Số liệu ở Tổng quan', () => {
  it('đếm đơn Mới, đơn chưa xong giao hôm nay / ngày mai và số sản phẩm trong 1 lượt hỏi DB', async () => {
    const { orders } = await collections()
    await orders.deleteMany({})
    const mk = (deliveryDate: string, status: string, slot = 12) =>
      ({ _id: new ObjectId(), code: `NA-${deliveryDate}-${status}-${slot}`, status, deliveryDate, slot, subtotal: 1 }) as unknown as OrderDoc
    await orders.insertMany([
      mk('2026-12-11', 'moi', 16),
      mk('2026-12-11', 'da-xac-nhan', 10),
      mk('2026-12-11', 'hoan-tat'), // xong: không tính
      mk('2026-12-12', 'huy'), // hủy: không tính
      mk('2026-12-12', 'dang-giao'),
      mk('2026-12-20', 'moi'), // ngày khác nhưng vẫn là đơn Mới
    ])
    const o = await orderStats(ADMIN, NOW)
    expect(o).toMatchObject({ newCount: 2, todayCount: 2, tomorrowCount: 1, today: '2026-12-11', tomorrow: '2026-12-12' })
    expect(o.upcoming.map((x) => [x.deliveryDate, x.slot])).toEqual([['2026-12-11', 10], ['2026-12-11', 16], ['2026-12-12', 12]])
    await orders.deleteMany({})
    expect(await orderStats(ADMIN, NOW)).toMatchObject({ newCount: 0, todayCount: 0, tomorrowCount: 0, upcoming: [] })
    const p = await productStats()
    expect(p.total).toBeGreaterThan(0)
    expect(p.hidden + p.needsPhoto).toBeGreaterThanOrEqual(0)
  })
})

describe('Tìm không dấu chạy thật trên MongoDB', () => {
  it('regex gửi lên MongoDB hợp lệ (PCRE2) và khớp không dấu, SĐT 0/+84', async () => {
    await createWebOrder(order({ name: 'Ngô Minh Đức', phone: '0795 735 603' }), NOW)
    expect((await listOrders(ADMIN, { q: 'ngo minh duc' })).total).toBe(1)
    expect((await listOrders(ADMIN, { q: '+84795735603' })).total).toBe(1)
    expect((await listOrders(ADMIN, { q: 'NA-20261211' })).total).toBe(1)
    expect((await listProducts({ q: 'bo hong' })).total).toBe(1)
    expect((await listProducts({ q: 'Bó Hồng' })).total).toBe(1)
    expect((await listProducts({ q: 'cam sanh' })).total).toBe(0)
  })
})
