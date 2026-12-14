import { describe, expect, it } from 'vitest'
import { phoneCore, viRegex } from '@/lib/search'

const match = (q: string, text: string) => new RegExp(viRegex(q)!.$regex, viRegex(q)!.$options).test(text)

describe('tìm không dấu (lib/search)', () => {
  it('không dấu / có dấu / hoa thường / khoảng trắng thừa', () => {
    expect(match('hoa hong', 'Bó hoa hồng đỏ')).toBe(true)
    expect(match('lan ho diep', 'Chậu Lan Hồ Điệp trắng')).toBe(true)
    expect(match(' bưởi ', 'Bưởi da xanh')).toBe(true)
    expect(match('buoi', 'BƯỞI NĂM ROI')).toBe(true)
    expect(match('ngo', 'NGÔ MINH ĐỨC')).toBe(true)
    expect(match('duc', 'Ngô Minh Đức')).toBe(true)
    expect(match('ho diep', 'ho\u0302\u0300 đie\u0323\u0302p')).toBe(true) // chữ lưu dạng tổ hợp (NFD)
    expect(match('hồng', 'hoa hông')).toBe(true)
    expect(match('cam', 'Bưởi')).toBe(false)
    expect(viRegex('   ')).toBeNull()
  })
  it('SĐT 0xxx, +84xxx, 84xxx về cùng phần số', () => {
    expect(phoneCore('0795735603')).toBe('795735603')
    expect(phoneCore('+84795735603')).toBe('795735603')
    expect(phoneCore('84795735603')).toBe('795735603')
    expect(phoneCore('079 573 5603')).toBe('795735603')
    expect(phoneCore('Ngô')).toBeNull()
  })
})
