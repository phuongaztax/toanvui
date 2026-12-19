import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Gói gọn để chạy trong Docker trên VPS (xem deploy/HUONG-DAN.md).
  output: "standalone",
};

export default nextConfig;
