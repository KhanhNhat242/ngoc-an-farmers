# Ngọc An Farmers Market

Repo gồm 2 dự án độc lập. Mỗi dự án có `package.json` và `node_modules` riêng.

| Thư mục | Nội dung | Công nghệ | Cổng dev |
|---|---|---|---|
| [`fe/`](fe/) | Website bán hàng | Next.js 16, React 19, antd 6, Tailwind CSS 4 | 3000 |
| [`be/`](be/) | CMS quản trị nội dung | Payload CMS 3 (Next.js), MongoDB Atlas, ảnh trên Cloudinary | 3001 |
| [`docs/`](docs/) | Yêu cầu, nguồn ảnh | – | – |

Quy tắc làm việc: [AGENTS.md](AGENTS.md). Yêu cầu: [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md).

## Chạy website (fe)

```bash
cd fe
npm install
npm run dev        # http://localhost:3000
```

## Chạy CMS (be)

```bash
cd be
cp .env.example .env   # điền DATABASE_URL (Atlas), PAYLOAD_SECRET, CLOUDINARY_*
npm install
npm run dev            # http://localhost:3001/admin
```

Lần đầu vào `/admin`, CMS yêu cầu tạo tài khoản quản trị. Dữ liệu lưu trên MongoDB Atlas (database `ngoc-an`).
