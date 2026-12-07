<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Quy tắc dự án: Website Ngọc An Farmers Market (Phiếu DEV 91)

Các quy tắc dưới đây **bắt buộc** với mọi thay đổi trong repo, dù người làm là người hay AI agent. Mâu thuẫn với yêu cầu tạm thời trong chat thì hỏi lại trước khi làm.

## 0. Nguồn sự thật
- Yêu cầu gốc: [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md). **Đọc trước khi làm bất kỳ việc gì.**
- Thêm hoặc sửa tính năng ngoài tài liệu: cập nhật `docs/REQUIREMENTS.md` trước (kể cả mục 13 – Nhật ký thay đổi), rồi mới code.
- Không tự thêm tính năng nằm trong mục "Ngoài phạm vi demo" khi chưa được yêu cầu.
- **Hạn demo: 09/12/2026, ưu tiên Gấp.** Làm đủ F1–F9 trước, đánh bóng sau.

## 1. Stack & kỹ thuật
- Next.js **16.4.6** (App Router, `cacheComponents: true`), React 19.3, antd 6, Tailwind CSS 4, TypeScript.
- Trước khi dùng một API của Next: đọc guide tương ứng trong `node_modules/next/dist/docs/` (xem block ở đầu file). Không viết theo trí nhớ Next 13/14/15.
- Mặc định dùng **Server Component**. Chỉ dùng `'use client'` ở component lá cần state hoặc event (giỏ hàng, bộ lọc, form). Không đặt `'use client'` cho cả page khi không cần.
- Thứ tự CSS layer: `theme, base, antd, components, utilities` (đã khai báo trong `app/globals.css`), không đổi.
- Tailwind dùng cho layout và spacing. antd dùng cho component phức tạp (Form, DatePicker, InputNumber, Drawer, Badge…). Theme antd lấy màu từ token thương hiệu, không dùng màu xanh mặc định của antd.
- Không thêm thư viện mới khi antd/Tailwind/Next đã làm được. Thêm thì phải nêu lý do.
- Dùng `next/image` cho mọi ảnh; `next/link` cho link nội bộ.
- Chạy `npm run lint` và `npm run build` không lỗi trước khi báo xong.

## 2. Cấu trúc thư mục
```
app/                 # routes (slug tiếng Việt không dấu: san-pham, gio-hang, dat-hang, gioi-thieu, lien-he)
components/          # UI dùng lại (layout/, product/, cart/, common/)
config/site.ts       # TẤT CẢ thông tin thương hiệu, liên hệ, link MXH, slogan
data/                # categories.ts (7 nhóm), occasions.ts, products.ts
lib/                 # helpers (formatPrice, cart store, slugify…)
types/               # kiểu dữ liệu dùng chung
public/images/       # ảnh; ghi nguồn vào docs/IMAGE_CREDITS.md
docs/                # REQUIREMENTS.md, IMAGE_CREDITS.md
```
- Thông tin liên hệ, link, slogan, tên thương hiệu **chỉ** được khai báo ở `config/site.ts`. Cấm hard-code trong component.
- Danh mục, dịp, sản phẩm **chỉ** khai báo trong `data/`. UI đọc từ đó.

## 3. Dữ liệu (bất biến nghiệp vụ)
- **Đúng 7 nhóm sản phẩm**, đúng thứ tự và tên như REQUIREMENTS mục 5. Không thêm, bớt, gộp nhóm.
- Kiểu sản phẩm tối thiểu:
  ```ts
  type Product = {
    id: string; slug: string; name: string;
    category: CategoryId;          // 1 trong 7 nhóm
    occasions: OccasionId[];       // có thể nhiều dịp
    price: number;                 // VND, số nguyên
    images: string[];
    origin?: 'viet' | 'xuat-khau' | 'nhap-khau';
    ocopCertified: boolean;        // mặc định false
    homemade?: boolean;            // sản phẩm nhà Ngọc An
    description: string;
  }
  ```
- **OCOP**: chỉ hiện huy hiệu khi `ocopCertified === true` **và** sản phẩm thuộc nhóm Nutrition. Huy hiệu nhỏ, đặt ở góc ảnh. Không gắn OCOP cho sản phẩm chưa được xác nhận đạt chuẩn thật.
- **Ưu tiên hàng Việt**: hero, sản phẩm nổi bật, banner không dùng hàng nhập khẩu làm điểm nhấn. Khi sắp xếp mặc định, hàng Việt, OCOP, xuất khẩu, nhà làm đứng trước.

## 4. Nội dung & ngôn ngữ
- Toàn bộ giao diện bằng **tiếng Việt có dấu**. `<html lang="vi">`.
- Font phải hỗ trợ subset `vietnamese` (kiểm tra khi khai báo `next/font`).
- Tên hiển thị: **Ngọc An Farmers Market**. Giọng văn theo "Cẩm nang thương hiệu Ngọc An" (khi có file).
- 6 slogan và câu logo dùng **nguyên văn**, lấy từ `config/site.ts`.
- **Cấm**:
  - Đưa thông tin cá nhân trong giấy chứng nhận hộ kinh doanh lên web (tên chủ hộ, CCCD, địa chỉ thường trú…). Không hiển thị tên người liên hệ.
  - Bịa đánh giá khách hàng, số liệu ("1000+ khách hàng"), chứng nhận, giải thưởng, giờ mở cửa, phí ship.
  - Thu thông tin thanh toán (thẻ, tài khoản) trong demo.
- Dữ liệu chưa xác nhận (hotline, địa chỉ, giá) để trong `config/site.ts`/`data/` với comment `// TODO(xac-nhan): ...`. Giá ghi rõ là giá tham khảo.

## 5. Thiết kế
- Màu: vàng cát, cam đất, nâu đất, đỏ cam trên **nền sáng**. Khai báo thành CSS variables / Tailwind `@theme` token (`--brand-*`, xem REQUIREMENTS 9.1) và antd `ConfigProvider` theme. Không dùng mã màu rời rạc trong component.
- Đỏ cam (`--brand-vermilion` = `--color-cta` **#B8462A**) dành cho nền nút CTA chính (Thêm vào giỏ, Đặt hàng). Không lạm dụng, **không** dùng làm màu chữ giá tiền.
- Tương phản (REQUIREMENTS 9.1): chữ cam cỡ thường dùng `text-terracotta-deep` (#A9552C); `text-terracotta` chỉ cho chữ ≥ 24px hoặc trang trí; vàng cát chỉ làm nền, chữ trên nền vàng cát dùng nâu đất (`Section tone="sand"` tự đổi `text-muted` → `text-earth`); viền ô nhập/stepper/chip lọc dùng nâu đất (≥ 3:1).
- Ngôn ngữ hình ảnh (REQUIREMENTS 9.2): Nature Distilled + Conversion-Optimized, họa tiết hữu cơ chỉ lấy từ ảnh thật và icon logo (không rắc SVG lá/lúa trang trí), Bento cho 7 nhóm (ô lớn cho Nutrition/OCOP và hàng nhà làm). Cấm: đếm ngược, màu khẩn cấp, grain overlay, parallax, 3D, màu xanh lạnh.
- **Mobile-first**: kiểm tra ở 360px, 768px, 1280px. Nút Zalo và nút Gọi nổi cố định, không che nút CTA hay giỏ hàng.
- Tương phản chữ/nền đạt WCAG AA. Ảnh có `alt` tiếng Việt mô tả đúng. Phần tử bấm được ≥ 44×44px.
- Dùng lại hiệu ứng có sẵn trong `globals.css` (`data-reveal`, `.reveal-zoom`, `.lift-soft`, `.zoom-soft`, `.badge-pop`) thay vì viết mới. Giữ hỗ trợ `prefers-reduced-motion`.
- **Chống "AI slop" (chốt 07/12, bắt buộc):** không thêm thẻ kính nổi đè ảnh, vòng chữ xoay, đốm màu mờ (blur blob), chỉ báo "cuộn xuống", sóng SVG chia section, huy hiệu chèn giữa mọi section, vòng sáng nhấp nháy, ảnh trôi lơ lửng, bóng màu dưới nút, viền nét đứt lệch sau ảnh. Không đánh số 01–07 khi không có thứ tự thật. Eyebrow chỉ dùng khi bổ sung ngữ cảnh, không lặp tiêu đề hay breadcrumb; không gạch 2 bên eyebrow. Cụm nghiêng màu cam trong tiêu đề chỉ dùng ở hero. Không dùng lưới thẻ "icon tròn + tiêu đề + đoạn" đều nhau: USP dùng `UspList` (cột chữ có đường kẻ). Nhãn lặp trên mọi thẻ ("Hàng Việt", "Giá tham khảo") ghi 1 lần ở cấp lưới. Nhiều món dùng chung ảnh gốc thì đặt `imageFocus` để mỗi thẻ cắt đúng món, không lặp ảnh y hệt trong cùng khối. Không gắn thông tin chứng nhận (OCOP) ở hero/trang trí.
- Ảnh: chỉ dùng ảnh có license rõ ràng. Mỗi ảnh thêm vào phải có 1 dòng trong `docs/IMAGE_CREDITS.md` (file, nguồn, tác giả, license).

## 6. Quy ước định dạng
- Giá: `350.000 ₫` (`Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })`).
- Ngày: `dd/mm/yyyy`; giờ 24h; múi giờ `Asia/Ho_Chi_Minh`.
- SĐT hiển thị `094 518 88 19`; link gọi `tel:0945188819`; Zalo `https://zalo.me/0945188819`.
- Route và slug: tiếng Việt không dấu, kebab-case.
- Tên file component: PascalCase; biến/hàm: camelCase; comment được phép bằng tiếng Việt.

## 7. Giỏ hàng & đặt hàng
- Giỏ hàng lưu phía client (localStorage), an toàn với SSR (không đọc `window` khi render server, tránh hydration mismatch).
- Form đặt hàng bắt buộc: họ tên, SĐT (validate số VN), địa chỉ giao, ngày giao, khung giờ giao. Tùy chọn: lời nhắn/nội dung thiệp, ghi chú.
- Không cho chọn ngày giờ giao trong quá khứ.
- Sau khi đặt: màn xác nhận kèm tóm tắt đơn và nút gửi đơn qua Zalo. Không giả vờ đã thanh toán.

## 8. Definition of Done (mỗi thay đổi)
- [ ] Khớp `docs/REQUIREMENTS.md`, không vi phạm mục "Cấm".
- [ ] Không hard-code thông tin liên hệ, màu, slogan ngoài nơi quy định.
- [ ] `npm run lint` và `npm run build` pass.
- [ ] Hiển thị đúng trên mobile và desktop.
- [ ] Ảnh mới đã ghi credit.
- [ ] Điểm chưa xác nhận được đánh dấu `TODO(xac-nhan)` và báo lại trong tin nhắn bàn giao.

## 9. Quy ước giao diện đã chốt (bắt buộc giữ khi thêm/sửa)
- **Chống rớt 1 chữ**: mọi tiêu đề / đoạn văn hiển thị phải bọc `nb()` từ `lib/format.ts` (nối 2 từ cuối bằng NBSP). CSS đã có `text-wrap: balance` (h1–h6) và `pretty` (p, li…) làm lớp dự phòng. Tên sản phẩm trong thẻ dùng `[text-wrap:pretty]`.
- **Không thừa khoảng trống ở màn lớn**: dùng `.container-x` (max 104rem); từ 1920px html font-size tự tăng tới 20px nên mọi kích thước rem giãn theo. Không đặt `max-w` cố định bằng px cho khối chính.
- **Nhịp section** (bảng định mức): dùng `<Section tone fadeFrom divider padding>` trong `components/common/Section.tsx`. Nền luân phiên ivory `#FFFDF9` ↔ cream `#FBF6EE`; câu chuyện/USP dùng `sand`; footer `earth`. `fadeFrom` = tone của section phía trên để chuyển nền mượt; `divider` = dải nhánh lúa.
  - Mặc định `.section`: 64px mobile / 104px desktop. Hero 52/88 · Dịp 56/88 · Việt & OCOP 72/112 · Câu chuyện 64/96 · Footer 48/64.
  - Tiêu đề → nội dung: `SectionHeading` đã có `mb-8 lg:mb-12` (32/48px). Đoạn văn tối đa ~600px (`max-w-[38rem]`).
  - Lưới sản phẩm: `ProductGrid` (2 cột gap 16 mobile → 4 cột gap 24–28 desktop), thẻ bo `--radius-card` 20px, viền 1px `#EFE8DC`.
  - Cỡ chữ: đoạn văn ≥ 16px (thẻ sản phẩm trên mobile tối thiểu 15px), nhãn/ghi chú ≥ 12px.
- **Hero** luôn vừa 1 màn hình: `min-h-[calc(100svh-header)]`, cỡ chữ h1 theo `vh`. Không thêm khối vào hero làm vượt màn hình.
- **Hiệu ứng**: dùng `data-reveal="up|left|right|…"` + `--reveal-delay`; `RevealObserver` tự gắn `.is-revealed`. Hero dùng `.hero-in` + `--d`.
- **Nút**: `.btn .btn-primary` (CTA `--color-cta` #B8462A, chữ trắng 5.32:1), `.btn-earth` (giọng thành kính), `.btn-outline`, `.btn-ghost`. Mọi nút/chip/link dạng nút cao ≥ 44px (`min-h-11`). Icon Zalo đổi màu chữ qua biến `--zalo-text` (dùng `var(--color-*)`, không mã hex).
- **Hai giọng**: hoa, trái cây, nhà làm dùng `.lift-soft` (nhấc nhẹ) + `.zoom-soft` (ảnh phóng nhẹ). Mảng cúng lễ / đám giỗ / mâm lễ thêm class `.solemn` (tắt nảy, tắt phóng), nền kem trơn, nâu đất, nút `.btn-earth`, không họa tiết lá. Dịp thờ cúng đánh dấu `solemn: true` trong `data/occasions.ts`; sản phẩm dùng `isSolemnProduct()`.
- **Micro-interactions**: số giỏ hàng nảy `.badge-pop` (key = count), icon nút thêm giỏ `.qty-tick`, chip lọc có dấu ✓ khi chọn, stepper co nhẹ khi nhấn. Tất cả tắt khi `prefers-reduced-motion`. Easing chung `--ease-nature`.
- **OCOP**: `OcopBadge` nền nâu đất đặc, viền trắng, không lấp lánh; sản phẩm OCOP minh họa đặt `ocopSample: true` → huy hiệu tự hiện nhãn "Mẫu" và trang chi tiết có dòng ghi chú.
- **antd + cacheComponents**: KHÔNG dùng `AntdRegistry` và antd `App`/`message` ở layout (gọi `Math.random()`/`Date.now()` khi render → build lỗi prerender). antd chỉ dùng bên trong `AntdProvider` (`components/providers/AntdProvider.tsx`) cho component render sau hydrate (form đặt hàng). Thông báo dùng `toast()` từ `lib/toast.tsx`.
- **Client hook URL**: component dùng `useSearchParams`/`usePathname` phải nằm trong `<Suspense>` (đã làm cho Header, RevealObserver, ProductListing).
- **Ảnh**: ảnh sản phẩm/nền để ở `public/images/photos/*.webp` (≤ 250KB), ảnh thương hiệu ở `public/images/brand/`. Ưu tiên ảnh có sẵn; chỉ tạo ảnh mới khi thật cần và ghi vào `docs/IMAGE_CREDITS.md`. Dùng `preload` (không dùng `priority` – deprecated ở Next 16) cho ảnh trên màn hình đầu.
