# Đưa bản web lên VPS azvps (42.96.2.64) – fct.ketoan.net.vn

VPS Ubuntu 22.04, 1 CPU, 1 GB RAM (+ swap 2 GB), đã có Docker. Hiện trạng 2026-12-15: Caddy dùng chung `/opt/caddy` (container `caddy`, network host, giữ 80/443, đang phục vụ Tiếng Anh A1), CoffeePOS (8088/8089). Dự án cầu lông không còn chạy.
DNS: bản ghi A `fct` → `42.96.2.64` đã có.

**Đã cài 2026-12-15:** bước 1–5 xong, https://fct.ketoan.net.vn chạy, chủ sở hữu `phuong.aztax` đã tạo. Bản sao Caddyfile trước khi sửa: `/opt/caddy/Caddyfile.bak-20261215-*`. RAM đo trên VPS: web ~86 MB, CSDL ~36 MB.

## Cách bố trí
| Thành phần | Giá trị |
|---|---|
| Thư mục VPS | `/opt/thuenhathau/`: `docker-compose.yml`, `cai-dat.sh`, `.env` (mật khẩu CSDL, chmod 600), `backups/` |
| Container | `fct-db` (PostgreSQL 17, ≤200 MB), `fct-web` (Next.js, ≤300 MB), `fct-backup` (pg_dump hằng ngày, giữ 30 ngày) |
| Ổ dữ liệu | volume `fct-pgdata` (KHÔNG `docker compose down -v`) |
| Cổng | `127.0.0.1:8096` (chỉ trong máy, không ra Internet) |
| HTTPS | Caddy dùng chung chuyển `fct.ketoan.net.vn` → `127.0.0.1:8096` (thêm 1 khối vào `/opt/caddy/Caddyfile`) |

Đo thử trên máy: web ~41 MB, CSDL ~72 MB RAM.

## Các bước
1. **Build image trên máy** (không build trên VPS):
   `cd web && npm ci && npm run build && npm run dong-goi && docker build -t thuenhathau-web:latest .`
2. **Chép image + file cấu hình lên VPS:**
   ```
   docker save thuenhathau-web:latest | gzip | ssh root@42.96.2.64 "gunzip | docker load"
   ssh root@42.96.2.64 "mkdir -p /opt/thuenhathau"
   scp deploy-vps/docker-compose.yml deploy-vps/cai-dat.sh root@42.96.2.64:/opt/thuenhathau/
   ```
3. **Chạy:** `ssh root@42.96.2.64 "sh /opt/thuenhathau/cai-dat.sh"` → in "Web đã chạy: /api/health ok".
4. **HTTPS qua Caddy dùng chung:** sao lưu `cp /opt/caddy/Caddyfile /opt/caddy/Caddyfile.bak-$(date +%F)`, thêm vào cuối `/opt/caddy/Caddyfile`:
   ```
   # Thuế nhà thầu (FCT) – /opt/thuenhathau, container fct-web (127.0.0.1:8096)
   fct.ketoan.net.vn {
   	encode zstd gzip
   	reverse_proxy 127.0.0.1:8096
   }
   ```
   kiểm tra `docker exec caddy caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile`, rồi `docker exec caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile`. Caddy tự lấy chứng chỉ Let's Encrypt.
5. **Tài khoản chủ sở hữu:** `ssh root@42.96.2.64 "sh /opt/thuenhathau/cai-dat.sh quan-tri phuong.aztax 'Họ tên'"` → mật khẩu tạm, đăng nhập `https://fct.ketoan.net.vn` và đổi ngay.
6. **Chuyển dữ liệu từ máy (tùy chọn)**, giữ cả tài khoản và phân quyền:
   ```
   docker exec thuenhathau-postgres pg_dump -U phuong.aztax -Fc --no-owner thuenhathau > fct.dump
   scp fct.dump root@42.96.2.64:/opt/thuenhathau/
   ssh root@42.96.2.64 "cd /opt/thuenhathau && docker compose stop web && docker exec -i fct-db pg_restore -U fct -d thuenhathau --clean --if-exists --no-owner < fct.dump && docker compose start web && shred -u fct.dump"
   ```
   Xóa `fct.dump` trên máy sau khi xong (chứa dữ liệu khách hàng).

## Cập nhật bản mới
Lặp bước 1, 2 (chỉ dòng `docker save`), rồi `ssh root@42.96.2.64 "cd /opt/thuenhathau && docker compose up -d"`.

## Việc thường dùng
| Việc | Lệnh trên VPS (trong `/opt/thuenhathau`) |
|---|---|
| Trạng thái | `docker compose ps` |
| Nhật ký | `docker logs --tail 100 fct-web` |
| Sao lưu tay | `docker exec fct-db pg_dump -U fct -Fc thuenhathau > backups/tay_$(date +%F).dump` |
| Dừng / chạy | `docker compose stop` / `docker compose up -d` |
