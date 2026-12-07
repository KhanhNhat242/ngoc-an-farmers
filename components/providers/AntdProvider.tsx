'use client'

import { StyleProvider } from '@ant-design/cssinjs'
import { ConfigProvider } from 'antd'
import viVN from 'antd/locale/vi_VN'
import dayjs from 'dayjs'
import 'dayjs/locale/vi'
import type { ReactNode } from 'react'

dayjs.locale('vi')

/**
 * Theme antd lấy từ token thương hiệu – không dùng màu xanh mặc định (AGENTS.md mục 1).
 * Không dùng AntdRegistry: createCache() gọi Math.random() khi render → bị cacheComponents chặn
 * prerender. Component antd của dự án chỉ render sau hydrate (form đặt hàng) nên
 * không cần trích CSS lúc SSR – chỉ bọc riêng form đặt hàng; StyleProvider layer bọc CSS antd vào @layer antd.
 */
export default function AntdProvider({ children }: { children: ReactNode }) {
  return (
    <StyleProvider layer>
    <ConfigProvider
      locale={viVN}
      theme={{
        token: {
          // CTA #B8462A (REQUIREMENTS 9.1, sửa 07/12), link cam đất đậm #A9552C
          colorPrimary: '#B8462A',
          colorLink: '#A9552C',
          colorText: '#3A2A1E',
          colorTextSecondary: '#75604E',
          // viền ô nhập nâu đất 1px: ≥ 3:1 trên nền kem (WCAG 1.4.11)
          colorBorder: '#6B4A2F',
          colorBorderSecondary: '#EFE8DC',
          colorBgContainer: '#FFFDF9',
          colorBgElevated: '#FFFDF9',
          colorError: '#B42318',
          borderRadius: 12,
          controlHeight: 46,
          fontFamily: 'var(--font-body), ui-sans-serif, system-ui, sans-serif',
          fontSize: 16,
        },
        components: {
          Form: { labelColor: '#4A3221', itemMarginBottom: 20 },
        },
      }}
    >
      {children}
    </ConfigProvider>
    </StyleProvider>
  )
}
