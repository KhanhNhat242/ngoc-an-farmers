# Hướng dẫn cài biến môi trường (.env)

Repo có 2 dự án, mỗi dự án một file biến môi trường riêng:

| Dự án | File | Mẫu để chép | Cổng chạy máy |
|---|---|---|---|
| `be/` – CMS quản trị | `be/.env` | `be/.env.example` | 3001 |
| `fe/` – website bán hàng | `fe/.env.local` | `fe/.env.example` | 3000 |

> **Không commit** `be/.env`, `fe/.env.local` (đã có trong `.gitignore`). Không gửi các giá trị bí mật qua chat công khai.

## 1. Tạo file

```bash
cd be && cp .env.example .env
cd ../fe && cp .env.example .env.local
```

Rồi điền theo các mục bên dưới.

## 2. Các biến phải TRÙNG nhau giữa be và fe

| Biến | `be/.env` | `fe/.env.local` | Dùng để |
|---|---|---|---|
| `CMS_API_KEY` | ✓ | ✓ | Web gửi đơn vào CMS (`POST /api/public/orders`, header `x-api-key`) |
| `REVALIDATE_SECRET` | ✓ | ✓ | CMS báo web làm mới dữ liệu ngay khi sửa |
| `CLOUDINARY_CLOUD_NAME` | ✓ | ✓ | be tải ảnh lên Cloudinary; fe chỉ cho `next/image` tải ảnh từ tài khoản này |

Tạo `CMS_API_KEY` và `REVALIDATE_SECRET` (chạy 2 lần, mỗi biến một giá trị khác nhau):

```bash
node -e "console.log('na_'+require('crypto').randomBytes(24).toString('hex'))"
```

`CMS_API_KEY` phải dài ít nhất 20 ký tự.

## 3. `be/.env` – CMS

### 3.1 Cơ sở dữ liệu (bắt buộc)

| Biến | Ví dụ | Ghi chú |
|---|---|---|
| `DATABASE_URL` | `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/ngoc-an?retryWrites=true&w=majority` | MongoDB Atlas → Database → **Connect** → Drivers. Tên database (`ngoc-an`) đặt sau dấu `/` |
| `MONGODB_DB` | `ngoc-an` | Tùy chọn – chỉ đặt khi muốn dùng database khác tên trong chuỗi |

Trên Atlas, vào **Network Access** cho phép IP máy đang chạy (khi deploy Vercel: `0.0.0.0/0`). Mật khẩu có ký tự đặc biệt (`@ : / ?`) thì phải mã hóa URL (vd. `@` → `%40`).

### 3.2 Ảnh – Cloudinary (nên có)

| Biến | Ghi chú |
|---|---|
| `CLOUDINARY_CLOUD_NAME` | Cloudinary Dashboard → Settings → API Keys |
| `CLOUDINARY_API_KEY` | |
| `CLOUDINARY_API_SECRET` | Bí mật |
| `CLOUDINARY_FOLDER` | Thư mục chứa ảnh, mặc định `ngoc-an` |
| `MEDIA_DIR` | Tùy chọn – nơi lưu ảnh khi **không** dùng Cloudinary, mặc định `be/media` |

Để trống `CLOUDINARY_CLOUD_NAME` → ảnh lưu ở máy (`be/media/`, phục vụ qua `/media/…`). Cách này không dùng được trên Vercel (ổ đĩa không lưu lâu dài).

> Chạy thử với database tạm thì để trống cả `CLOUDINARY_*` **trước khi** `npm run seed`, nếu không seed sẽ tải ảnh lên tài khoản Cloudinary thật.

### 3.3 Địa chỉ

| Biến | Chạy máy | Khi deploy | Ghi chú |
|---|---|---|---|
| `CMS_PUBLIC_URL` | `http://localhost:3001` | `https://<tên miền CMS>` | Link trong email, URL ảnh lưu cục bộ. Bắt đầu bằng `https://` thì cookie đăng nhập bật `Secure` |
| `FE_URL` | `http://localhost:3000` | `https://<tên miền web>` | CMS gọi web để làm mới cache; nút "Xem trên web", sửa trực tiếp trên giao diện (Banner/Giới thiệu/Chính sách) |

### 3.4 Email báo đơn mới

| Biến | Ghi chú |
|---|---|
| `EMAIL_PROVIDER` | `smtp`, `resend`, hoặc để trống (chỉ ghi nội dung email ra console) |
| `EMAIL_FROM` | Địa chỉ gửi |
| `EMAIL_FROM_NAME` | Tên người gửi, mặc định `Ngọc An Farmers Market` |
| `ORDER_NOTIFY_EMAIL` | Địa chỉ nhận báo đơn, nhiều địa chỉ cách nhau dấu phẩy |

**Cách 1 – Gmail (`EMAIL_PROVIDER=smtp`):**

| Biến | Giá trị |
|---|---|
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `465` |
| `SMTP_USER` | Địa chỉ Gmail |
| `SMTP_PASS` | **App Password** 16 ký tự (Google Account → Security → bật xác minh 2 bước → App passwords), không phải mật khẩu Gmail |

`EMAIL_FROM` đặt trùng `SMTP_USER`.

**Cách 2 – Resend (`EMAIL_PROVIDER=resend`):** điền `RESEND_API_KEY`; `EMAIL_FROM` phải thuộc tên miền đã xác thực trên Resend.

### 3.5 Kết nối web

| Biến | Ghi chú |
|---|---|
| `CMS_API_KEY` | Xem mục 2. Bỏ trống → web không gửi được đơn vào CMS |
| `REVALIDATE_SECRET` | Xem mục 2 |

### 3.6 Nút "Đăng nhập nhanh" (chỉ dùng khi demo)

| Biến | Ghi chú |
|---|---|
| `DEV_LOGIN_EMAIL`, `DEV_LOGIN_PASSWORD` | Email + mật khẩu một tài khoản **đã có**. Để trống → không hiện nút |
| `QUICK_LOGIN_IN_PRODUCTION` | `1` → hiện nút cả trên bản build (Vercel). Mặc định chỉ hiện khi `npm run dev` |

> Ai mở trang đăng nhập cũng bấm được nút này. **Xóa 3 biến này trước khi chạy thật.**

## 4. `fe/.env.local` – Website

| Biến | Chạy máy | Ghi chú |
|---|---|---|
| `CMS_URL` | `http://localhost:3001` | Địa chỉ CMS. **Để trống** → web dùng dữ liệu tĩnh trong `fe/data/`, `fe/config/` (chạy demo không cần CMS). Có giá trị thì CMS phải đang chạy khi `npm run build` |
| `CMS_API_KEY` | | Trùng `be/.env`. Bỏ trống → khách chỉ gửi đơn được qua Zalo |
| `REVALIDATE_SECRET` | | Trùng `be/.env` |
| `CLOUDINARY_CLOUD_NAME` | | Trùng `be/.env` |
| `NEXT_PUBLIC_SITE_URL` | (để trống) | Tên miền thật của web, dùng cho sitemap, canonical, SEO. Trống thì trên Vercel dùng tên miền production của project, chạy máy dùng localhost. TODO(xac-nhan): đặt khi go-live |
| `NEXT_PUBLIC_DEMO_REFERENCE_IMAGES` | (để trống) | `1` → bật ảnh tham khảo của shop khác. **Chỉ** dùng khi trình chiếu demo nội bộ, cấm bật trên web công khai |

Biến `NEXT_PUBLIC_*` được gắn vào lúc build → đổi giá trị thì phải build/deploy lại.

## 5. Chạy lần đầu

```bash
# 1. CMS
cd be
npm install
npm run seed        # nạp 6 nhóm, dịp, sản phẩm, nội dung trang vào database
npm run dev         # http://localhost:3001/admin
```

Lần đầu mở `http://localhost:3001/admin/khoi-tao` để tạo tài khoản admin (chỉ mở được khi database chưa có tài khoản nào).

```bash
# 2. Website (terminal khác)
cd fe
npm install
npm run dev         # http://localhost:3000
```

Kiểm tra nhanh:
- Web hiện sản phẩm từ CMS: sửa giá một món trong admin → tải lại trang sản phẩm thấy giá mới (cần `REVALIDATE_SECRET` + `FE_URL` đúng).
- Đặt thử một đơn trên web → đơn hiện ở Admin → Đơn hàng (cần `CMS_API_KEY` trùng nhau); email báo đơn tới `ORDER_NOTIFY_EMAIL` (hoặc in ra console nếu `EMAIL_PROVIDER` trống).

## 6. Deploy Vercel

Mỗi dự án là một project Vercel riêng (Root Directory: `be` hoặc `fe`). Vào **Settings → Environment Variables**, nhập đúng các biến như trên rồi **Redeploy**:

- `be`: `CMS_PUBLIC_URL` = tên miền CMS, `FE_URL` = tên miền web.
- `fe`: `CMS_URL` = tên miền CMS (CMS phải deploy xong trước, vì fe đọc dữ liệu khi build).
- Atlas Network Access cho phép `0.0.0.0/0`.
- Cả hai đã đặt vùng chạy Singapore (`vercel.json`: `sin1`) cạnh database.

> Chạy trên hosting cPanel thay vì Vercel: xem [DEPLOY_CPANEL.md](DEPLOY_CPANEL.md).

## 7. Lỗi thường gặp

| Hiện tượng | Kiểm tra |
|---|---|
| Web báo không gửi được đơn, chỉ cho gửi Zalo | `CMS_API_KEY` hai bên chưa trùng hoặc trống; CMS không chạy |
| Sửa trong admin mà web không đổi | `REVALIDATE_SECRET` chưa trùng; `FE_URL` sai |
| Ảnh sản phẩm không hiện trên web | `CLOUDINARY_CLOUD_NAME` ở fe chưa trùng be |
| CMS báo lỗi kết nối database | `DATABASE_URL` sai; IP chưa được cho phép trên Atlas; mật khẩu có ký tự đặc biệt chưa mã hóa |
| Không nhận được email đơn | `EMAIL_PROVIDER` trống; Gmail dùng mật khẩu thường thay vì App Password |
| Đăng nhập trên tên miền https bị đăng xuất liên tục | `CMS_PUBLIC_URL` chưa đúng tên miền https |
