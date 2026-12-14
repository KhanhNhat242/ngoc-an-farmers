import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import { Icon, type IconName } from './Icon'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-solid' | 'earth'
type Size = 'sm' | 'md'

const VARIANT: Record<Variant, string> = {
  // Admin: nút chính nâu đất (đỏ cam CTA chỉ dành cho web bán hàng, đỏ dành cho thao tác nguy hiểm)
  primary: 'bg-earth text-white hover:bg-earth-deep shadow-[0_6px_16px_-8px_rgb(74_50_33/0.6)]',
  earth: 'bg-earth text-white hover:bg-earth-deep',
  secondary: 'bg-white text-earth-deep border border-line-strong hover:border-earth hover:bg-ivory',
  ghost: 'text-earth hover:bg-sand-soft',
  // Thao tác nguy hiểm (Xóa, Hủy): đỏ riêng, viền đỏ để nhận ra ngay; danger-solid cho nút xác nhận xóa
  danger: 'bg-white text-danger border border-danger-line hover:border-danger hover:bg-danger-soft',
  'danger-solid': 'bg-danger text-white hover:bg-danger-hover',
}
const SIZE: Record<Size, string> = {
  sm: 'min-h-9 px-3 text-sm gap-1.5 rounded-lg',
  md: 'min-h-11 px-4 text-[0.9375rem] gap-2 rounded-[10px]',
}

export const buttonClass = (variant: Variant = 'secondary', size: Size = 'md', extra = '') =>
  `inline-flex items-center justify-center font-semibold whitespace-nowrap select-none transition-[background-color,border-color,color,box-shadow,transform] duration-150 active:scale-[0.98] disabled:opacity-55 disabled:pointer-events-none ${VARIANT[variant]} ${SIZE[size]} ${extra}`

type Common = { variant?: Variant; size?: Size; icon?: IconName; iconRight?: IconName; children?: ReactNode; className?: string }

export function Button({ variant, size, icon, iconRight, loading, children, className = '', ...rest }: Common & { loading?: boolean } & ComponentProps<'button'>) {
  return (
    <button type="button" className={buttonClass(variant, size, className)} disabled={loading || rest.disabled} {...rest}>
      {loading ? <Spinner /> : icon ? <Icon name={icon} size={size === 'sm' ? 16 : 18} /> : null}
      {children}
      {iconRight && <Icon name={iconRight} size={size === 'sm' ? 16 : 18} />}
    </button>
  )
}

export function ButtonLink({ variant, size, icon, iconRight, children, className = '', ...rest }: Common & ComponentProps<typeof Link>) {
  return (
    <Link className={buttonClass(variant, size, className)} {...rest}>
      {icon && <Icon name={icon} size={size === 'sm' ? 16 : 18} />}
      {children}
      {iconRight && <Icon name={iconRight} size={size === 'sm' ? 16 : 18} />}
    </Link>
  )
}

export function IconButton({ icon, label, className = '', ...rest }: { icon: IconName; label: string } & ComponentProps<'button'>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-grid size-10 place-items-center rounded-lg text-earth transition-colors hover:bg-sand-soft hover:text-earth-deep disabled:opacity-40 disabled:pointer-events-none ${className}`}
      {...rest}
    >
      <Icon name={icon} size={18} />
    </button>
  )
}

export function Spinner({ className = 'size-4' }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
