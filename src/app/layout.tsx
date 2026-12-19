import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/nunito";
import "@fontsource-variable/baloo-2";
import "./globals.css";

export const metadata: Metadata = {
  title: "Toán Vui – Cùng bé khám phá toán tư duy",
  description: "Học toán tư duy cùng Mèo Hồng qua bài học bằng hình ảnh, trò chơi số đếm, hình dạng, so sánh và quy luật cho bé từ 3 tuổi.",
};
export const viewport: Viewport = { themeColor: "#f7faff", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="vi"><body>{children}</body></html>;
}
