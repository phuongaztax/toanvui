import { choices, mix, pic, type Piece, type Exercise, type Picture } from "./exercise";
import { roundCount, type Age } from "./learning";

// A target can be a digit, a sum, or a division problem depending on the level.
type Target = { value: number; expression: Piece[] };
function targets(age: Age, variant: number, orchard: boolean): Target[] {
  if (age === 0) return mix([1, 2, 3, 4, 5], variant + (orchard ? 7 : 0)).map((value) => ({ value, expression: [value] }));
  const pool: Array<[number, string, number]> = age === 1
    ? [[2, "+", 3], [6, "−", 2], [4, "+", 3], [5, "+", 4], [8, "−", 5], [3, "+", 3], [10, "−", 2]]
    : orchard
      ? [[18, ":", 3], [3, "×", 3], [40, ":", 5], [2, "×", 5], [26, "−", 19], [20, ":", 5], [16, "−", 5]]
      : [[7, "×", 3], [6, "×", 5], [27, ":", 3], [14, "+", 9], [8, "×", 2], [45, "−", 18], [35, ":", 5]];
  return mix(pool, variant + 17).slice(0, 5).map(([a, op, b]) => ({
    value: op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : a / b,
    expression: [a, op, b],
  }));
}

export function bubbleRounds(age: Age, variant: number): Exercise[] {
  return targets(age, variant, false).map(({ value, expression }, i) => {
    const seed = i * 7 + variant * 163;
    const alternatives = age === 0 ? [1, 2, 3, 4, 5].filter((x) => x !== value) :
      mix([-2, -1, 1, 2, 3], seed).slice(0, 4).map((n) => n + value);
    return choices(seed, age === 0 ? `Chạm vào bong bóng số ${value}!` : "Tìm bong bóng có kết quả đúng!", expression, value, alternatives,
      age === 0 ? "Tìm chữ số giống hệt số ở trên nhé!" : "Tính phép tính trên cùng trước, rồi tìm kết quả trong các bong bóng.",
      age === 0 ? `Bé đã tìm được số ${value}!` : `${expression.join(" ")} = ${value}`);
  });
}
export const appleTotals = [6, 10, 12];
export function appleRounds(age: Age, variant: number): Exercise[] {
  return targets(age, variant, true).map(({ value, expression }) => ({
    prompt: age === 0 ? `Hái giúp Mèo Hồng ${value} quả táo nhé!` : "Tính rồi hái đúng số táo nhé!",
    scene: expression, answer: value, choices: Array.from({ length: appleTotals[age] + 1 }, (_, i) => i),
    hint: "Chạm vào táo để hái. Chạm lại để trả táo lên cây. Khi đủ rồi, bấm nút Xong nhé!",
    explanation: `Bé đã hái đúng ${value} quả táo!`,
  }));
}

export const memoryRules = [
  { prompt: "Lật tìm hai hình giống nhau!", hint: "Nhớ vị trí từng hình. Mở hai thẻ có hình giống nhau để ghép đôi nhé!" },
  { prompt: "Ghép số với nhóm hình tương ứng!", hint: "Đếm số hình trên thẻ rồi tìm thẻ có số tương ứng nhé!" },
  { prompt: "Ghép phép tính với kết quả!", hint: "Ghi nhớ vị trí các con số rồi ghép từng phép tính với kết quả đúng." },
];
export type MemoryCard = { pair: number; face: Piece };
export function memoryCards(age: Age, variant: number): MemoryCard[] {
  const pictures: Picture[] = mix<Picture>(["apple", "berry", "butterfly", "ball", "fish", "car", "bird", "flower", "orange"], variant);
  const pairs = roundCount("memory", age);
  const numbers = mix([1, 2, 3, 4, 5, 6], variant + 12);
  const expressions = mix<[string, number]>([["3 × 4", 12], ["2 × 5", 10], ["9 + 8", 17], ["20 − 6", 14], ["15 : 3", 5], ["12 − 4", 8], ["5 × 4", 20], ["4 + 9", 13]], variant);
  const cards: MemoryCard[] = [];
  for (let pair = 0; pair < pairs; pair++) {
    const left = age === 0 ? pic(pictures[pair]) : age === 1 ? pic(pictures[pair], numbers[pair]) : expressions[pair][0];
    const right = age === 0 ? left : age === 1 ? numbers[pair] : expressions[pair][1];
    cards.push({ pair, face: left }, { pair, face: right });
  }
  return mix(cards, variant * 37 + age + 7);
}

export const spoken = {
  good: "Đúng rồi! Giỏi lắm!", retry: "Gần đúng rồi. Mình thử lại nhé!", done: "Hoan hô! Bé hoàn thành rồi!",
  tooFew: "Chưa đủ rồi, mình hái thêm nhé!", tooMany: "Nhiều quá rồi, mình trả bớt táo lên cây nhé!",
  pair: "Ghép đôi đúng rồi!", remember: "Nhớ vị trí hai thẻ nhé!",
};
