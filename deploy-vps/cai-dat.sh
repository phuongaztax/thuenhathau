#!/bin/sh
# Chạy TRÊN VPS, trong /opt/thuenhathau, sau khi đã nạp image thuenhathau-web:latest (docker load).
#   sh cai-dat.sh                              → tạo .env (lần đầu), chạy db + web + backup, chờ /api/health
#   sh cai-dat.sh quan-tri <ten-dang-nhap> ["Họ tên"]   → tạo / đặt lại mật khẩu chủ sở hữu (in mật khẩu tạm)
set -eu
cd "$(dirname "$0")"
if [ ! -f .env ]; then
  umask 077
  printf 'POSTGRES_PASSWORD=%s\n' "$(head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n')" > .env
  chmod 600 .env
  echo "Đã tạo .env (mật khẩu CSDL ngẫu nhiên)."
fi
mkdir -p backups
if [ "${1:-}" = "quan-tri" ]; then
  docker compose exec -T web node scripts/tao-quan-tri.mjs "${2:?Thiếu tên đăng nhập}" "${3:-}"
  exit 0
fi
docker compose up -d
i=0
until docker exec fct-web wget -qO- http://127.0.0.1:3000/api/health 2>/dev/null | grep -q '"ok":true'; do
  i=$((i+1))
  if [ $i -gt 30 ]; then echo "Web chưa chạy được – xem: docker logs --tail 80 fct-web"; exit 1; fi
  sleep 2
done
echo "Web đã chạy: /api/health ok"
