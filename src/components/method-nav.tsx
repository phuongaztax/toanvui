import { ChevronRight } from "lucide-react";
import { IQIcon } from "./iq-library";
import { SheetIcon } from "./worksheets";
import { methodViews, type MethodView } from "@/lib/methods";
import { Art, type Navigate } from "./shared";

const labels: Record<MethodView, [string, string, string]> = {
  "lo-trinh": ["Lộ trình", "Lộ trình của bé", "Bài học gợi ý"],
  cpa: ["CPA", "Ba bước CPA", "Từ vật thật đến số"],
  "hoi-dap": ["Hỏi đáp", "Hỏi đáp", "Cùng Mèo suy luận"],
  soroban: ["Soroban", "Soroban", "Bàn tính Nhật Bản"],
  "finger-math": ["Finger Math", "Finger Math", "Tính trên ngón tay"],
};
export const methodTitles: Record<MethodView, string> = {
  "lo-trinh": "Lộ trình của bé", cpa: "Ba bước CPA", "hoi-dap": "Hỏi đáp cùng Mèo Hồng", soroban: "Bàn tính Soroban", "finger-math": "Finger Math",
};

export function MethodIcon({ name }: { name: MethodView }) {
  if (name === "lo-trinh") return <svg viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <linearGradient id="map-fold" x2=".3" y2="1"><stop stopColor="#68d5ff" /><stop offset="1" stopColor="#2181ed" /></linearGradient>
      <linearGradient id="map-pin" x2=".3" y2="1"><stop stopColor="#ff9677" /><stop offset="1" stopColor="#ef3849" /></linearGradient>
    </defs>
    <path fill="#2c7acd" d="M3 28 24 19 42 25 60 20 63 53 43 60 23 54 5 62Z" />
    <path fill="url(#map-fold)" d="M2 25 23 17 41 23 59 18 62 50 43 57 23 51 4 59Z" />
    <path d="M23 17 41 23 43 57 23 51Z" fill="#9adfff" />
    <path d="M11 48Q13 36 19 40T31 43Q34 42 35 38" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeDasharray="2.5 6" fill="none" />
    <path fill="#c73242" d="M38 37C34 32 22 24 22 17a16 16 0 0 1 32-1q0 9-16 21" />
    <path fill="url(#map-pin)" d="M38 34C34 30 23 22 23 15a15 15 0 0 1 30 0q0 8-15 19" />
    <circle cx="38" cy="15" r="6.8" fill="#fff8f1" /><circle cx="11" cy="48" r="4.2" fill="#ffd44e" />
  </svg>;
  if (name === "soroban") return <svg viewBox="0 0 66 64" aria-hidden="true">
    <defs>
      <linearGradient id="wood" x2="0" y2="1"><stop stopColor="#ffcb6a" /><stop offset="1" stopColor="#df7726" /></linearGradient>
      {[["#ffab84", "#ea4745"], ["#65c9ff", "#267af0"], ["#81ecc4", "#12ae7c"], ["#ffe48b", "#f69711"]].map(([a,b], i) => <linearGradient key={i} id={`bead-${i}`} x2=".1" y2="1"><stop stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>)}
    </defs>
    <g transform="rotate(7 33 32)">
      <rect x="3" y="8" width="60" height="52" rx="7" fill="#9e4921" />
      <rect x="3" y="5" width="60" height="52" rx="7" fill="url(#wood)" />
      <rect x="8" y="10" width="50" height="42" rx="2" fill="#ffeff0" />
      {[14, 26.5, 39, 51.5].map((x, i) => <g key={i}>
        <path d={`M${x} 10v42`} stroke="#a17258" strokeWidth="2.3" />
        {[i % 2 ? 18 : 13, 28, 34, 40, 46].map((y, j) => <rect key={j} x={x-5.8} y={y-2.8 + (j > i + 1 ? 3 : 0)} width="11.6" height="5.7" rx="2.7" fill={`url(#bead-${i})`} />)}
      </g>)}
      <rect x="6" y="21.3" width="54" height="4.5" rx="2" fill="#d27a32" />
    </g>
  </svg>;
  if (name === "hoi-dap") return <svg viewBox="0 0 64 64" aria-hidden="true">
    <defs><linearGradient id="speak1" x2=".5" y2="1"><stop stopColor="#85efc7" /><stop offset="1" stopColor="#0fb681" /></linearGradient>
      <linearGradient id="speak2" x2=".5" y2="1"><stop stopColor="#c2a2ff" /><stop offset="1" stopColor="#8c53ea" /></linearGradient></defs>
    <path d="M47 23c22 1 18 25 10 29l2 9-12-5C31 58 23 49 25 37S36 22 47 23" fill="url(#speak2)" />
    <path d="M25 5C-1 5-4 33 9 41L6 52l14-6C53 50 63 4 25 5Z" fill="#109f71" />
    <path d="M25 3C-1 3-4 31 9 39L7 49l13-6C52 47 61 2 25 3Z" fill="url(#speak1)" />
    <path d="M18 18C21 8 38 13 30 21Q25 24 25 27" fill="none" stroke="#fff" strokeLinecap="round" strokeWidth="5" />
    <circle cx="25" cy="34" r="2.8" fill="#fff" />
    {[41,48,55].map((x) => <circle key={x} cx={x} cy="44" r="2.3" fill="#fff" />)}
  </svg>;
  return <Art name={name === "cpa" ? "apple" : "hand"} />;
}

export function MethodNav({ current, navigate }: { current?: MethodView; navigate: Navigate }) {
  return <nav className="method-nav" aria-label="Phương pháp học và phiếu toán">
    {(["lo-trinh", "phieu-toan", "iq-lop-1", ...methodViews.filter((v) => v !== "lo-trinh")] as const).map((key) => {
      if (key === "phieu-toan") return <button className="worksheet-nav" key={key} aria-label="Phiếu toán mầm non" onClick={() => navigate(key)}>
        <span className="method-icon"><SheetIcon /></span>
        <span className="method-label"><strong>Phiếu toán</strong><span>16 phiếu mầm non</span></span>
        <span className="method-short">Phiếu toán</span><ChevronRight aria-hidden="true" size={17} />
      </button>;
      if (key === "iq-lop-1") return <button className="iq-nav" key={key} aria-label="Toán IQ lớp 1" onClick={() => navigate(key)}>
        <span className="method-icon"><IQIcon /></span>
        <span className="method-label"><strong>IQ lớp 1</strong><span>Toán 6–7 tuổi</span></span>
        <span className="method-short">IQ lớp 1</span>
      </button>;
      const [short, long, caption] = labels[key];
      return <button key={key} aria-current={key === current ? "page" : undefined} onClick={() => navigate(key)}>
        <span className="method-icon"><MethodIcon name={key} /></span>
        <span className="method-label"><strong>{long}</strong><span>{caption}</span></span>
        <span className="method-short">{short}</span><ChevronRight aria-hidden="true" size={17} />
      </button>;
    })}
  </nav>;
}
