import type { JsonLdObject } from '@/lib/jsonLd'

/** <script type="application/ld+json"> – thay "<" bằng < để chuỗi dữ liệu không đóng được thẻ script (XSS) */
export default function JsonLd({ data }: { data: JsonLdObject | JsonLdObject[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}
