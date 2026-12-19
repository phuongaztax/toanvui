# Đưa Toán Vui lên VPS azvps (42.96.2.64) – https://math.soft-az.online

**Đã chạy từ 2026-12-19.** VPS đã nâng lên 2 GB RAM. Bản sao Caddyfile trước khi sửa: `/opt/caddy/Caddyfile.bak-20261219-230044`. RAM đo trên VPS: web ~60 MB, CSDL ~40 MB.

VPS dùng chung với Tiếng Anh A1, CoffeePOS, FCT, Payroll. Caddy dùng chung `/opt/caddy` giữ cổng 80/443. Không cài Nginx, không đụng container của dự án khác.

| Thành phần | Giá trị |
|---|---|
| Thư mục VPS | `/opt/toanvui/`: `docker-compose.yml`, `cai-dat.sh`, `khoi-tao.sql`, `.env` (mật khẩu CSDL, chmod 600) |
| Container | `toanvui-db` (PostgreSQL 16, ≤150 MB), `toanvui-web` (Next.js, ≤250 MB) |
| Dữ liệu | volume `toanvui-pgdata`. KHÔNG chạy `docker compose down -v` |
| Cổng | `127.0.0.1:8097` (chỉ trong máy) |
| HTTPS | Caddy chuyển `math.soft-az.online` → `127.0.0.1:8097` |
| SSH | `ssh -i ~/.ssh/payroll_deploy root@42.96.2.64` |

## Lần đầu
1. Build image trên máy (không build trên VPS, chỉ có 1 GB RAM): `docker build -t toanvui-web:latest .`
2. Chép lên VPS:
   ```
   docker save toanvui-web:latest | gzip | ssh root@42.96.2.64 "gunzip | docker load"
   ssh root@42.96.2.64 "mkdir -p /opt/toanvui"
   scp deploy/docker-compose.yml deploy/cai-dat.sh deploy/khoi-tao.sql root@42.96.2.64:/opt/toanvui/
   ssh root@42.96.2.64 "sh /opt/toanvui/cai-dat.sh"
   ```
   Bảng `learners`, `attempts` được tạo tự động từ `khoi-tao.sql` khi volume còn trống.
3. HTTPS: sao lưu `/opt/caddy/Caddyfile`, thêm vào cuối:
   ```
   # Toán Vui – /opt/toanvui, container toanvui-web (127.0.0.1:8097)
   math.soft-az.online {
   	encode zstd gzip
   	reverse_proxy 127.0.0.1:8097
   }
   ```
   rồi `docker exec caddy caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile` và `docker exec caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile`.

## Cập nhật bản mới
Lặp bước 1 và dòng `docker save` ở bước 2, rồi `ssh root@42.96.2.64 "cd /opt/toanvui && docker compose up -d"`.

Đổi schema (`src/db/schema.ts`): tạo SQL bằng `npx drizzle-kit generate`, đọc kỹ rồi chạy tay trên VPS: `docker exec -i toanvui-db psql -U toanvui -d toanvui < file.sql` (sao lưu trước).

## Việc thường dùng (trong `/opt/toanvui`)
| Việc | Lệnh |
|---|---|
| Trạng thái | `docker compose ps` |
| Nhật ký | `docker logs --tail 100 toanvui-web` |
| Sao lưu | `docker exec toanvui-db pg_dump -U toanvui -Fc toanvui > toanvui_$(date +%F).dump` |
