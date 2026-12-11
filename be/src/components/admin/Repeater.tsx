'use client'

import type { ReactNode } from 'react'
import { Button, IconButton } from '@/components/ui/Button'

/** Danh sách lặp: thêm, xóa, đổi thứ tự. Mỗi mục vẽ bằng render(item, index, update). */
export function Repeater<T>({
  items,
  onChange,
  render,
  make,
  addLabel,
  itemLabel,
  max,
  min = 0,
  error,
}: {
  items: T[]
  onChange: (items: T[]) => void
  render: (item: T, i: number, update: (patch: Partial<T>) => void) => ReactNode
  make: () => T
  addLabel: string
  itemLabel: (item: T, i: number) => string
  max?: number
  min?: number
  error?: string
}) {
  const move = (i: number, d: -1 | 1) => {
    const next = [...items]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    onChange(next)
  }
  return (
    <div className="flex flex-col gap-3">
      {items.map((it, i) => (
        <div key={i} className="rounded-xl border border-line bg-ivory">
          <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-1.5">
            <span className="truncate text-sm font-semibold text-earth-deep">{itemLabel(it, i)}</span>
            <span className="flex shrink-0">
              <IconButton icon="arrow-up" label="Lên trên" disabled={i === 0} onClick={() => move(i, -1)} className="!size-9" />
              <IconButton icon="arrow-down" label="Xuống dưới" disabled={i === items.length - 1} onClick={() => move(i, 1)} className="!size-9" />
              <IconButton icon="trash" label="Xóa mục này" disabled={items.length <= min} onClick={() => onChange(items.filter((_, j) => j !== i))} className="!size-9 hover:!text-rose-deep" />
            </span>
          </div>
          <div className="p-4">{render(it, i, (patch) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x))))}</div>
        </div>
      ))}
      {error && <p role="alert" className="text-[0.8125rem] font-medium text-rose-deep">{error}</p>}
      {(max === undefined || items.length < max) && (
        <Button type="button" size="sm" icon="plus" className="self-start" onClick={() => onChange([...items, make()])}>
          {addLabel}
        </Button>
      )}
    </div>
  )
}
