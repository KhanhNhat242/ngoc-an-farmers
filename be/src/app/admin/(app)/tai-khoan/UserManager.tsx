'use client'

import { useEffect, useRef, useState } from 'react'
import { Button, IconButton } from '@/components/ui/Button'
import { Badge, EmptyState } from '@/components/ui/Layout'
import { Switch, TextField } from '@/components/ui/Field'
import { Icon, type IconName } from '@/components/ui/Icon'
import { useConfirm } from '@/components/ui/Confirm'
import { useSave } from '@/components/ui/useSave'
import { AREAS, DEFAULT_STAFF_AREAS, type AreaId } from '@/lib/auth/permissions'
import type { Role } from '@/lib/types'
import { createUserAction, deleteUserAction, saveUserAction } from './actions'

export type UserRow = { id: string; name: string; email: string; role: Role; access: AreaId[]; disabled: boolean; lastLogin: string; isMe: boolean }

/** Icon trùng với menu bên trái để dễ nhận ra */
const AREA_ICON: Record<AreaId, IconName> = {
  orders: 'orders',
  products: 'product',
  categories: 'category',
  subcategories: 'sub',
  occasions: 'occasion',
  media: 'image',
  banner: 'banner',
  about: 'about',
  policy: 'policy',
}
const GROUPS = [...new Set(AREAS.map((a) => a.group))]
const areaLabel = (id: AreaId) => AREAS.find((a) => a.id === id)?.label ?? id

/* ───────── Chọn mục menu nhân viên được dùng ───────── */

function AccessPicker({ value, onChange }: { value: AreaId[]; onChange: (v: AreaId[]) => void }) {
  const all = value.length === AREAS.length
  const toggle = (id: AreaId) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id])
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="sr-only">Được dùng các mục</legend>
      <div className="flex flex-wrap items-center gap-2">
        <p aria-hidden="true" className="mr-auto text-sm font-semibold text-earth-deep">Được dùng các mục</p>
        <Button size="sm" variant="ghost" onClick={() => onChange(all ? [] : AREAS.map((a) => a.id))}>
          {all ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
        </Button>
      </div>
      <p className="-mt-2 text-[0.8125rem] text-muted">Mục không chọn sẽ ẩn khỏi menu của nhân viên. Tổng quan luôn có; Tài khoản chỉ Quản trị viên dùng. Nhân viên không xóa được sản phẩm, đơn, ảnh.</p>
      {GROUPS.map((g) => (
        <div key={g} className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-wide text-terracotta-deep uppercase">{g}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {AREAS.filter((a) => a.group === g).map((a) => {
              const on = value.includes(a.id)
              return (
                <label
                  key={a.id}
                  className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 transition-colors ${on ? 'border-earth bg-sand-soft' : 'border-line-strong bg-white hover:border-earth'}`}
                >
                  <input type="checkbox" checked={on} onChange={() => toggle(a.id)} className="size-[1.125rem] shrink-0 accent-earth" />
                  <Icon name={AREA_ICON[a.id]} size={18} className="shrink-0 text-earth" />
                  <span className="min-w-0">
                    <span className="block text-[0.9375rem] font-medium text-ink">{a.label}</span>
                    <span className="block text-[0.8125rem] leading-snug text-muted">{a.note}</span>
                  </span>
                </label>
              )
            })}
          </div>
        </div>
      ))}
    </fieldset>
  )
}

/* ───────── Popup thêm / sửa tài khoản ───────── */

type Draft = { name: string; email: string; role: Role; access: AreaId[]; disabled: boolean; password: string }

function UserDialog({ user, onClose }: { user?: UserRow; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const confirm = useConfirm()
  const { pending, errors, save } = useSave()
  const initial: Draft = user
    ? { name: user.name, email: user.email, role: user.role, access: user.access, disabled: user.disabled, password: '' }
    : { name: '', email: '', role: 'staff', access: [...DEFAULT_STAFF_AREAS], disabled: false, password: '' }
  const [v, setV] = useState(initial)
  const dirty = JSON.stringify(v) !== JSON.stringify(initial)
  const set = (p: Partial<Draft>) => setV((s) => ({ ...s, ...p }))

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  // Đóng khi còn thay đổi chưa lưu → hỏi lại trước
  const requestClose = async () => {
    if (dirty && !(await confirm({ title: 'Bỏ thay đổi chưa lưu?', message: 'Các ô bạn vừa sửa sẽ không được lưu.', confirmLabel: 'Bỏ thay đổi' }))) return
    ref.current?.close()
  }

  const submit = (e: React.SyntheticEvent) => {
    e.preventDefault()
    const done = { onOk: () => ref.current?.close() }
    if (user) save(() => saveUserAction(user.id, v), done)
    else save(() => createUserAction({ name: v.name, email: v.email, role: v.role, access: v.access, password: v.password }), done)
  }

  const titleId = `user-dialog-${user?.id ?? 'new'}`
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        requestClose()
      }}
      onClose={onClose}
      aria-labelledby={titleId}
      className="m-auto flex max-h-[calc(100dvh-2rem)] w-[min(44rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl bg-white p-0 text-ink shadow-[var(--shadow-pop)]"
    >
      <form noValidate onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-center gap-3 border-b border-line px-5 py-4">
          <h2 id={titleId} className="mr-auto font-display text-xl font-semibold">
            {user ? `Sửa tài khoản: ${user.name}` : 'Thêm tài khoản'}
          </h2>
          <IconButton icon="x" label="Đóng" onClick={requestClose} />
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Họ tên" required value={v.name} onValue={(x) => set({ name: x })} maxLength={80} error={errors.name} />
            <TextField label="Email đăng nhập" type="email" required value={v.email} onValue={(x) => set({ email: x })} error={errors.email} />
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1.5 text-sm font-semibold text-earth-deep">Vai trò</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {(
                [
                  { value: 'staff', label: 'Nhân viên', note: 'Chỉ dùng các mục được chọn bên dưới' },
                  { value: 'admin', label: 'Quản trị viên', note: 'Toàn quyền, kể cả xóa và quản lý tài khoản' },
                ] as const
              ).map((r) => (
                <label
                  key={r.value}
                  className={`flex min-h-11 items-start gap-3 rounded-xl border px-3 py-2.5 transition-colors ${user?.isMe ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'} ${v.role === r.value ? 'border-earth bg-sand-soft' : 'border-line-strong bg-white'}`}
                >
                  <input type="radio" name="role" checked={v.role === r.value} disabled={user?.isMe} onChange={() => set({ role: r.value })} className="mt-1 size-[1.125rem] shrink-0 accent-earth" />
                  <span>
                    <span className="block text-[0.9375rem] font-medium">{r.label}</span>
                    <span className="block text-[0.8125rem] leading-snug text-muted">{r.note}</span>
                  </span>
                </label>
              ))}
            </div>
            {user?.isMe && <p className="text-[0.8125rem] text-muted">Không tự đổi vai trò của mình.</p>}
            {errors.role && <p role="alert" className="text-[0.8125rem] font-medium text-rose-deep">{errors.role}</p>}
          </fieldset>

          {v.role === 'staff' && <AccessPicker value={v.access} onChange={(access) => set({ access })} />}

          {user?.isMe ? (
            <p className="text-[0.8125rem] text-muted">Đổi mật khẩu của bạn ở trang Hồ sơ (bấm tên của bạn ở cuối menu).</p>
          ) : (
          <TextField
            label={user ? 'Đặt mật khẩu mới' : 'Mật khẩu ban đầu'}
            type="password"
            autoComplete="new-password"
            required={!user}
            value={v.password}
            onValue={(x) => set({ password: x })}
            hint={user ? 'Để trống nếu không đổi. Ít nhất 10 ký tự; người dùng sẽ phải đăng nhập lại.' : 'Ít nhất 10 ký tự. Báo trực tiếp cho người dùng.'}
            error={errors.password}
          />
          )}

          {user && !user.isMe && <Switch checked={v.disabled} onChange={(x) => set({ disabled: x })} label="Khóa tài khoản" description="Người này bị đăng xuất và không đăng nhập được." />}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-ivory px-5 py-3">
          <Button onClick={requestClose}>Hủy</Button>
          <Button type="submit" variant="primary" icon={user ? 'check' : 'plus'} loading={pending} disabled={!!user && !dirty}>
            {user ? 'Lưu thay đổi' : 'Tạo tài khoản'}
          </Button>
        </div>
      </form>
    </dialog>
  )
}

/* ───────── Danh sách ───────── */

function UserItem({ u, onEdit }: { u: UserRow; onEdit: () => void }) {
  const confirm = useConfirm()
  const d = useSave()
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:px-5">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sand-soft font-semibold text-earth-deep">{u.name.slice(0, 1).toUpperCase()}</span>
      <div className="min-w-0 flex-1 basis-60">
        <p className="flex flex-wrap items-center gap-2 font-semibold">
          {u.name}
          {u.isMe && <Badge tone="info">Bạn</Badge>}
          <Badge tone={u.role === 'admin' ? 'earth' : 'muted'}>{u.role === 'admin' ? 'Quản trị viên' : 'Nhân viên'}</Badge>
          {u.disabled && <Badge tone="danger">Đã khóa</Badge>}
        </p>
        <p className="truncate text-sm text-muted">
          {u.email} · Đăng nhập gần nhất: {u.lastLogin}
        </p>
        <p className="mt-1 text-[0.8125rem] text-earth-deep">
          {u.role === 'admin' ? 'Toàn quyền' : u.access.length ? `Được dùng: ${u.access.map(areaLabel).join(', ')}` : 'Chỉ xem Tổng quan'}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button size="sm" icon="edit" onClick={onEdit} aria-label={`Sửa tài khoản ${u.name}`}>
          Sửa
        </Button>
        {!u.isMe && (
          <Button
            size="sm"
            variant="danger"
            icon="trash"
            loading={d.pending}
            aria-label={`Xóa tài khoản ${u.name}`}
            onClick={async () => {
              if (
                await confirm({
                  title: `Xóa tài khoản ${u.name}?`,
                  message: 'Người này bị đăng xuất ngay và không đăng nhập lại được. Muốn tạm ngưng thì dùng “Khóa tài khoản” trong Sửa.',
                  confirmLabel: 'Xóa tài khoản',
                  danger: true,
                })
              )
                d.save(() => deleteUserAction(u.id))
            }}
          >
            Xóa
          </Button>
        )}
      </div>
    </li>
  )
}

export function UserManager({ users }: { users: UserRow[] }) {
  // null: đóng; 'new': thêm; còn lại: id tài khoản đang sửa
  const [open, setOpen] = useState<string | null>(null)
  const editing = open && open !== 'new' ? users.find((u) => u.id === open) : undefined
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <p className="mr-auto text-sm text-muted">{users.length} tài khoản</p>
        <Button variant="primary" icon="plus" onClick={() => setOpen('new')}>
          Thêm tài khoản
        </Button>
      </div>
      {users.length ? (
        <ul className="card divide-y divide-line">
          {users.map((u) => (
            <UserItem key={u.id} u={u} onEdit={() => setOpen(u.id)} />
          ))}
        </ul>
      ) : (
        <EmptyState icon="users" title="Chưa có tài khoản" />
      )}
      {open && <UserDialog key={open} user={editing} onClose={() => setOpen(null)} />}
    </div>
  )
}
