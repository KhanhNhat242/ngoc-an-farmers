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

## 8. Cách chính: GitHub build, hosting tự kéo bản build về

Gói hosting giới hạn ~100 tiến trình/luồng nên **không build Next.js trên hosting được** (lỗi `Resource temporarily unavailable (os error 11)`). Cách chạy:

1. Push nhánh `main` lên repo `ducnm2412/ngoc-an-farmers1` → workflow **Build cPanel** (`.github/workflows/build-cpanel.yml`) build CMS/web (chỉ phần có đổi) và đăng bản build lên **GitHub Releases** (tag `cpanel-be`, `cpanel-fe`). Web build sau CMS và chờ CMS chạy được.
2. Cron trên hosting chạy `deploy/server-deploy.sh auto` mỗi 5 phút: thấy bản build mới thì tải về, kiểm tra sha256, chuyển sang bản mới, restart.

Repo công khai → hosting tải bản build không cần khóa/mật khẩu. Không có bí mật nào trong bản build (biến chạy thật ở `~/.ngocan/*.env` trên hosting).

| Đường dẫn trên hosting | Là gì |
|---|---|
| `~/ngoc-an-src` | clone repo – chỉ dùng script deploy + ảnh giao diện `fe/public/images`; **không sửa tay** |
| `~/apps/cms`, `~/apps/web` | 2 app Node; `current` trỏ tới bản đang chạy trong `releases/` (giữ 3 bản) |
| `~/.ngocan/cms.env`, `~/.ngocan/web.env` | biến chạy thật (mật khẩu DB, khóa…) |
| `~/logs/ngocan-deploy.log` | nhật ký tự deploy |

### 8.1 Làm 1 lần
Trong cPanel → **Terminal**:
```bash
git clone https://github.com/ducnm2412/ngoc-an-farmers1.git ~/ngoc-an-src
bash ~/ngoc-an-src/deploy/server-deploy.sh setup
nano ~/.ngocan/cms.env     # DATABASE_URL, CLOUDINARY_*, CMS_API_KEY, REVALIDATE_SECRET, email…
nano ~/.ngocan/web.env     # CMS_API_KEY, REVALIDATE_SECRET trùng cms.env
```
`setup` tạo 2 app trong **Setup Node.js App** (CMS: root `apps/cms`, URL `cms.tenmien.vn`; web: root `apps/web`, URL `tenmien.vn`; Node 22, Production, startup `app.cjs`). Báo không tạo được → tạo tay đúng thông số đó, **không** bấm "Run NPM Install".

### 8.2 Lần đầu
1. GitHub → repo → **Actions** → **Build cPanel** → chờ job `cms` xanh (lần push đầu tự chạy; hoặc **Run workflow** → `both`).
2. Hosting: `bash ~/ngoc-an-src/deploy/server-deploy.sh deploy be` → thấy `✔ https://cms… → 200`.
3. Job `web` trên GitHub tự chạy tiếp khi CMS đã lên (chờ tối đa 20 phút) → xanh thì: `bash ~/ngoc-an-src/deploy/server-deploy.sh deploy fe`.
4. cPanel → **Cron Jobs** → mỗi 5 phút (`*/5 * * * *`): `bash $HOME/ngoc-an-src/deploy/server-deploy.sh auto`

Từ đó: `git push fork main` → ~5–10 phút sau hosting tự chạy bản mới. Xem: `tail -50 ~/logs/ngocan-deploy.log`. Đổi biến: sửa `~/.ngocan/*.env` rồi `touch ~/apps/cms/tmp/restart.txt` (hoặc `apps/web`).

### 8.3 Quay lại bản trước
```bash
cd ~/apps/web && ls releases
ln -sfn releases/<bản cũ> current && touch tmp/restart.txt
```

| Lỗi | Cách xử lý |
|---|---|
| `Chưa có bản build … trên GitHub` | Workflow chưa chạy/đang lỗi: xem tab **Actions** của repo |
| Job `web` đỏ ở bước "Chờ CMS" | CMS trên hosting chưa chạy: làm bước 8.2.2, rồi **Re-run** job |
| `⚠ … → 502/503` | `tail -30 ~/apps/cms/stderr.log` (hoặc `apps/web`); thường thiếu biến trong `~/.ngocan/*.env` |
| `sai sha256` | Tải bị đứt – chạy lại lệnh |

## 9. Database mới trên tài khoản Atlas của khách

Chép dữ liệu hiện tại (sản phẩm, nhóm, dịp, banner/Giới thiệu/Chính sách, thư viện ảnh – ảnh vẫn ở Cloudinary) sang database trống của khách. **Không** chép đơn hàng thử, tài khoản, phiên đăng nhập.

1. Khách đăng ký https://cloud.mongodb.com → tạo cluster **M0 (Free)**, nhà cung cấp AWS, vùng **Singapore (ap-southeast-1)**.
2. **Database Access** → thêm user (mật khẩu tự sinh, quyền *Read and write to any database*). **Network Access** → thêm IP hosting (lệnh `curl -s https://api.ipify.org` trong Terminal hosting) + IP máy đang chạy bước 4 (nút *Add current IP address*).
3. **Connect → Drivers** → copy chuỗi kết nối, thay `<db_password>`, thêm tên database sau `.mongodb.net/` (vd. `…mongodb.net/ngoc-an?retryWrites=true&w=majority`).
4. Trên máy dev: thêm tạm vào `be/.env` dòng `TARGET_DATABASE_URL=<chuỗi ở bước 3>` → trong `be/`: `npm run copy:db` (xem trước) → `npm run copy:db -- --apply` (chép thật). Xong **xóa dòng `TARGET_DATABASE_URL`**.
5. Hosting: `nano ~/.ngocan/cms.env` → `DATABASE_URL=<chuỗi ở bước 3>` → `touch ~/apps/cms/tmp/restart.txt`.
6. Mở `https://tenmien.vn/admin/khoi-tao` → tạo tài khoản quản trị đầu tiên (chỉ làm được khi database chưa có tài khoản nào). Tạo thêm nhân viên trong **Tài khoản**.
7. Sau khi đổi database, web cần build lại để lấy dữ liệu mới: `bash ~/ngoc-an-src/deploy/server-deploy.sh deploy fe`.
