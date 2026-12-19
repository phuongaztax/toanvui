# Toán Vui – học toán cùng Mèo Hồng

Đây là mã nguồn Next.js (App Router, TypeScript) và máy chủ PostgreSQL qua Drizzle ORM. Gói có cả giao diện, API lưu tiến độ, hình ảnh, bản in, giọng đọc và bài kiểm thử. Không có tài khoản, lịch sử học, mật khẩu hay tệp cấu hình thật từ máy chủ cũ.

## 1. Cài đặt trong Visual Studio Code

1. Giải nén toàn bộ ZIP vào thư mục bạn có quyền ghi, chẳng hạn `D:\DuAn\ToanVui`. Không chạy trực tiếp bên trong tệp nén.
2. Cài [Visual Studio Code](https://code.visualstudio.com/download), [Node.js LTS](https://nodejs.org/) (22 hoặc 24 kèm npm) và [Docker Desktop](https://www.docker.com/products/docker-desktop/). Nếu máy đã có PostgreSQL, có thể bỏ Docker và làm theo mục 2 trước khi nhấn F5.
3. Mở Docker Desktop và đợi Docker báo đang chạy. Trên Linux có thể dùng Docker Engine với Compose v2 hỗ trợ `--wait`.
4. Mở VS Code → **File → Open Folder…** → chọn đúng thư mục chứa `package.json`, `.vscode`, `src` và `public`. VS Code chỉ chạy tác vụ trong thư mục bạn tin cậy. Bạn có thể xem mã trước khi bật chế độ tin cậy.
5. Vào **Run and Debug** → chọn **Toán Vui: Chạy trên máy** → nhấn **F5** (hoặc bấm nút ▶). Lần đầu cần Internet để tải thư viện và PostgreSQL. Không cần tự tạo `.env` khi dùng Docker.
6. Nếu trình duyệt chưa tự mở, mở địa chỉ **Local** mà Terminal in ra, thường là [http://127.0.0.1:3000](http://127.0.0.1:3000). Sửa và lưu tệp trong `src` để xem thay đổi.

**Dừng:** nhấn **Shift+F5** để dừng Next.js. Nếu dùng Docker, chọn **Terminal → Run Task… → Toán Vui: Dừng PostgreSQL Docker** để dừng cả cơ sở dữ liệu. Dữ liệu trong volume vẫn được giữ. Lần sau chỉ cần mở Docker và nhấn F5.

**Cách chạy từ Terminal thay cho F5** (tại thư mục chứa `package.json`):

```sh
node scripts/prepare-local.mjs
npm run dev -- --hostname 127.0.0.1
```

Tác vụ chuẩn bị nằm trong `scripts/prepare-local.mjs` và `scripts/check-local-db.ts`. Trên bản giải nén mới, tác vụ tạo mật khẩu riêng cho PostgreSQL tại máy, lưu trong `.env`, cài các thư viện bằng npm, khởi động dịch vụ `db` trong `compose.yaml` và khởi tạo bảng cho database `toanvui` trống. Không xóa `.env` khi còn dùng dữ liệu cục bộ. Tệp này chứa mật khẩu, không gửi cho người khác, không đưa lên Git.

## 2. Dùng PostgreSQL có sẵn, không cần Docker

1. Cài Node.js như trên. Dùng pgAdmin hoặc công cụ PostgreSQL của bạn tạo một database **mới, trống**, tên `toanvui`, tại `127.0.0.1`. Tài khoản kết nối phải có quyền tạo bảng trong schema `public`.
2. Sao chép `.env.example` thành `.env` ngay cạnh `package.json`. Điền `DATABASE_URL` của database vừa tạo (thay tên đăng nhập, mật khẩu, cổng theo máy bạn). Nếu mật khẩu có ký tự đặc biệt như `@`, `#`, `:` thì phải mã hóa theo định dạng URL. Không khai báo `TOANVUI_DB_PASSWORD` khi dùng PostgreSQL riêng.
3. Nhấn F5. Tác vụ chỉ tự tạo bảng nếu database tên `toanvui` nằm trên máy, URL không có tham số và schema `public` đang trống. Nếu database đã có hai bảng cần thiết, tác vụ chỉ đọc cấu trúc.

Với URL riêng hoặc khi bạn tự thay đổi schema, cài thư viện bằng `npm ci` và chủ động chạy `npx drizzle-kit push` sau khi kiểm tra kỹ URL và sao lưu. Đọc kỹ mọi đề xuất thay đổi từ Drizzle. Không trỏ vào cơ sở dữ liệu sản xuất khi thử nghiệm.

## 3. Tìm và sửa mã

| Muốn thay đổi | Tệp hoặc thư mục |
|---|---|
| Trang chính, tiêu đề và màu sắc | `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css` |
| Trang chủ, thanh điều hướng | `src/components/explore.tsx`, `src/components/navigation.tsx` |
| Chuyển màn hình, hồ sơ, tiến độ | `src/components/math-app.tsx`, `src/components/account.tsx` |
| Bài học, trò chơi, phương pháp học | `src/lib/learning.ts`, `src/lib/questions.ts`, `src/lib/game-rounds.ts`, `src/lib/methods.ts` |
| Phiếu mầm non và IQ lớp 1 | `src/lib/worksheets.ts`, `src/lib/iq/`, các thành phần `worksheet-*` và `iq-*` trong `src/components/` |
| Mèo Hồng và hình ảnh | `public/art/`, `src/app/icon.png` |
| Âm thanh và câu đọc | `public/audio/`, `src/lib/audio.ts`, `src/lib/voice-index.json` |
| API, kết nối và cấu trúc dữ liệu | `src/app/api/`, `src/db/`, `drizzle.config.ts` |

Không thay tệp `vietnamese.mp3` riêng lẻ: vị trí từng đoạn âm thanh nằm trong `voice-index.json`. Đổi nội dung câu mà chưa tạo tệp đọc tương ứng sẽ sử dụng giọng tổng hợp của trình duyệt nếu có. Giữ mã bài và thứ tự câu ổn định để ôn đúng câu đã lưu. Giữ các ghi chú nguồn đi kèm khi sử dụng học liệu.

## 4. Kiểm tra

Mở `/api/health` tại cùng địa chỉ với ứng dụng để kiểm tra kết nối. Sau khi chuẩn bị, có thể chạy trong Terminal:

```sh
npm run lint
npx next typegen
npm run typecheck
node -r tsx/cjs --test tests/curriculum.test.ts tests/methods.test.ts tests/worksheets.test.ts tests/iq.test.ts
npm run build
```

## 5. Khi cần xử lý lỗi

- **Không thấy F5 của Toán Vui**: chọn lại **File → Open Folder…** ở thư mục có `.vscode/launch.json`. Đảm bảo trình gỡ lỗi JavaScript tích hợp của VS Code đang bật.
- **Không tìm thấy node/npm**: đóng hẳn VS Code, cài Node.js LTS và mở lại. Trên Windows, nếu PowerShell chặn `npm.ps1`, dùng Terminal kiểu Command Prompt hoặc gọi `npm.cmd`.
- **Docker chưa sẵn sàng**: bật Docker Desktop, đợi tải xong rồi nhấn F5. Cổng mặc định của database Docker là `55432` trên máy. Nếu trùng, đổi cổng ở cả `TOANVUI_DB_PORT` và `DATABASE_URL` trong `.env`.
- **Lỗi kết nối**: kiểm tra Terminal, `.env`, quyền truy cập và cổng PostgreSQL. Biến `DATABASE_URL` đặt sẵn trong hệ điều hành có thể được ưu tiên hơn `.env`.
- **Mất tiến độ khi đổi địa chỉ**: thông tin hồ sơ được lưu trong PostgreSQL và nhận diện bằng cookie của trình duyệt. Dùng cùng trình duyệt và cùng tên máy (`localhost` khác `127.0.0.1`). Bản trên máy bắt đầu với dữ liệu trống, không tự đồng bộ với trang xem trước.
