import type { Picture, Shape } from "../exercise";

export type ChartLabels = [Picture, Picture, Picture];
export type Triple = [number, number, number];
export type Cutting = "diagonal" | "upright" | "horizontal" | "cross" | "both" | "corner";
export type IQLook =
  | { type: "cards"; values: (string | number)[] }
  | { type: "word"; text: string }
  | { type: "change"; image: Picture; start: number; change: number; line?: string }
  | { type: "sticks"; initial: number; target: number; equation?: string }
  | { type: "pictures" | "bars"; labels: ChartLabels; counts: Triple }
  | { type: "venn"; color: number; shape: Shape; candidate: [Shape, number] }
  | { type: "venn-count"; even: boolean; threshold: number; groups: [number[], number[], number[]] }
  | { type: "table"; labels: [string, string]; rows: (string | number)[][] }
  | { type: "balance"; left: Picture; right: Picture | "kg"; ratio: number; count: number; askOne: boolean }
  | { type: "ruler"; start: number; end: number }
  | { type: "digital"; hour: number; minute: number }
  | { type: "trees"; count: number; gap?: number; span?: number }
  | { type: "stairs"; from: number; to: number; steps: number }
  | { type: "dots"; sequence: (number | null)[] }
  | { type: "sizes"; sequence: (number | null)[]; shape: Shape; color: number }
  | { type: "growth"; groups: number[] }
  | { type: "queue"; left?: number; right?: number; total?: number; leftRank?: boolean; rightRank?: boolean }
  | { type: "ages"; first: number; second: number; years: number }
  | { type: "shopping"; cash: number; prices: [number, number]; goods: [Picture, Picture] }
  | { type: "facing"; right: boolean; before: Picture; after: Picture; actor: Picture }
  | { type: "cuts"; variants: Cutting[] }
  | { type: "tile"; missing: number; options: number[] }
  | { type: "fan"; parts: number; reversed: boolean }
  | { type: "grid-count"; columns: number; rows: number }
  | { type: "cubes"; heights: number[] }
  | { type: "pyramid"; values: (number | null)[] }
  | { type: "bundles"; tens: number; units: number }
  | { type: "column"; lines: Triple; sign: "+" | "−"; row: number; column: number }
  | { type: "week"; day: number }
  | { type: "lengths"; values: Triple };

// Seven strokes, in order: top, upper right, lower right, bottom, lower left,
// upper left and middle. Only the single-digit puzzle is editable.
export const strokes = ["abcdef", "bc", "abdeg", "abcdg", "bcfg", "acdfg", "acdefg", "abc", "abcdefg", "abcdfg"];
export const strokeNames: Record<string, string> = {
  a: "ngang trên", b: "dọc trên phải", c: "dọc dưới phải", d: "ngang dưới", e: "dọc dưới trái", f: "dọc trên trái", g: "ngang giữa",
};
export function moveStroke(initial: number, from: string, to: string) {
  const original = strokes[initial];
  if (!original.includes(from) || original.includes(to)) return -1;
  return strokes.indexOf((original.replace(from, "") + to).split("").sort().join(""));
}

export const weekdays = ["Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy", "Chủ nhật"];
export function weekDay(day: number) {
  // June 2026 starts on Monday, so the 1st is column zero.
  return weekdays[(day - 1) % 7];
}
