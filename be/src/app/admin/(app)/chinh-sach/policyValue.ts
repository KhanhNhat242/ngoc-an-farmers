import type { PolicyData } from '@/schemas/content'
import type { PolicyValue } from './PolicyForm'

const ln = (l: { label?: string; text?: string; anchor?: string }) => ({ label: l.label ?? '', text: l.text ?? '', anchor: l.anchor ?? '' })

/** Dữ liệu trang Chính sách trong DB → giá trị form (ô trống thành chuỗi rỗng) */
export function toPolicyValue(d: PolicyData | null): PolicyValue {
  return {
    title: d?.title ?? '',
    lead: d?.lead ?? '',
    sections: (d?.sections ?? []).map((s) => ({
      title: s.title,
      anchor: s.anchor,
      intro: s.intro ?? '',
      blocks: s.blocks.map((b) =>
        b.blockType === 'list' ? { blockType: 'list' as const, items: b.items.map((it) => ({ ...ln(it), sub: (it.sub ?? []).map(ln) })) } : { ...b, blockType: 'table' as const },
      ),
    })),
  }
}
