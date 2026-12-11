'use client'

import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { buildCatalog, type Catalog, type CatalogData } from '@/lib/catalog'

/**
 * Đưa danh mục (lấy ở server – lib/cms.ts) xuống client component: giỏ hàng, bộ lọc, header, thẻ sản phẩm…
 * Đặt một lần ở app/layout.tsx.
 */
const CatalogContext = createContext<Catalog | null>(null)

export function CatalogProvider({ data, children }: { data: CatalogData; children: ReactNode }) {
  const catalog = useMemo(() => buildCatalog(data), [data])
  return <CatalogContext.Provider value={catalog}>{children}</CatalogContext.Provider>
}

export function useCatalog(): Catalog {
  const c = useContext(CatalogContext)
  if (!c) throw new Error('useCatalog() phải nằm trong <CatalogProvider>')
  return c
}
