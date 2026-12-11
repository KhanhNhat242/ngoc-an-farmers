'use client'

import { useState } from 'react'
import { useSave } from '@/components/ui/useSave'
import { toggleActiveAction } from './actions'

export function ActiveToggle({ id, active, name }: { id: string; active: boolean; name: string }) {
  const [on, setOn] = useState(active)
  const { save, pending } = useSave()
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={`Hiện “${name}” trên web`}
      disabled={pending}
      onClick={() => {
        const next = !on
        setOn(next)
        save(() => toggleActiveAction(id, next), { onOk: () => {} })
      }}
      className={`relative z-10 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors disabled:opacity-60 ${on ? 'border-leaf-deep bg-leaf' : 'border-line-strong bg-slate-soft'}`}
    >
      <span className={`inline-block size-[1.125rem] rounded-full bg-white shadow transition-transform ${on ? 'translate-x-[1.3rem]' : 'translate-x-[0.15rem]'}`} />
    </button>
  )
}
