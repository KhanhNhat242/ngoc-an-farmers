# Tài liệu yêu cầu: Website Ngọc An Farmers Market

> Nguồn: **Phiếu DEV 91 – Ngọc An Farmers** (sale ghi). Đây là tài liệu gốc (single source of truth) của dự án.
> Mọi tính năng, nội dung, màu sắc thêm vào đều phải khớp với tài liệu này. Khi yêu cầu thay đổi, **sửa file này trước** (ghi vào mục 13 – Nhật ký thay đổi) rồi mới sửa code.

---

## 1. Thông tin phiếu

| Mục | Giá trị |
|---|---|
| STT phiếu | 91 |
| Ngày giao hồ sơ | 06/12/2026 |
| Sale phụ trách | Khánh Duy |
| Mã DN (file sale) | DN0088 |
| Tên doanh nghiệp | Ngọc An Farmers |
| Ưu tiên (GĐ chọn) | **Gấp** |
| **Hạn giao demo** | **09/12/2026** |
| Khách đồng ý xem demo | Có |
| Website hiện tại | Không có (làm mới hoàn toàn) |
| Ngôn ngữ | Tiếng Việt (chỉ một ngôn ngữ) |

**Việc dev phải điền vào phiếu (3 ô vàng + trạng thái):** Dev phụ trách · Trạng thái demo · Link demo · Trạng thái gửi sale. Chọn "Xong – chờ sale gửi" thì phiếu tự đóng.

---

## 2. Mục tiêu website

- **Mục tiêu chính: BÁN HÀNG.** Mọi trang đều phải dẫn khách tới: xem sản phẩm → thêm giỏ → đặt hàng, hoặc liên hệ Zalo/gọi.
- Giới thiệu thương hiệu "Ngọc An" với thông điệp: **người Việt được thưởng thức sản phẩm Việt chất lượng.**

---

## 3. Thương hiệu

| Mục | Nội dung |
|---|---|
| Tên hiển thị trên web | **Ngọc An Farmers Market** |
| Tên trên giấy chứng nhận hộ kinh doanh | Ngọc An Green Hub (chỉ dùng nếu cần ghi tên pháp lý, **không** đưa thông tin cá nhân trên giấy lên web) |
| Câu chữ trên logo | "Trao gửi yêu thương, đong đầy Bình An" |
| Logo | Drive: https://drive.google.com/drive/u/0/folders/1KcR7eIO72sRr4yx9ktw8tVrHlc4A_Ho- (hiện trong repo chỉ có `public/images/temp-logo.png`, là logo tạm) |
| Cẩm nang thương hiệu | File "Cẩm nang thương hiệu và truyền thông Ngọc An" (.docx) chị gửi qua Zalo. **Chứa giọng văn và nội dung thương hiệu**: phải xin sale file này, mọi câu chữ trên web theo giọng văn trong cẩm nang |

### 3.1. Sáu slogan (dùng nguyên văn, không sửa chữ)

| # | Slogan | Gợi ý đặt ở |
|---|---|---|
| 1 | "Vào Ngọc An – chạm Bình An" | Hero trang chủ / tổng thể thương hiệu |
| 2 | "Giữ trọn lễ nghi – tâm an thành kính" | Mâm lễ, cúng giỗ, vật dụng thờ cúng |
| 3 | "Gửi trọn yêu thương – thay lời muốn nói" | Hoa tươi, quà tặng, giỏ quà |
| 4 | "Tinh hoa nông sản Việt – đặc sản chuẩn OCOP – tuyển chọn tận tâm" | Nutrition / đặc sản OCOP |
| 5 | "Vị lành tự nhiên – tươi mới mỗi ngày" | Trái cây tươi, sản phẩm nhà Ngọc An |
| 6 | "Khơi nguồn sinh khí – đong đầy tài lộc" | Cây xanh phong thủy |

(Cột "Gợi ý đặt ở" là đề xuất của dev, không phải yêu cầu của khách.)

### 3.2. Điểm mạnh / khác biệt (USP)

1. **Ưu tiên hàng Việt chất lượng cao**: đặc sản OCOP, hàng xuất khẩu. Chị nói rõ **không chuyên đồ nhập khẩu**. Mong muốn "người Việt cũng được thưởng thức sản phẩm Việt chất lượng".
2. **Một chỗ có đủ**: hoa, trái cây, quà tặng, mâm lễ, cây xanh.
3. **Có sản phẩm nhà làm**: nước ép, bánh bò, yaourt.

> Hệ quả: trái cây nhập khẩu vẫn bán, nhưng **không được làm nổi bật** hơn hàng Việt. Hero, banner, sản phẩm nổi bật phải ưu tiên hàng Việt / OCOP / hàng xuất khẩu / nhà làm.

---

## 4. Khách hàng mục tiêu

1. Gia đình ở TP.HCM mua hoa, trái cây, mâm lễ cho dịp lễ, sinh nhật, cúng giỗ.
2. Người cần quà tặng, giỏ quà để biếu.
3. Người quan tâm sức khỏe, ăn eat clean, thực dưỡng.

→ Giao diện rõ ràng, chữ dễ đọc, thao tác đặt hàng ít bước, **ưu tiên mobile** (khách đặt hàng chủ yếu qua điện thoại, liên hệ qua Zalo).

---

## 5. Danh mục sản phẩm: 7 nhóm (bắt buộc đúng 7 nhóm, đúng thứ tự)

| # | Nhóm | Gồm |
|---|---|---|
| 1 | **Hoa tươi** | Hoa để bàn, sinh nhật, chúc mừng, 20/11, tốt nghiệp, khai giảng, 8/3, 14/2 |
| 2 | **Trái cây tươi** | Trái cây trong nước và nhập khẩu (hàng xuất khẩu, hữu cơ, canh tác sạch); giỏ trái cây, set trái cây sinh nhật |
| 3 | **Nutrition** | Thực phẩm thực dưỡng, eat clean, đặc sản OCOP, nông sản Việt phát thải thấp |
| 4 | **Quà tặng & mâm lễ hoa – trái cây** | Sinh nhật, cúng lễ, đám giỗ |
| 5 | **Cây xanh phong thủy** | Cây phong thủy, cây trong phòng, cây để bàn |
| 6 | **Sản phẩm nhà Ngọc An** | Nước ép, sinh tố, bowl trái cây mix hạt, bánh bò bông, bánh bò rễ tre, yaourt |
| 7 | **Nhóm khác** | Phân bón, giá thể, đất trồng, hạt giống, chậu, vật dụng thờ cúng |

Phiếu ghi "5 mục + Thêm", nhưng phần chức năng ghi rõ **"danh mục sản phẩm theo 7 nhóm"**, nên mục 6 và 7 là nhóm riêng.

---

## 6. Lọc theo dịp (occasion)

Phải lọc sản phẩm được theo dịp. Danh sách dịp tối thiểu (lấy từ phiếu):

- Sinh nhật
- Chúc mừng
- Lễ / cúng lễ
- Cúng giỗ / đám giỗ
- 20/11 (Ngày Nhà giáo Việt Nam)
- 8/3 (Quốc tế Phụ nữ)
- 14/2 (Valentine)
- Tốt nghiệp
- Khai giảng

Một sản phẩm có thể thuộc nhiều dịp. Bộ lọc theo dịp dùng được **kết hợp** với bộ lọc theo nhóm.

---

## 7. Chức năng bắt buộc

| # | Chức năng | Chi tiết / tiêu chí chấp nhận |
|---|---|---|
| F1 | **Danh mục sản phẩm 7 nhóm** | Trang danh sách có lọc theo nhóm (mục 5) |
| F2 | **Lọc theo dịp** | Theo mục 6; lọc được kết hợp với nhóm |
| F3 | **Giỏ hàng** | Thêm, bớt, xóa, đổi số lượng; giỏ còn nguyên khi tải lại trang (lưu phía client); hiện số lượng trên header |
| F4 | **Đặt hàng** | Form gồm: họ tên, SĐT, địa chỉ giao, **chọn ngày giờ giao**, **lời nhắn / nội dung thiệp**, ghi chú. Không cho chọn ngày giờ trong quá khứ. Có màn xác nhận đặt hàng |
| F5 | **Biểu tượng OCOP** | Huy hiệu OCOP **nhỏ ở góc ảnh** sản phẩm nhóm Nutrition (khách yêu cầu riêng). **Chỉ gắn cho sản phẩm đã đạt OCOP thật** (dữ liệu có cờ riêng, mặc định là không) |
| F6 | **Trang giới thiệu thương hiệu** | Câu chuyện Ngọc An, USP (mục 3.2), slogan, giọng văn theo cẩm nang |
| F7 | **Nút Zalo, nút Gọi** | Nổi cố định (floating), luôn thấy trên mobile |
| F8 | **Google Maps** | Nhúng bản đồ hoặc nút mở Google Maps (link ở mục 8) |
| F9 | **Liên kết Facebook, TikTok** | Ở footer và trang liên hệ |

### Ngoài phạm vi demo (không tự làm nếu chưa được yêu cầu)
- Thanh toán online thật (cổng thanh toán), tài khoản khách hàng, trang quản trị, đa ngôn ngữ.
- Demo đặt hàng **không thu thông tin thanh toán** (thẻ, tài khoản ngân hàng). Đơn hàng của demo chỉ cần hiện màn xác nhận và/hoặc mở Zalo kèm nội dung đơn.

---

## 8. Thông tin liên hệ & mạng xã hội

| Mục | Giá trị | Trạng thái |
|---|---|---|
| Facebook | https://www.facebook.com/share/1522FuuKesn/ | Dùng được |
| TikTok | @ngc.an.fruit.bnh → https://www.tiktok.com/@ngc.an.fruit.bnh | Dùng được |
| Google Maps | https://maps.app.goo.gl/pnTLPBGm2A9Aydju9 | Dùng được |
| SĐT / Zalo người liên hệ | 094 518 88 19 | ⚠️ Đây là số của người liên hệ. Phiếu ghi "**chưa có hotline**, cần hỏi chị". Demo dùng tạm số này cho nút Zalo/Gọi, **phải xác nhận** trước khi go-live |
| Địa chỉ | Ô "Tỉnh/TP" ghi: Số 70 đường An Mỹ – Phú Mỹ, khu phố Phú Mỹ 3, phường Bình Dương, TP. Hồ Chí Minh | ⚠️ Phần lưu ý lại ghi "**chưa có địa chỉ dạng chữ**". Chỉ hiển thị kèm cờ "cần xác nhận", phải hỏi lại sale |
| Người liên hệ | (thông tin nội bộ) | ❌ **Không** hiển thị tên người liên hệ trên web |

Toàn bộ thông tin trên phải nằm ở **một file cấu hình duy nhất** (xem RULES), không hard-code rải rác.

---

## 9. Thiết kế

### 9.1. Màu chủ đạo (khách đã duyệt)
- **Vàng cát, cam đất, nâu đất, đỏ cam.**
- **Nền tông sáng** để trái cây, hoa nổi bật (chị đã đồng ý).
- Bảng màu gợi ý (dev đề xuất, dùng làm design token, có thể tinh chỉnh nhưng không đổi tông):

| Token | Ý nghĩa | Gợi ý HEX |
|---|---|---|
| `--brand-sand` | Vàng cát | `#E9C988` |
| `--brand-terracotta` | Cam đất (trang trí, chữ ≥ 24px) | `#C8693A` |
| `--brand-terracotta-deep` | Cam đất đậm, dùng khi làm **chữ** thường | `#A9552C` (5.14:1 trên #FFFDF9, 4.85:1 trên #FBF6EE) |
| `--brand-earth` | Nâu đất | `#6B4A2F` |
| `--brand-vermilion` | Đỏ cam (CTA, nhấn) | `#B8462A` (chữ trắng trên nút 5.32:1). Bản cũ `#D9482B` chỉ đạt 4.28:1 nên đã thay |
| `--brand-cream` | Nền sáng | `#FFFDF9` / `#FBF6EE` |
| `--brand-line` | Viền trang trí | `#EFE8DC`, **không** dùng cho viền ô nhập (chỉ 1.2:1) |

**Quy tắc tương phản (WCAG AA, bắt buộc):**
- Chữ chính: nâu đất `#6B4A2F` / `#4A3221` (≥ 7:1 trên nền kem).
- Đỏ cam không dùng làm chữ cỡ thường trên nền kem (ví dụ giá tiền); giá dùng nâu đất đậm.
- Cam đất `#C8693A` chỉ cho chữ ≥ 24px hoặc mảng trang trí; chữ nhỏ dùng `terracotta-deep`.
- Vàng cát `#E9C988` chỉ làm nền; chữ trên nền vàng cát dùng nâu đất.
- Viền ô nhập trong form đặt hàng: nâu đất 1px (≥ 3:1).
- Khi có mã cam từ mockup áo đồng phục (9.2): đo lại theo cùng nguyên tắc (cam sáng cho trang trí, bản đậm cho chữ và nút) và ghi vào mục 13.

### 9.2. Phong cách
- Theo **ảnh mẫu shop chị gửi ngày 23/11** (dev chưa có, cần xin sale).
- Đồng phục **áo cam**, túi (mockup trên Drive: https://drive.google.com/drive/folders/1Mx31fa5BjDTYksy1M7O3xEwaamuk1n4x), nên lấy màu cam theo mockup này.
- Cảm giác: chợ nông sản Việt, ấm áp, tự nhiên, tươi, thành kính (vì có mảng mâm lễ / thờ cúng). Tránh lòe loẹt, tránh tông lạnh.
- Website tham khảo khách thích: **chưa có**.

**Ngôn ngữ hình ảnh (dev chốt 07/12):**
- Chính: *Nature Distilled* (nền kem, tông đất ấm, ảnh sản phẩm là điểm màu, chuyển động ease-out nhẹ) + *Conversion-Optimized* cho luồng mua (thẻ có nút "Thêm vào giỏ", giỏ, form, xác nhận). **Không** dùng màu khẩn cấp, đếm ngược, "sắp hết hàng".
- Bổ trợ: *Organic Biophilic* chỉ mượn bo góc mềm 16–24px và chất liệu từ ảnh thật, icon logo (rà soát 07/12: bỏ SVG lá/lúa rắc nền vì thành trang trí lặp). Không dùng xanh rừng, xanh trời. *Bento grid* cho 7 nhóm, khối "Sản phẩm nhà Ngọc An", USP: hàng Việt, OCOP, nhà làm có ô lớn nhất. *Micro-interactions* cho chip lọc, số giỏ hàng nảy nhẹ, tăng giảm số lượng, nút nổi Zalo/Gọi. *Accessible*: chữ ≥ 16px, vùng chạm 44px, form có label, focus rõ.
- Hai giọng: hoa, trái cây, hàng nhà làm tươi và ấm; mảng mâm lễ, cúng giỗ, thờ cúng tiết chế (nền kem trơn, nhiều nâu đất, ít hoạ tiết lá, không hiệu ứng nảy). Chung một bảng màu.
- Không dùng lớp grain/texture phủ ảnh. Huy hiệu OCOP nhỏ, nền đặc, viền trắng, không lấp lánh.
- Tránh: parallax, xem 3D, vintage/film grain, monochrome, claymorphism, khối màu chói.

### 9.3. Hình ảnh
- **Chưa có ảnh sản phẩm thật** (cửa hàng đang thiết kế, thi công). Demo dùng **ảnh minh họa có bản quyền rõ ràng** (Unsplash, Pexels, ảnh có license thương mại). Ghi nguồn từng ảnh vào `docs/IMAGE_CREDITS.md`.
- ⚠️ **Lệch hiện tại (Q9):** bản demo 07/12 đang dùng ảnh minh họa tạo bằng AI (Figma AI) vì không tải được ảnh stock. Cần sale hỏi khách có chấp nhận ảnh AI cho demo không; nếu không, thay bằng ảnh Unsplash/Pexels trước khi giao.
- Ảnh chị gửi Zalo ngày 6/12: xin sale.
- Ảnh khớp đúng sản phẩm Việt (ví dụ bánh bò, mâm ngũ quả, hoa cúc mâm lễ…), tránh ảnh mang đậm chất phương Tây khi minh họa hàng Việt.

---

## 10. Mâu thuẫn / điểm chưa rõ trong phiếu (phải hỏi sale)

| # | Vấn đề | Cách xử lý tạm cho demo |
|---|---|---|
| Q1 | Ô "Ngành" ghi **Spa / Thẩm mỹ / Làm đẹp**, sai với thực tế (cửa hàng hoa, trái cây, nông sản, quà, mâm lễ) | Làm theo sản phẩm thực tế; báo sale sửa ô Ngành |
| Q2 | Có địa chỉ ở ô Tỉnh/TP nhưng lưu ý ghi chưa có địa chỉ dạng chữ | Hiển thị kèm cờ cần xác nhận (mục 8) |
| Q3 | Chưa có hotline chính thức | Dùng tạm 094 518 88 19, cần xác nhận |
| Q4 | Sản phẩm nào đã đạt OCOP thật? | Demo: chưa có xác nhận thì `ocopCertified = false` cho tất cả, **chỉ** bật cho sản phẩm minh họa có ghi chú "mẫu", hoặc hỏi sale danh sách |
| Q5 | Thiếu file Cẩm nang thương hiệu (.docx), ảnh mẫu 23/11, ảnh Zalo 6/12, logo bản chuẩn | Xin sale; tạm dùng `temp-logo.png` |
| Q6 | Bảng giá chưa có | Giá minh họa, có dòng ghi "giá tham khảo" |
| Q7 | Giờ mở cửa, khu vực giao hàng, phí ship chưa có | Để trống/ghi "liên hệ", không bịa |
| Q8 | Link Google Maps khách gửi đang gắn với "Cửa Hàng Hạt Giống Chậu Hoa Minh Khôi, **84** An Mỹ – Phú Mỹ", trong khi logo ghi **số 70** | Bản đồ nhúng dùng tọa độ của link (11.0166992, 106.6801765), không hiện tên tiệm kia; hỏi sale vị trí ghim chính xác |
| Q9 | Demo đang dùng ảnh AI, trong khi 9.3 yêu cầu ảnh có bản quyền (stock) | Giữ ảnh AI cho bản demo nội bộ, ghi rõ trong IMAGE_CREDITS; hỏi sale khách có chấp nhận không |

---

## 11. Ghi chú kinh doanh (cho sale, không phải việc của dev)
- Chị có hỏi về **chăm sóc web và chạy quảng cáo**: sale nên gửi báo giá kèm khi gửi demo.

---

## 12. Sitemap đề xuất (dev)

| Route | Trang |
|---|---|
| `/` | Trang chủ: hero (slogan 1), 7 nhóm, lọc nhanh theo dịp, sản phẩm nổi bật (ưu tiên hàng Việt/OCOP), sản phẩm nhà Ngọc An, USP, CTA Zalo |
| `/san-pham` | Danh sách tất cả, lọc nhóm + dịp (query `?nhom=…&dip=…`) |
| `/san-pham/[slug]` | Chi tiết sản phẩm |
| `/gio-hang` | Giỏ hàng |
| `/dat-hang` | Form đặt hàng (ngày giờ giao, lời nhắn/thiệp) và màn xác nhận |
| `/gioi-thieu` | Giới thiệu thương hiệu |
| `/lien-he` | Liên hệ: Maps, Zalo, gọi, Facebook, TikTok |

Slug tiếng Việt **không dấu**, nối bằng `-`.

---

## 13. Nhật ký thay đổi yêu cầu

| Ngày | Người | Thay đổi |
|---|---|---|
| 07/12/2026 | Dev | Tạo tài liệu từ Phiếu DEV 91 |
| 07/12/2026 | Dev | Dựng demo đa trang theo brief thiết kế (hero 1 màn hình, 8 khối trang chủ, bảng định mức khoảng cách). Địa chỉ số 70 được xác nhận trên ảnh logo `main-logo.png` (vẫn chờ sale xác nhận lần cuối). Thêm Q8 (lệch địa chỉ trên Google Maps). Ảnh minh họa tạo bằng AI (docs/IMAGE_CREDITS.md). OCOP đang bật cho 2 sản phẩm mẫu (mật ong, hạt điều) để minh họa huy hiệu – phải tắt nếu chưa có xác nhận |
| 07/12/2026 | Dev | Chốt ngôn ngữ hình ảnh (9.2) và sửa tương phản (9.1): CTA `#D9482B` → `#B8462A`; thêm `--brand-terracotta-deep #A9552C` cho chữ cam; viền ô nhập dùng nâu đất; giá tiền dùng nâu đất đậm. Thêm Q9 (ảnh AI vs 9.3). Thẻ 2 sản phẩm OCOP mẫu có nhãn "Mẫu" nhìn thấy được |
| 07/12/2026 | Dev | Rà soát "AI slop": hero chỉ còn slogan, 1 câu mô tả, 2 nút, hàng icon logo, 1 ảnh (bỏ thẻ kính, vòng chữ xoay, đốm mờ, thẻ "Đặc sản chuẩn OCOP" vì OCOP chưa xác nhận); bỏ huy hiệu lúa giữa section, eyebrow lặp, số 01–07, họa tiết lá rắc trên ô; dịp chia 2 nhóm Tặng quà / Cúng lễ; khối nhà làm không lặp ảnh (cắt theo `imageFocus`); USP thành cột chữ; "Giá tham khảo" ghi 1 lần mỗi lưới (vẫn đáp ứng Q6) |
