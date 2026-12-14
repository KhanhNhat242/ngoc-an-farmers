'use client'

import { Checkbox, Form } from 'antd'
import Link from 'next/link'
import { siteConfig } from '@/config/site'

/**
 * Ô bắt buộc "Tôi đồng ý với điều khoản và chính sách…" đặt ngay trên nút gửi (F4, F13).
 * Dùng bên trong antd `<Form>`; chưa tích thì antd chặn onFinish và báo lỗi dưới ô.
 * Link chính sách mở tab mới để khách không mất dữ liệu đang nhập.
 */
export default function PolicyConsent() {
  return (
    <Form.Item
      name="agree"
      valuePropName="checked"
      rules={[
        {
          validator: (_, v?: boolean) =>
            v ? Promise.resolve() : Promise.reject(new Error('Vui lòng đồng ý với điều khoản và chính sách để tiếp tục')),
        },
      ]}
    >
      <Checkbox className="min-h-11 items-center!">
        Tôi đồng ý với{' '}
        <Link
          href="/chinh-sach-ban-hang"
          target="_blank"
          rel="noopener"
          className="font-semibold text-terracotta-deep underline underline-offset-2 hover:text-earth-deep"
        >
          điều khoản và chính sách
        </Link>{' '}
        của {siteConfig.shortName}
      </Checkbox>
    </Form.Item>
  )
}
