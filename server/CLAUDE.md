# server/ — Máy chủ đăng nhập + kho dữ liệu PostgreSQL

Chạy ứng dụng HTML một file (`../phan-mem-ho-tro-khai-thue-nha-thau.html`) như web riêng có đăng nhập. File HTML **không bị sửa**: máy chủ chèn `<script src="/shim.js">` ngay sau `<head>`, và `shim.js` cung cấp `window.claude.use('db'|'user'|'downloads')` bằng API của máy chủ.

## Cấu trúc
| File | Nội dung |
|---|---|
| `src/app.mjs` | HTTP thuần: trang `/dang-nhap`, `/doi-mat-khau`, `/tai-khoan`, `/`; API `/api/login`, `/api/logout`, `/api/doi-mat-khau`, `/api/me`, `/api/db`, `/api/profiles`, `/api/users` |
| `src/auth.mjs` | Băm mật khẩu scrypt, phiên (lưu băm SHA-256 của token), chặn dò mật khẩu |
| `src/store.mjs` | Kho tài liệu `docs` (gồm `refs/{id}` Văn bản luật, `reffiles/` tệp lưu kèm; chặn nhân viên sửa kỳ đã khóa `staffLockCheck` → 409 `locked`) cùng đường dẫn với bản Claude + **phân quyền thật** + ghi lịch sử `doc_history` |
| `src/db.mjs` | Kết nối và tạo bảng (`users`, `sessions`, `docs`, `doc_history`, `login_log`) |
| `public/` | `shim.js` (lớp nối), trang đăng nhập / đổi mật khẩu / tài khoản, `chung.css`, `logo.png` + `favicon.png` (logo FCT) |
| `scripts/tao-quan-tri.mjs` | Tạo hoặc đặt lại mật khẩu chủ sở hữu (in mật khẩu tạm) |
| `scripts/nhap-du-lieu.mjs` | Nhập file sao lưu `.json` của app vào CSDL (mặc định không ghi đè) |
| `test/api.test.mjs` | Kiểm thử API (`npm test`) |
| `test/e2e.mjs` | Kiểm thử đầu-cuối trên Edge, so số thuế với bản Claude |

## Quy tắc
- `src/store.mjs`, `src/auth.mjs` có bản sao giống hệt ở `web/lib/` (bản Next.js). Sửa một nơi thì chép sang nơi kia; `node scripts/kiem-tra.mjs` báo lỗi nếu hai bản khác nhau.
- **Phân quyền nằm ở `store.mjs`**, không ở giao diện. Thêm đường dẫn dữ liệu mới vào app thì phải thêm vào `TOPS` và luật đọc/ghi, rồi viết kiểm thử.
- Không đổi đường dẫn tài liệu (`companies/{id}`, `companies/{id}/rows/{yyyy-mm}`, ...): phải khớp với app và với bản Claude.
- Mọi ghi đè hoặc xóa đều phải đi qua `writeOne` để bản cũ được lưu vào `doc_history`.
- POST API bắt buộc có `Content-Type: application/json` và `X-TNT: 1` (chống giả mạo yêu cầu).
- Kiểm thử **chỉ chạy trên CSDL tên kết thúc `_test`**, vì bảng sẽ bị xóa sạch:
  - `TEST_DATABASE_URL=postgresql://phuong.aztax:<mk>@127.0.0.1:5436/thuenhathau_test npm test`
  - `TEST_DATABASE_URL=... node test/e2e.mjs ../backups/du-lieu-may_20261215_truoc-xuat-ban.json ../scripts/thu-nghiem/out_regress_new.txt`
- Sửa file HTML: container đọc lại file khi file thay đổi, không cần build lại. Sửa `server/`: chạy `docker compose up -d --build` trong `db/`.
- Không ghi mật khẩu vào file trong dự án.
