# db/ — Docker: PostgreSQL + máy chủ web + sao lưu

`docker-compose.yml` chạy 3 container (project `db`):

| Container | Việc | Cổng (chỉ trên máy này) |
|---|---|---|
| `thuenhathau-postgres` | PostgreSQL 17, CSDL `thuenhathau`, người dùng `phuong.aztax`, volume `thuenhathau-pgdata` | `127.0.0.1:5436` |
| `thuenhathau-app` | Máy chủ web (`../server`), gắn file HTML của app ở chế độ chỉ đọc | `127.0.0.1:8095` |
| `thuenhathau-backup` | `pg_dump` mỗi 24 giờ vào `../backups/postgres/`, xóa bản cũ hơn 30 ngày | — |

## Vận hành
- **Mật khẩu CSDL:** người dùng tự tạo file `db/.env` (đã có trong .gitignore) với dòng `POSTGRES_PASSWORD=...`. Claude không đọc hay ghi file này. Thiếu file thì `docker compose` báo lỗi và dừng, không chạy sai.
- **Khởi động / cập nhật:** `docker compose up -d --build` (trong `db/`). Các container tự chạy lại khi bật Docker.
- **Tạo hoặc đặt lại mật khẩu chủ sở hữu:** `docker exec -it thuenhathau-app node scripts/tao-quan-tri.mjs phuong.aztax`.
- **Đổi mật khẩu CSDL:** chạy `docker exec -it thuenhathau-postgres psql -U phuong.aztax -d thuenhathau -c "\password"`, rồi sửa `db/.env`, rồi chạy `docker compose up -d`.
- **Khôi phục một bản sao lưu:**
  1. Khôi phục thử vào CSDL tạm: `createdb` rồi `docker exec -i thuenhathau-postgres pg_restore -U phuong.aztax -d <csdl-tam> < ../backups/postgres/<file>.dump`.
  2. Kiểm tra số liệu trong CSDL tạm.
  3. Chỉ khi đúng mới thay CSDL chính.
- **Không chạy `docker compose down -v`** và không xóa volume `thuenhathau-pgdata`.
- CSDL thử `thuenhathau_test` dành cho kiểm thử: bị xóa sạch mỗi lần chạy test.
