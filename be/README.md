# be/ – CMS Ngọc An (tự xây)

CMS viết riêng trên Next.js 16 (App Router) + Tailwind 4, dữ liệu trên MongoDB Atlas (driver `mongodb`), ảnh trên Cloudinary. Không dùng thư viện CMS. Quy tắc chung: [../AGENTS.md](../AGENTS.md).

```bash
cp .env.example .env   # điền DATABASE_URL (Atlas), CMS_PUBLIC_URL…
npm install
npm run dev            # http://localhost:3001/admin
```

Lần đầu mở `/admin` khi CSDL chưa có tài khoản → trang **Khởi tạo** tạo Quản trị viên đầu tiên.

| Lệnh | Việc làm |
|---|---|
| `npm run dev` / `build` / `start` | Chạy dev, build, chạy bản build (cổng 3001) |
| `npm run lint` / `typecheck` | ESLint / TypeScript |
| `npm test` | Test vitest trên MongoDB trong bộ nhớ (không đụng Atlas, Cloudinary, email thật) |
| `npm run seed` | Nhập `seed/data.json` (81 món, nhóm, dịp, banner, trang Giới thiệu/Chính sách) – upsert theo slug, chạy lại không trùng |

## Cấu trúc

| Thư mục | Nội dung |
|---|---|
| `src/schemas/` | zod: dữ liệu hợp lệ cho form admin, API, seed |
| `src/services/` | Mọi quy tắc nghiệp vụ + kiểm tra quyền + báo fe làm mới cache. Action/API chỉ gọi service |
| `src/lib/` | `db.ts` (kết nối, index), `auth/` (mật khẩu scrypt, phiên, bảng quyền), `storage.ts` (Cloudinary / thư mục `media/`), `email/`, `shared.ts` (SĐT, khung giờ, 120 phút – giữ khớp fe), `revalidate.ts` |
| `src/app/admin/(auth)/` | Đăng nhập, khởi tạo, quên / đặt lại mật khẩu |
| `src/app/admin/(app)/` | Trang quản trị (mỗi thư mục có `page.tsx`, form client, `actions.ts`) |
| `src/app/api/public/` | API cho fe: `catalog`, `content/<slug>`, `orders` |
| `src/components/ui/` | UI kit (nút, ô nhập, thẻ, toast, hộp xác nhận); `components/admin/` (khung trang, chọn ảnh, danh sách lặp) |
| `src/seed/`, `tests/` | Seed, test |

## Quyền (REQUIREMENTS F14a – `src/lib/auth/permissions.ts`)

| Việc | Quản trị viên | Nhân viên |
|---|---|---|
| Đơn hàng, Sản phẩm, Nhóm hàng, Nhóm con, Dịp tặng, Thư viện ảnh, Banner, Trang Giới thiệu/Chính sách | ✓ | Chỉ các mục Quản trị viên tích chọn trong popup Sửa tài khoản (`access`; nhân viên cũ chưa chọn: Đơn hàng, Sản phẩm, Nhóm hàng, Thư viện ảnh) |
| Tải ảnh lên (để gắn ảnh) | ✓ | Khi được dùng Thư viện ảnh, Sản phẩm, Nhóm hàng hoặc một trang nội dung |
| Xóa đơn, sản phẩm, ảnh | ✓ | – |
| Tài khoản | ✓ | – |

Mục không được chọn: ẩn khỏi menu, trang hiện "Không có quyền", Server Action/service từ chối (403). Tổng quan luôn có, chỉ hiện số liệu của mục được dùng.

- Đăng nhập sai 5 lần → khóa 10 phút. Phiên 7 ngày (cookie httpOnly `na_session`). Luôn còn ít nhất 1 quản trị viên đang hoạt động.
- Đúng 6 nhóm hàng (chỉ sửa). Chứng nhận chỉ nhóm thực dưỡng (trái cây chỉ "Đặc sản vùng miền"). Không xóa được nhóm con/dịp/ảnh còn đang dùng.
- Đơn từ web: CMS tính lại giá từ CSDL, từ chối món ẩn/không có giá, khung giờ giao ≥ 120 phút, mã `NA-yyyymmdd-NNN`, email báo đơn tới `ORDER_NOTIFY_EMAIL`.

## API cho fe

| Đường dẫn | Trả về |
|---|---|
| `GET /api/public/catalog` | `{ categories, occasions, products }` đúng kiểu `CatalogData` của fe, chỉ sản phẩm đang hiện, URL ảnh tuyệt đối |
| `GET /api/public/content/<slug>` (`home-hero`, `about-page`, `policy-page`) | Nội dung trang theo kiểu fe; chưa nhập → 404 (fe dùng bản tĩnh) |
| `POST /api/public/orders` (header `x-api-key`) | `201 { code }` · `400 { error }` (câu tiếng Việt) · `401` key sai |

## Kết nối fe

1. Đặt cùng một chuỗi ngẫu nhiên (≥ 20 ký tự) cho `CMS_API_KEY` ở **cả** `be/.env` và `fe/.env.local` (lệnh tạo key ghi trong `.env.example`). Đổi key = sửa cả hai file rồi chạy lại cả hai dự án.
2. `fe/.env.local`: `CMS_URL=http://localhost:3001`, `CMS_API_KEY=<key như trên>`, `REVALIDATE_SECRET=` (trùng `be/.env`), `CLOUDINARY_CLOUD_NAME=` (trùng `be/.env`).
3. `be/.env`: `FE_URL=http://localhost:3000` và cùng `REVALIDATE_SECRET` → lưu trong admin là web cập nhật ngay.

- URL ảnh lưu cục bộ ghép từ `CMS_PUBLIC_URL`, nên host của `CMS_PUBLIC_URL` phải trùng host của `CMS_URL` bên fe (next/image chỉ cho phép host đó).
- Có `CMS_URL` thì CMS phải đang chạy khi `npm run build` ở fe. Ảnh lưu cục bộ trên CMS chạy ở localhost chỉ hiện ở `npm run dev` của fe; bản production cần Cloudinary.
- Atlas: vào Network Access cho phép IP của máy dev/server.
- **Vào admin bằng tên miền web** (`<web>/admin`, Next.js Multi-Zones): fe chuyển tiếp `/admin`, `/api/admin`, `/cms-static`, `/media` sang `CMS_URL`. CMS đặt mọi file riêng dưới `/cms-static` (`assetPrefix`, `images.path`, `public/cms-static/`) – ảnh tĩnh mới của admin để trong `public/cms-static/`. `FE_URL` phải là tên miền thật của web (CMS chỉ nhận Server Action từ host của `FE_URL` và `CMS_PUBLIC_URL`, đọc lúc build → đổi thì redeploy CMS). Dùng cách này thì đặt `CMS_PUBLIC_URL` = tên miền web.

## Nhập liệu ban đầu

```bash
cd ../fe && NEXT_PUBLIC_DEMO_REFERENCE_IMAGES=1 npx tsx scripts/export-seed.ts   # → be/seed/data.json
cd ../be && npm run seed
```
Ảnh không có giấy phép không được tải lên; món đó dùng ảnh nhóm và có cờ **Cần ảnh thật** để lọc trong admin.
