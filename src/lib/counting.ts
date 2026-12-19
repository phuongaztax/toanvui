import type { Age } from "./learning";
import type { CountingTool } from "./methods";

export const columns = [10, 1] as const;
export type Column = (typeof columns)[number];
export type Control = 1 | 2 | 3 | 4 | 5;
export const ones = [1, 2, 3, 4] as const;
export const fingerNames = ["", "trỏ", "giữa", "áp út", "út", "cái"];

export function digit(value: number, unit: Column) {
  return Math.floor(value / unit) % 10;
}
export function activeControl(d: number, part: Control) {
  return part === 5 ? d >= 5 : part <= d % 5;
}
// The lower beads must always form a continuous stack against the beam.
// Finger positions follow the same representation, starting at the index finger.
export function move(value: number, unit: Column, part: Control) {
  const d = digit(value, unit);
  const on = activeControl(d, part);
  const delta = part === 5 ? (on ? -5 : 5) : (on ? part - 1 : part) - d % 5;
  return value + delta * unit;
}
export function componentsOf(value: number) {
  return columns.flatMap((unit) => {
    const n = digit(value, unit);
    return [n >= 5 ? 5 * unit : 0, (n % 5) * unit];
  }).filter(Boolean);
}

export const toolIntros = {
  soroban: "Chỉ tính các hạt sát thanh ngang. Hạt trên bằng năm hạt dưới. Cột bên phải là đơn vị, cột bên trái là chục.",
  "finger-math": "Tay phải là đơn vị, tay trái là chục. Giơ lần lượt từ ngón trỏ đến ngón út. Ngón cái bên phải là năm, ngón cái bên trái là năm mươi.",
};
export const toolSamples = [[1, 3, 4, 5], [4, 5, 7, 10], [9, 10, 26, 58]];
export function showHow(value: number, tool: CountingTool): string {
  if (value === 0) return tool === "soroban" ? "Đẩy tất cả hạt ra xa thanh ngang." : "Gập tất cả ngón của hai tay.";
  return columns.map((unit) => {
    const n = digit(value, unit);
    if (!n) return "";
    const tens = unit === 10;
    const which = tool === "soroban" ? (tens ? "Cột chục" : "Cột đơn vị") : (tens ? "Tay trái" : "Tay phải");
    const portions: string[] = [];
    if (n >= 5) portions.push(tool === "soroban" ? "kéo hạt trên xuống" : "giơ ngón cái");
    const small = n % 5;
    if (small) portions.push(tool === "soroban" ? `đẩy ${small} hạt dưới lên` : small === 1 ? "giơ ngón trỏ" : `giơ từ ngón trỏ đến ngón ${fingerNames[small]}`);
    return `${which}: ${portions.join(", ")}.`;
  }).filter(Boolean).join(" ");
}

// First represent a number, then add or remove. No speed metrics or timers.
const challenges = [
  [[[1], [3], [2, 1], [4, -2], [4, 1]], [[2], [4], [3, 1], [5, -2], [3, -2]]],
  [[[5], [7], [4, 2], [9, -3], [8, 2]], [[6], [9], [3, 4], [8, -4], [10, -1]]],
  [[[14], [26], [12, 5], [36, -4], [28, 7]], [[35], [52], [17, 6], [42, -8], [58, 11]]],
];
export function toolRounds(age: Age, variant: number) {
  const list = challenges[age][variant % 2];
  return list.map(([a, b]) => ({
    start: b ? a : 0,
    target: a + (b ?? 0),
    label: b ? `${a} ${b > 0 ? "+" : "−"} ${Math.abs(b)} = ?` : `Tạo số ${a}`,
    read: b ? `${a} ${b > 0 ? "cộng" : "trừ"} ${Math.abs(b)} bằng mấy?` : `Bé hãy tạo số ${a}.`,
  }));
}
