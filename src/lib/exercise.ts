import type { IQLook } from "./iq/figures";

export const pictureNames = {
  apple: "quả táo", orange: "quả cam", berry: "quả dâu", banana: "quả chuối",
  bird: "chú chim", fish: "chú cá", butterfly: "chú bướm", flower: "bông hoa",
  ball: "quả bóng", car: "ô tô", gift: "hộp quà", clock: "đồng hồ", star: "ngôi sao",
  roof: "mái nhà", window: "ô cửa sổ", door: "cánh cửa", hat: "mũ sinh nhật", can: "lon nước",
};
export type Picture = keyof typeof pictureNames;
export const shapeNames = {
  circle: "hình tròn", square: "hình vuông", triangle: "hình tam giác", rectangle: "hình chữ nhật",
  pentagon: "hình ngũ giác", hexagon: "hình lục giác", sphere: "khối cầu", cube: "khối lập phương",
  cone: "khối nón", cylinder: "khối trụ",
};
export type Shape = keyof typeof shapeNames;
export const colors = ["blue", "red", "yellow", "green", "purple"] as const;
export type Color = (typeof colors)[number];
export const colorNames: Record<Color, string> = {
  blue: "xanh dương", red: "đỏ", yellow: "vàng", green: "xanh lá", purple: "tím",
};

export type Piece = string | number |
  { kind: "picture"; name: Picture; count?: number; scale?: number } |
  { kind: "shape"; name: Shape; color: Color; outline?: boolean } |
  { kind: "bar"; length: number; color: Color; vertical?: boolean; units?: boolean } |
  { kind: "angle"; degrees: number } |
  { kind: "frame"; width: number; height: number; grid?: boolean; hideWidth?: boolean; cut?: [number, number] } |
  { kind: "fraction"; parts: number; painted: number } |
  { kind: "clock"; hour: number; minute: number } |
  { kind: "pyramid"; a: number; b: number; c: number };

export type Exercise = {
  prompt: string;
  scene: Piece[];
  choices: Piece[];
  answer: number;
  hint: string;
  explanation: string;
  countAlong?: boolean;
  counters?: { name: Picture; start: number; change: number };
  narration?: { question: string; answer: string };
  layout?: "grid" | "collection" | "vertical" | "shadow" | "fill" | "pairs" | "matrix" | "secret" | "route";
  directions?: string[];
  diagram?: IQLook;
};
export const pic = (name: Picture, count?: number, scale?: number): Piece => ({ kind: "picture", name, count, scale });
export const shape = (name: Shape, colorIndex: number, outline = false): Piece => ({
  kind: "shape", name, color: colors[colorIndex % colors.length], outline,
});

export function describe(piece: Piece): string {
  if (typeof piece !== "object") {
    if (piece === "<") return "Bé hơn";
    if (piece === ">") return "Lớn hơn";
    if (piece === "=") return "Bằng nhau";
    return String(piece);
  }
  switch (piece.kind) {
    case "picture": return `${piece.count ?? ""} ${pictureNames[piece.name]}`.trim();
    case "shape": return `${shapeNames[piece.name]} màu ${colorNames[piece.color]}`;
    case "bar": return `${piece.vertical ? "Tháp" : "Thanh"} màu ${colorNames[piece.color]}`;
    case "angle": return "Hai tia xuất phát từ cùng một điểm";
    case "fraction": return `Thanh chia thành ${piece.parts} phần, đã tô ${piece.painted} phần`;
    case "frame": return `${piece.hideWidth ? "?" : piece.width} × ${piece.height}`;
    case "clock": return "Đồng hồ kim";
    case "pyramid": return `Hàng dưới: ${piece.a}, ${piece.b}, ${piece.c}. Hàng giữa: ${piece.a + piece.b}, ${piece.b + piece.c}`;
  }
}

// A reproducible shuffle means the answers don't move on re-renders or during hydration.
export function mix<T>(values: readonly T[], seed: number): T[] {
  const result = [...values];
  let s = Math.imul(seed + 53, 2654435761) >>> 0;
  for (let i = result.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function choices(seed: number, prompt: string, scene: Piece[], correct: Piece, distractors: Piece[], hint: string, explanation: string): Exercise {
  const options = mix([correct, ...distractors], seed);
  return { prompt, scene, choices: options, answer: options.indexOf(correct), hint, explanation };
}
export function numberQuestion(seed: number, prompt: string, scene: Piece[], value: number, hint: string, explanation: string, min = 0, max = 200): Exercise {
  const nearby = mix([-1, 1, -2, 2], seed + 1).map((n) => n + value).filter((n) => n >= min && n <= max);
  return choices(seed, prompt, scene, value, nearby.slice(0, 2), hint, explanation);
}

export const fruits: Picture[] = ["apple", "orange", "berry", "banana"];
export const animals: Picture[] = ["bird", "fish", "butterfly"];
export const countItems: Picture[] = ["apple", "fish", "flower", "car", "ball"];
