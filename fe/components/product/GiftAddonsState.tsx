'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import type { GiftAddonPick } from '@/config/giftAddons'
import GiftAddonPicker from './GiftAddonPicker'

type State = [GiftAddonPick[], (v: GiftAddonPick[]) => void]
const Ctx = createContext<State | null>(null)

/**
 * Nâng cấp quà tặng đang chọn ở trang chi tiết: dùng chung giữa khung chọn (desktop nằm dưới ảnh)
 * và BuyBox (giá kèm nâng cấp, thêm vào giỏ).
 */
export function GiftAddonsProvider({ children }: { children: ReactNode }) {
  const state = useState<GiftAddonPick[]>([])
  return <Ctx value={state}>{children}</Ctx>
}

export function useGiftAddons(): State {
  const s = useContext(Ctx)
  if (!s) throw new Error('useGiftAddons cần nằm trong <GiftAddonsProvider>')
  return s
}

/** Khung chọn nâng cấp đọc/ghi state chung; `wide`: xếp ngang nhiều cột, tự xuống dòng */
export function GiftAddonSlot({ wide }: { wide?: boolean }) {
  const [value, onChange] = useGiftAddons()
  return <GiftAddonPicker value={value} onChange={onChange} wide={wide} />
}
