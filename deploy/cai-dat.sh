#!/bin/sh
# Chạy TRÊN VPS, trong /opt/toanvui, sau khi đã nạp image toanvui-web:latest (docker load).
#   sh cai-dat.sh   → tạo .env (lần đầu), chạy db + web, chờ /api/health
set -eu
cd "$(dirname "$0")"
if [ ! -f .env ]; then
  umask 077
  printf 'POSTGRES_PASSWORD=%s\n' "$(head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n')" > .env
  chmod 600 .env
  echo "Đã tạo .env (mật khẩu CSDL ngẫu nhiên)."
fi
docker compose up -d
i=0
until docker exec toanvui-web wget -qO- http://127.0.0.1:3000/api/health 2>/dev/null | grep -q '"ok":true'; do
  i=$((i+1))
  if [ $i -gt 30 ]; then echo "Web chưa chạy được – xem: docker logs --tail 80 toanvui-web"; exit 1; fi
  sleep 2
done
echo "Web đã chạy: /api/health ok"
