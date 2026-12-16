# web/ — Bản web Next.js (fct.ketoan.net.vn)

Next.js 16 (App Router, JS thuần). Đăng nhập, tài khoản và API kho dữ liệu chạy trên Next. Màn hình tính thuế vẫn là **file HTML một file** ở gốc dự án, được phục vụ tại `/` kèm lớp nối `public/shim.js`. Đổi file HTML không cần sửa gì ở đây; build lại là gói mới có bản mới.

## Cấu trúc
| File | Nội dung |
|---|---|
| `app/route.js` | `/`: kiểm tra phiên rồi trả ứng dụng HTML (`lib/api.mjs` → `appPage`) |
| `app/api/[...p]/route.js` | mọi `/api/*` → `lib/api.mjs` (`api`) |
| `app/dang-nhap`, `app/doi-mat-khau`, `app/tai-khoan` | trang React (server component kiểm tra phiên bằng `lib/phien.mjs`, form là client component) |
| `app/globals.css` | giao diện chung (biến `--g`, `--grad`, `--grad2`) |
| `lib/db.mjs` | kết nối **PostgreSQL hoặc MySQL/MariaDB** theo `DATABASE_URL`; câu lệnh viết kiểu PostgreSQL, `toMy()` dịch sang MySQL ($n→?, ON CONFLICT→ON DUPLICATE KEY, ANY→IN, now()→UTC_TIMESTAMP) |
| `lib/api.mjs` | cùng quy tắc với `server/src/app.mjs` (đăng nhập, chống giả mạo `X-TNT`, kho dữ liệu, tài khoản) |
| `lib/store.mjs`, `lib/auth.mjs` | **bản sao giống hệt** `server/src/` – `node scripts/kiem-tra.mjs` báo lỗi nếu khác |
| `scripts/chep-ung-dung.mjs` | chép file HTML gốc → `data/app.html` (chạy tự động trước dev/build) |
| `scripts/dong-goi.mjs` | đóng gói `.next/standalone` → `goi-cpanel/` + `goi-cpanel.zip` để tải lên hosting |
| `scripts/tao-tk-khach.mjs` | tạo tài khoản khách hàng (kh) cho mọi doanh nghiệp: tên = MST, mật khẩu `report@`+MST (VPS: `docker exec fct-web node scripts/tao-tk-khach.mjs`) |
| `scripts/tao-quan-tri.mjs`, `scripts/nhap-du-lieu.mjs` | tạo chủ sở hữu / nhập file sao lưu (chạy được trong gói trên hosting) |
| `test/api.test.mjs` | 17 kiểm thử API trên gói đã build (PostgreSQL hoặc MySQL) |
| `test/e2e.mjs` | đầu-cuối trên Edge, so số thuế với bản Claude (chỉ PostgreSQL) |

## Lệnh
- `npm run dev` → http://localhost:3010 (cần `DATABASE_URL`)
- `npm run build && npm run dong-goi`
- `TEST_DATABASE_URL=mysql://...@127.0.0.1:3317/thuenhathau_test npm test`: chỉ dùng CSDL tên `*_test`, vì bảng bị xóa sạch
- Đưa lên hosting: `docs/trien-khai-cpanel.md`

## Quy tắc
- Sửa phân quyền: sửa `server/src/store.mjs` rồi chép sang `web/lib/store.mjs` (hoặc ngược lại), chạy kiểm thử của cả hai.
- SQL mới phải chạy được trên cả hai CSDL: dùng `CONCAT()` thay `||`, không dùng `jsonb` operator, `RETURNING`, `ILIKE`; thêm kiểm thử MySQL.
- Không commit `data/`, `.next/`, `goi-cpanel*`, mật khẩu CSDL.
