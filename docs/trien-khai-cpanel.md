# Đưa bản web lên hosting cPanel (iNet) – fct.ketoan.net.vn

Bản web nằm ở thư mục `web/` (Next.js). Hosting chỉ chạy **gói đã build sẵn** (`goi-cpanel`), không build trên hosting (thiếu bộ nhớ).

## 0. Cần có
- Gói cPanel có mục **Setup Node.js App**, Node.js **≥ 20.9** (chọn 22 nếu có).
- Một CSDL **MySQL/MariaDB** (cPanel → *MySQL Databases*). Nếu gói có *PostgreSQL Databases* thì dùng cũng được.
- Tên miền `fct.ketoan.net.vn` đã trỏ về hosting (cPanel → *Domains* / *Subdomains*), có SSL (cPanel → *SSL/TLS Status* → *Run AutoSSL*).

## 1. Lấy gói chạy
Một trong hai cách:
- **Trên máy:** `cd web && npm ci && npm run build && npm run dong-goi` → file `web/goi-cpanel.zip`.
- **Từ GitHub:** tab *Actions* → lần chạy "Ban web Next.js" mới nhất → *Artifacts* → tải `goi-cpanel` (file zip).

Trong gói: `server.js` (file khởi động), `.next/`, `node_modules/`, `public/`, `data/app.html` (ứng dụng), `lib/` + `scripts/` (tạo quản trị, nhập dữ liệu), `bien-moi-truong.mau.txt`.

## 2. Tạo CSDL
cPanel → **MySQL Databases**:
1. *Create New Database*: ví dụ `taikhoan_fct`.
2. *Add New User*: ví dụ `taikhoan_fct`, mật khẩu mạnh (lưu riêng, **không** ghi vào file trong dự án).
3. *Add User To Database* → chọn **ALL PRIVILEGES**.

Chuỗi kết nối: `mysql://taikhoan_fct:MATKHAU@localhost:3306/taikhoan_fct` (mật khẩu có ký tự đặc biệt thì mã hóa URL, vd `@` → `%40`, `#` → `%23`).
Bảng tự tạo ở lần chạy đầu.

## 3. Tạo ứng dụng Node.js
cPanel → **Setup Node.js App** → *Create Application*:

| Ô | Giá trị |
|---|---|
| Node.js version | 22.x (tối thiểu 20.9) |
| Application mode | Production |
| Application root | `fct-app` (thư mục ngoài `public_html`) |
| Application URL | `fct.ketoan.net.vn` |
| Application startup file | `server.js` |

*Environment variables* (Add Variable):

| Tên | Giá trị |
|---|---|
| `DATABASE_URL` | chuỗi kết nối ở bước 2 |
| `NODE_ENV` | `production` |
| `COOKIE_SECURE` | `true` (bắt buộc chạy https) |
| `TRUST_PROXY` | `true` (lấy IP thật sau proxy của hosting, dùng cho chặn dò mật khẩu) |

Bấm **Create**. **Không** bấm "Run NPM Install" (gói đã có sẵn thư viện).

## 4. Tải gói lên
1. cPanel → **File Manager** → mở `fct-app`. Nếu có sẵn `node_modules` (liên kết do cPanel tạo) thì xóa nó.
2. *Upload* `goi-cpanel.zip` → chuột phải → *Extract* vào `fct-app` (kiểm tra `fct-app/server.js` nằm ngay trong thư mục, không lồng thêm cấp).
3. Quay lại **Setup Node.js App** → **Restart**.
4. Mở `https://fct.ketoan.net.vn/api/health` → phải thấy `{"ok":true}`.

> Nếu cPanel báo lỗi về thư mục `node_modules` ("must be a symlink / virtual environment"): đổi tên `node_modules` trong gói thành `node_modules_goi`, rồi tạo liên kết bằng Terminal: `cd ~/fct-app && rm -rf node_modules && ln -s node_modules_goi node_modules` → Restart. Tùy cấu hình của iNet; cần thử thực tế `[cần xác minh]`.

## 5. Tạo tài khoản chủ sở hữu
cPanel → **Terminal** (hoặc SSH). Dòng lệnh "source …" chép từ đầu trang Setup Node.js App:
```
source /home/TAIKHOAN/nodevenv/fct-app/22/bin/activate && cd ~/fct-app
export DATABASE_URL='mysql://taikhoan_fct:MATKHAU@localhost:3306/taikhoan_fct'
node scripts/tao-quan-tri.mjs phuong.aztax "Tên hiển thị"
```
Lệnh in mật khẩu tạm một lần → đăng nhập ở `https://fct.ketoan.net.vn/dang-nhap` và đổi mật khẩu ngay. Xong thì `unset DATABASE_URL`.

## 6. Chuyển dữ liệu từ máy sang hosting (tùy chọn)
Trong phần mềm (bản đang dùng) → *Xuất dữ liệu phần mềm* / *Tải file sao lưu* → file `.json`.
Tải file lên `fct-app` rồi trong Terminal (đã `source` và `export DATABASE_URL` như bước 5):
```
node scripts/nhap-du-lieu.mjs ten-file.json        # không ghi đè doanh nghiệp đã có
```
Xong thì **xóa file .json** khỏi hosting (chứa dữ liệu khách hàng).
Phân quyền nhân viên / khách hàng tạo lại ở trang Tài khoản + mục Phân quyền trong phần mềm.

## 7. Cập nhật phiên bản mới
Build lại gói (bước 1) → tải lên, *Extract* ghi đè vào `fct-app` → **Restart**. Dữ liệu ở CSDL, không mất khi cập nhật.
Trước khi cập nhật lớn: cPanel → *Backup* → tải bản sao CSDL (hoặc phpMyAdmin → *Export*).

## 8. Sao lưu
- cPanel → **Backup** / *JetBackup* (nếu iNet có) → sao lưu CSDL hằng ngày.
- Bảng `doc_history` giữ bản cũ của mọi tài liệu trước khi bị ghi đè hoặc xóa.
- Phần mềm vẫn có bản chụp tự động và nút tải file sao lưu như bản trên máy.
