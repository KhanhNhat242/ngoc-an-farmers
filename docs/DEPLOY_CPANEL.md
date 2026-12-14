# Đưa web + CMS lên hosting cPanel

Dùng khi chạy trên hosting cPanel có mục **Setup Node.js App** (CloudLinux/Passenger) thay cho Vercel. Gói đã thử: 4 GB RAM, 100 tiến trình – dư cho cả 2 ứng dụng.

## 0. Sơ đồ

| Địa chỉ | Chạy | Thư mục ứng dụng trên hosting (gợi ý) |
|---|---|---|
| `https://tenmien.vn` | Web bán hàng (`fe/`) | `apps/web` |
| `https://cms.tenmien.vn` | CMS (`be/`) | `apps/cms` |
| `https://tenmien.vn/admin` | Trang quản trị – web tự chuyển tiếp sang CMS (Multi-Zones), khách dùng địa chỉ này | – |

Thay `tenmien.vn` bằng tên miền thật trong mọi bước dưới đây.

**Dữ liệu ở MongoDB Atlas, ảnh ở Cloudinary** (khách chốt 14/12) – hosting chỉ chạy code.

**Cách chính: mục 8** – SSH vào hosting, clone repo GitHub, hosting tự build + chạy, cron tự deploy khi có commit mới. Mục 2–6 là cách dự phòng (build trên máy, tải file zip lên).

Cách dự phòng: **build trên máy, không build trên hosting.** Lệnh `npm run pack:cpanel` tạo sẵn gói chạy độc lập (Next `output: 'standalone'`): đã gồm đúng phần thư viện cần thiết (kể cả thư viện ảnh sharp bản Linux), không chứa file `.env`, không cần "Run NPM Install" trên hosting.

## 1. Chuẩn bị (làm 1 lần)

1. **Tên miền con cho CMS**: cPanel → **Miền** (Domains) → tạo `cms.tenmien.vn`.
2. (Bỏ – ảnh vẫn ở Cloudinary.)
3. **MongoDB Atlas → Network Access**: cho phép IP của hosting (cột phải cPanel, dòng "Shared IP Address"/"Địa chỉ IP"), hoặc `0.0.0.0/0` nếu đang để vậy.
4. **SSL**: cPanel → **SSL/TLS Status** → chọn `tenmien.vn`, `www.tenmien.vn`, `cms.tenmien.vn` → **Run AutoSSL**.
5. **DNS**: nếu tên miền đang trỏ sang Vercel, trả bản ghi A của `tenmien.vn` / `www` / `cms` về IP hosting (cPanel → **Zone Editor**). Không sửa bản ghi MX/mail.

## 2. Biến dùng lúc build (trên máy, làm 1 lần)

Một số biến được "đóng băng" vào bản build nên phải là tên miền thật ngay khi build. Tạo 2 file (đã được `.gitignore`, không commit):

`be/.env.production.local`
```
FE_URL=https://tenmien.vn
CMS_PUBLIC_URL=https://tenmien.vn
```

`fe/.env.production.local`
```
CMS_URL=https://cms.tenmien.vn
NEXT_PUBLIC_SITE_URL=https://tenmien.vn
```

Các biến khác lúc build lấy từ `be/.env`, `fe/.env.local` như khi chạy máy.

## 3. CMS (làm trước – web cần CMS chạy được khi build)

1. Trên máy: `cd be` → `npm run pack:cpanel` → có `deploy/out/be.zip` (~20 MB).
2. cPanel → **Setup Node.js App** → **Create Application**:
   - Node.js version: **22** (tối thiểu 20.9)
   - Application mode: **Production**
   - Application root: `apps/cms`
   - Application URL: `cms.tenmien.vn`
   - Application startup file: `app.cjs`
3. Ở mục **Environment variables** của ứng dụng, thêm **toàn bộ** biến của `be/.env` (xem `docs/ENV_SETUP.md` mục 3), với giá trị bản thật:
   `DATABASE_URL`, `CLOUDINARY_*`, `EMAIL_*`/`SMTP_*`, `ORDER_NOTIFY_EMAIL`, `CMS_API_KEY`, `REVALIDATE_SECRET`, `FE_URL=https://tenmien.vn`, `CMS_PUBLIC_URL=https://tenmien.vn`.
   **Không** thêm `DEV_LOGIN_*`, `QUICK_LOGIN_IN_PRODUCTION`. Bấm **Save**.
4. **File Manager** → vào `apps/cms` → xóa các file mẫu cPanel tạo sẵn (vd. `app.js`, thư mục `public`) → **Upload** `be.zip` → chuột phải → **Extract** vào `apps/cms`.
5. Quay lại **Setup Node.js App** → **Restart**. Không bấm "Run NPM Install".
6. Mở `https://cms.tenmien.vn/admin/dang-nhap` → thấy trang đăng nhập là xong.

## 3A. (Không dùng) Chuyển ảnh từ Cloudinary về hosting

> Khách chốt 14/12 giữ ảnh trên Cloudinary → **không làm mục này**. Giữ lại phòng khi sau này muốn chuyển.

Dữ liệu vẫn ở MongoDB Atlas; sản phẩm/nhóm/nội dung chỉ lưu **mã ảnh**, địa chỉ ảnh nằm trong bảng thư viện ảnh (`media`) → chỉ cần đổi bảng đó.

1. Trên máy: `cd be` → `npm run migrate:anh-ve-hosting -- --out ../deploy/out/media` → tải mọi ảnh về `deploy/out/media/` (chưa sửa CSDL, chạy lại bao nhiêu lần cũng được).
2. Nén thư mục đó (chuột phải → Send to → Compressed (zipped) folder, hoặc nén **các file bên trong**), tải lên hosting và giải nén vào `/home/<user>/media/` – các file `.webp/.jpg` phải nằm thẳng trong `media/`, không lồng thêm thư mục.
3. **Lúc chuyển hẳn sang hosting** (CMS + web trên hosting đã chạy, DNS đã trỏ về hosting): chạy lại bước 1 để lấy ảnh mới thêm (nếu có) + tải lên, rồi
   `npm run migrate:anh-ve-hosting -- --out ../deploy/out/media --apply` → đổi bản ghi ảnh sang ảnh cục bộ.
   ⚠ Từ lúc này bản trên Vercel (nếu còn chạy) sẽ mất ảnh, vì ảnh chỉ còn trên hosting. Ảnh gốc trên Cloudinary không bị xóa (muốn quay lại thì liên hệ dev).
4. Admin → **Thư viện ảnh**: ảnh hiện đủ; web: ảnh sản phẩm hiện đủ.

Ảnh tải lên sau này tự lưu vào `/home/<user>/media`. Sao lưu: cPanel → **Backup** (bản sao thư mục nhà gồm cả `media`), nên tải về định kỳ.

## 4. Web

1. Trên máy: `cd fe` → `npm run pack:cpanel` → có `deploy/out/fe.zip` (~60 MB) và `deploy/out/fe-images.zip` (~210 MB, ảnh trong `public/images`).
2. **Create Application**: Node 22, Production, root `apps/web`, URL `tenmien.vn`, startup file `app.cjs`.
3. Environment variables: `CMS_URL=https://cms.tenmien.vn`, `CMS_API_KEY`, `REVALIDATE_SECRET` (trùng CMS), `NEXT_PUBLIC_SITE_URL=https://tenmien.vn`. Save.
4. File Manager → `apps/web` → xóa file mẫu → upload + Extract **`fe.zip`** rồi **`fe-images.zip`** (cùng thư mục `apps/web`; ảnh tự vào `public/images`). File lớn: nếu File Manager báo quá giới hạn, tải bằng FTP (cPanel → **Tài Khoản FTP**, dùng FileZilla).
5. **Restart** ứng dụng web.
6. Kiểm tra: `https://tenmien.vn` (web), `https://tenmien.vn/admin` (đăng nhập quản trị), đặt thử 1 đơn → đơn hiện trong admin, sửa giá 1 sản phẩm → web đổi theo.

## 5. Tối ưu sau khi chạy

### 5.1 Giữ ứng dụng luôn "thức" (tránh lần mở đầu chậm)
Passenger tắt ứng dụng sau vài phút không có người vào; lần mở kế tiếp phải khởi động lại (vài giây). cPanel → **Cron Jobs** → thêm, chạy **mỗi 5 phút** (`*/5 * * * *`):
```
curl -fsS -o /dev/null https://tenmien.vn/ ; curl -fsS -o /dev/null https://cms.tenmien.vn/admin/dang-nhap
```

### 5.2 Chỉ chạy 1 tiến trình cho web
Web lưu bộ nhớ đệm (danh mục, trang) trong từng tiến trình. Nếu Passenger mở nhiều tiến trình, lệnh "làm mới" từ CMS chỉ tới 1 tiến trình → có lúc web còn hiện giá cũ. Với 1 cửa hàng, 1 tiến trình là đủ. Thêm vào **đầu** file `.htaccess` trong thư mục gốc của tên miền web (thường `public_html`; cPanel đã ghi sẵn các dòng `PassengerAppRoot`… ở đó):
```
PassengerMinInstances 1
PassengerMaxInstancesPerApp 1
```
Nếu sau khi lưu web báo lỗi 500 (hosting không cho dùng lệnh này) → xóa 2 dòng đó; khi đó giá mới có thể chậm vài phút mới hiện đủ.

## 6. Cập nhật phiên bản mới

Đã cài mục 8 → chỉ cần `git push fork main`, không làm tay các bước dưới.

1. `git pull` → `cd be && npm run pack:cpanel` (nếu CMS có đổi) → `cd fe && npm run pack:cpanel`.
2. File Manager: trong thư mục ứng dụng xóa thư mục `.next` cũ (bật "Show Hidden Files" trong Settings của File Manager), upload + Extract gói mới (ghi đè).
   - Web: **không xóa** `public/images`; chỉ tải lại `fe-images.zip` khi có thêm/sửa ảnh trong `fe/public/images`.
3. **Restart** ứng dụng. Cập nhật CMS trước, web sau.

## 7. Lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| "Incomplete response" / 503 | Xem `stderr.log` trong thư mục ứng dụng (hoặc cPanel → Lỗi). Thường do thiếu biến môi trường hoặc sai Node version (cần ≥ 20.9) |
| Build web báo `fetch failed` | CMS chưa chạy được ở `CMS_URL` – làm xong mục 3 trước |
| `/admin` trên web báo 404/502 | `CMS_URL` trong `fe/.env.production.local` sai lúc build → sửa rồi đóng gói lại web |
| Đăng nhập admin xong bị đẩy ra lại | `CMS_PUBLIC_URL`/`FE_URL` không phải `https://tenmien.vn`, hoặc chưa có SSL |
| Lưu trong admin báo lỗi "Failed to find Server Action" | Vừa cập nhật phiên bản – tải lại trang (F5) |
| Ảnh sản phẩm không hiện | Mở thử `https://tenmien.vn/media/<tên file>`: 404 → file chưa nằm thẳng trong `/home/<user>/media` hoặc `MEDIA_DIR` sai; ảnh giao diện thiếu → giải nén lại `fe-images.zip`; `NEXT_PUBLIC_SITE_URL` trong `fe/.env.production.local` phải đúng tên miền lúc build |
| Tải ảnh lên trong admin báo lỗi | Thư mục `MEDIA_DIR` chưa có hoặc không ghi được; ổ đĩa hosting đầy (cPanel → Disk Usage) |
| Sửa trong admin mà web không đổi | `REVALIDATE_SECRET` không trùng; `FE_URL` sai; xem mục 5.2 |

## 8. Cách chính: SSH + git – hosting tự build, tự deploy

Hosting kéo code từ GitHub (`ducnm2412/ngoc-an-farmers1`, nhánh `main`), tự build rồi chạy bằng `deploy/server-deploy.sh`. Cập nhật sau này: chỉ cần `git push fork main` – cron trên hosting thấy commit mới sẽ tự build lại phần có đổi (CMS và/hoặc web). Làm xong mục 1 (tên miền con, DNS, SSL) trước.

Bố cục trên hosting (`<user>` = tên tài khoản cPanel):

| Đường dẫn | Là gì |
|---|---|
| `~/ngoc-an-src` | mã nguồn clone từ GitHub – **không sửa tay** (mỗi lần deploy bị đặt lại theo GitHub) |
| `~/apps/cms`, `~/apps/web` | thư mục 2 app Node; `current` trỏ tới bản build đang chạy trong `releases/` (giữ 3 bản) |
| `~/.ngocan/cms.env`, `~/.ngocan/web.env` | biến chạy thật (mật khẩu DB, khóa…) – chỉ nằm trên hosting |
| `~/logs/ngocan-deploy.log` | nhật ký các lần tự deploy |

### 8.1 Mở Terminal
cPanel → **Terminal** (mục Advanced), hoặc từ máy: `ssh <user>@host36.vpshosting.vn` (cổng 22; cần bật SSH Access).

### 8.2 Clone + tạo app (1 lần)
```bash
git clone https://github.com/ducnm2412/ngoc-an-farmers1.git ~/ngoc-an-src
bash ~/ngoc-an-src/deploy/server-deploy.sh setup
```
`setup` tạo 2 app trong **Setup Node.js App** (CMS: root `apps/cms`, URL `cms.tenmien.vn`; web: root `apps/web`, URL `tenmien.vn`; Node 22, Production, startup `app.cjs`) và 2 file biến mẫu. Nếu báo không tạo được bằng lệnh → tạo tay đúng các thông số đó trong cPanel, **không** bấm "Run NPM Install".

### 8.3 Điền biến chạy thật (1 lần)
```bash
nano ~/.ngocan/cms.env
```
Điền giá trị như trong `be/.env` trên máy dev (`DATABASE_URL`, `CLOUDINARY_*`, `CMS_API_KEY`, `REVALIDATE_SECRET`, email…). Lưu: `Ctrl+O`, `Enter`, thoát: `Ctrl+X`. Rồi `nano ~/.ngocan/web.env`: `CMS_API_KEY`, `REVALIDATE_SECRET` trùng với CMS. Không điền `DEV_LOGIN_*`. Đổi biến sau này: sửa file rồi `touch ~/apps/cms/tmp/restart.txt` (hoặc `apps/web`).

### 8.4 Deploy lần đầu
```bash
bash ~/ngoc-an-src/deploy/server-deploy.sh deploy
```
Build CMS rồi web (~10–20 phút lần đầu). Cuối mỗi phần in `✔ https://… → 200` là chạy được.

### 8.5 Tự deploy khi có commit mới
cPanel → **Cron Jobs** → thêm, mỗi 5 phút (`*/5 * * * *`):
```
bash $HOME/ngoc-an-src/deploy/server-deploy.sh auto
```
Mỗi 5 phút hosting hỏi GitHub; có commit mới thì build lại phần có đổi (`be/`, `fe/`, `deploy/`). Xem kết quả: `tail -50 ~/logs/ngocan-deploy.log`. Deploy tay bất cứ lúc nào: `… server-deploy.sh deploy be` (hoặc `fe`, `all`) – vd. sau khi sửa nhiều sản phẩm muốn build lại trang web.

### 8.6 Quay lại bản trước
```bash
cd ~/apps/web && ls releases            # xem các bản
ln -sfn releases/<bản cũ> current && touch tmp/restart.txt
```

| Lỗi | Cách xử lý |
|---|---|
| `Không thấy Node 22` | Hosting chỉ có bản khác: chạy với `NODE_MAJOR=20 bash …` (cần ≥ 20.9) |
| Build bị dừng giữa chừng / `Killed` | Hết RAM của gói lúc build: chạy lại `deploy fe` vào giờ vắng; vẫn lỗi → báo dev |
| `⚠ … → 502/503` | Xem `~/apps/cms/stderr.log` hoặc `~/apps/web/stderr.log`; thường do thiếu biến trong `~/.ngocan/*.env` |
| Web build lỗi `fetch failed` | CMS chưa chạy hoặc `cms.tenmien.vn` chưa có SSL – chạy `deploy be` trước |
| `Đang có lần deploy khác chạy` | Chờ lần trước xong (cron và chạy tay trùng giờ) |

## 9. Database mới trên tài khoản Atlas của khách

Chép dữ liệu hiện tại (sản phẩm, nhóm, dịp, banner/Giới thiệu/Chính sách, thư viện ảnh – ảnh vẫn ở Cloudinary) sang database trống của khách. **Không** chép đơn hàng thử, tài khoản, phiên đăng nhập.

1. Khách đăng ký https://cloud.mongodb.com → tạo cluster **M0 (Free)**, nhà cung cấp AWS, vùng **Singapore (ap-southeast-1)**.
2. **Database Access** → thêm user (mật khẩu tự sinh, quyền *Read and write to any database*). **Network Access** → thêm IP hosting (lệnh `curl -s https://api.ipify.org` trong Terminal hosting) + IP máy đang chạy bước 4 (nút *Add current IP address*).
3. **Connect → Drivers** → copy chuỗi kết nối, thay `<db_password>`, thêm tên database sau `.mongodb.net/` (vd. `…mongodb.net/ngoc-an?retryWrites=true&w=majority`).
4. Trên máy dev: thêm tạm vào `be/.env` dòng `TARGET_DATABASE_URL=<chuỗi ở bước 3>` → trong `be/`: `npm run copy:db` (xem trước) → `npm run copy:db -- --apply` (chép thật). Xong **xóa dòng `TARGET_DATABASE_URL`**.
5. Hosting: `nano ~/.ngocan/cms.env` → `DATABASE_URL=<chuỗi ở bước 3>` → `touch ~/apps/cms/tmp/restart.txt`.
6. Mở `https://tenmien.vn/admin/khoi-tao` → tạo tài khoản quản trị đầu tiên (chỉ làm được khi database chưa có tài khoản nào). Tạo thêm nhân viên trong **Tài khoản**.
7. Sau khi đổi database, web cần build lại để lấy dữ liệu mới: `bash ~/ngoc-an-src/deploy/server-deploy.sh deploy fe`.
