'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Layout'
import { TextField } from '@/components/ui/Field'
import { useSave } from '@/components/ui/useSave'
import { changePasswordAction, updateProfileAction } from './actions'

export function ProfileForms({ name, email, roleLabel }: { name: string; email: string; roleLabel: string }) {
  const [n, setN] = useState(name)
  const pf = useSave()
  const blank = { current: '', password: '', confirm: '' }
  const [pw, setPw] = useState(blank)
  const ps = useSave()
  return (
    <div className="grid max-w-4xl gap-6 md:grid-cols-2">
      <Card title="Thông tin">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            pf.save(() => updateProfileAction({ name: n }))
          }}
        >
          <TextField label="Họ tên" required value={n} onValue={setN} maxLength={80} error={pf.errors.name} />
          <TextField label="Email đăng nhập" value={email} onValue={() => undefined} readOnly hint="Nhờ quản trị viên đổi email nếu cần." />
          <TextField label="Vai trò" value={roleLabel} onValue={() => undefined} readOnly />
          <Button type="submit" variant="earth" loading={pf.pending} disabled={n === name} className="self-start">
            Lưu
          </Button>
        </form>
      </Card>
      <Card title="Đổi mật khẩu">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            ps.save(() => changePasswordAction(pw), { onOk: () => setPw(blank) })
          }}
        >
          <TextField label="Mật khẩu hiện tại" type="password" autoComplete="current-password" required value={pw.current} onValue={(x) => setPw({ ...pw, current: x })} error={ps.errors.current} />
          <TextField label="Mật khẩu mới" type="password" autoComplete="new-password" required value={pw.password} onValue={(x) => setPw({ ...pw, password: x })} hint="Ít nhất 10 ký tự." error={ps.errors.password} />
          <TextField label="Nhập lại mật khẩu mới" type="password" autoComplete="new-password" required value={pw.confirm} onValue={(x) => setPw({ ...pw, confirm: x })} error={ps.errors.confirm} />
          <Button type="submit" variant="earth" loading={ps.pending} disabled={!pw.current || !pw.password} className="self-start">
            Đổi mật khẩu
          </Button>
        </form>
      </Card>
    </div>
  )
}
