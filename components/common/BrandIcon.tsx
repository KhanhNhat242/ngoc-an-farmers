import Image from 'next/image'
import type { CategoryIconKey } from '@/types'
import { cx } from '@/lib/format'

/**
 * 4 icon vẽ tay tách từ logo gốc (fruit, flowers, nutrition, gifts).
 * 3 icon còn lại (plant, homemade, garden) vẽ SVG cùng phong cách & bảng màu logo.
 */
const PNG: Partial<Record<CategoryIconKey, { src: string; w: number; h: number }>> = {
  fruit: { src: '/images/brand/icon-fruit.png', w: 256, h: 250 },
  flowers: { src: '/images/brand/icon-flowers.png', w: 256, h: 300 },
  nutrition: { src: '/images/brand/icon-nutrition.png', w: 256, h: 292 },
  gifts: { src: '/images/brand/icon-gifts.png', w: 256, h: 260 },
}

const C = { earth: '#7B4F32', terra: '#C4703F', gold: '#D49A2C', cream: '#FBF0DC' }

function PlantSvg() {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden>
      <path d="M32 40V22" stroke={C.earth} strokeWidth="3" strokeLinecap="round" />
      <path d="M32 30c-9 0-14-6-14-14 9 0 14 6 14 14Z" fill={C.gold} />
      <path d="M32 26c0-9 6-15 15-15 0 9-6 15-15 15Z" fill={C.terra} />
      <path d="M17 40h30l-3.5 16.5a3 3 0 0 1-3 2.5H23.5a3 3 0 0 1-3-2.5L17 40Z" fill={C.terra} />
      <rect x="14" y="37" width="36" height="7" rx="2.5" fill={C.earth} />
    </svg>
  )
}

function HomemadeSvg() {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden>
      <path d="M38 8 44 24" stroke={C.earth} strokeWidth="3" strokeLinecap="round" />
      <path d="M18 22h28l-3.4 32a3 3 0 0 1-3 2.6H24.4a3 3 0 0 1-3-2.6L18 22Z" fill={C.terra} />
      <path d="M20 32h24l-2.2 22.3a3 3 0 0 1-3 2.7H25.2a3 3 0 0 1-3-2.7L20 32Z" fill={C.gold} />
      <rect x="15" y="19" width="34" height="6" rx="3" fill={C.earth} />
      <circle cx="29" cy="42" r="3" fill={C.cream} />
      <circle cx="36" cy="48" r="2.2" fill={C.cream} />
    </svg>
  )
}

function GardenSvg() {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden>
      <path d="M8 50c8-8 40-8 48 0v6H8v-6Z" fill={C.earth} />
      <path d="M32 46V28" stroke={C.earth} strokeWidth="3" strokeLinecap="round" />
      <path d="M32 34c-8 0-13-5-13-12 8 0 13 5 13 12Z" fill={C.gold} />
      <path d="M32 30c0-8 5-13 13-13 0 8-5 13-13 13Z" fill={C.terra} />
      <circle cx="18" cy="52" r="2" fill={C.gold} />
      <circle cx="46" cy="52" r="2" fill={C.gold} />
    </svg>
  )
}

export default function BrandIcon({
  icon,
  className,
  alt = '',
}: {
  icon: CategoryIconKey
  className?: string
  alt?: string
}) {
  const png = PNG[icon]
  return (
    <span className={cx('relative inline-flex items-center justify-center', className)}>
      {png ? (
        <Image
          src={png.src}
          alt={alt}
          width={png.w}
          height={png.h}
          className="h-full w-full object-contain"
          sizes="96px"
        />
      ) : icon === 'plant' ? (
        <PlantSvg />
      ) : icon === 'homemade' ? (
        <HomemadeSvg />
      ) : (
        <GardenSvg />
      )}
    </span>
  )
}
