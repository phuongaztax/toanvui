// Explicit local setup for the VS Code pre-launch task. Never run on app startup.
import { execFileSync, execSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const io = { stdio: "inherit" };

function stop(message) {
  console.error(`\nToán Vui: ${message}\n`);
  process.exit(1);
}

if (Number(process.versions.node.split(".")[0]) < 22) {
  stop("Cần Node.js 22 trở lên. Hãy cài bản LTS mới và mở lại VS Code.");
}

const hasConfig = existsSync(".env");
if (hasConfig) process.loadEnvFile(".env");
const createLocal = !hasConfig && !process.env.DATABASE_URL;
const useDocker = createLocal || Boolean(process.env.TOANVUI_DB_PASSWORD);
if (createLocal && [".env.local", ".env.development.local", ".env.development"].some((name) => existsSync(name))) {
  stop("Đã có tệp cấu hình Next.js. Khai báo DATABASE_URL trong .env để Drizzle và Next.js dùng cùng cơ sở dữ liệu.");
}
if (useDocker) {
  try {
    execFileSync("docker", ["compose", "version"], { stdio: "ignore" });
    execFileSync("docker", ["info"], { stdio: "ignore" });
  } catch {
    stop("Hãy bật Docker Desktop, đợi Docker sẵn sàng rồi thử lại. Nếu đã cài PostgreSQL riêng, xem README.md để tạo .env.");
  }
}

if (createLocal) {
  const password = randomBytes(24).toString("hex");
  const project = `toanvui-${randomBytes(5).toString("hex")}`;
  const port = 55432;
  const config = [
    `COMPOSE_PROJECT_NAME=${project}`,
    `TOANVUI_DB_PORT=${port}`,
    `TOANVUI_DB_PASSWORD=${password}`,
    `DATABASE_URL=postgresql://toanvui:${password}@127.0.0.1:${port}/toanvui`,
    "",
  ].join("\n");
  writeFileSync(".env", config, { flag: "wx", mode: 0o600 });
  process.loadEnvFile(".env");
  console.log("Đã tạo cấu hình riêng cho máy này. Giữ lại .env cho những lần chạy sau.");
}
if (!process.env.DATABASE_URL) stop("Hãy điền DATABASE_URL trong .env theo README.md.");

if (!["next/dist/bin/next", "drizzle-kit/bin.cjs", "tsx/package.json"].every((name) => existsSync(`node_modules/${name}`))) {
  console.log("Cài thư viện từ package-lock.json. Lần đầu cần kết nối Internet.");
  try {
    // No user input is passed to the shell. This also finds npm.cmd on Windows.
    execSync("npm ci --include=dev --no-audit --no-fund", io);
  } catch {
    stop("Cài thư viện chưa thành công. Kiểm tra kết nối Internet, Node.js và npm.");
  }
}

if (useDocker) {
  console.log("Mở PostgreSQL trong Docker...");
  try {
    execFileSync("docker", ["compose", "up", "-d", "--wait", "db"], io);
  } catch {
    stop("Không mở được PostgreSQL. Kiểm tra Docker Desktop và cổng trong .env. Xem README.md.");
  }
}
try {
  execFileSync(process.execPath, ["-r", "tsx/cjs", "scripts/check-local-db.ts"], io);
} catch {
  process.exit(1);
}
