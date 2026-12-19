import { mix } from "./exercise";
import type { Age } from "./learning";
import type { Model } from "./methods";

export const modelNames = { add: "Gộp lại", take: "Bớt đi", compare: "So sánh" } as const;
export const modelList = Object.keys(modelNames) as Model[];
export const modelSteps = ["Vật thật", "Hình ảnh", "Ký hiệu"];
const starts = [
  [[2, 1], [1, 2], [3, 1], [2, 2], [4, 1]],
  [[4, 3], [5, 2], [3, 3], [6, 4], [3, 5]],
  [[8, 5], [6, 7], [9, 6], [7, 5], [8, 3]],
];
export type Situation = { model: Model; a: number; b: number };
export type CpaExample = ReturnType<typeof cpaExample>;
export function cpaExample({ model, a, b }: Situation, seed = 0) {
  const add = model === "add", compare = model === "compare";
  const result = add ? a + b : a - b;
  const needed = add || compare ? a + b : a;
  const concrete = add ? `Xếp ${a} khối lên bàn rồi thêm ${b} khối. Nhóm của bé thay đổi thế nào?` : compare ?
    `Xếp ${a} khối ở hàng trên và ${b} khối ở hàng dưới. Ghép mỗi khối ở dưới với một khối ở trên. Hàng nào còn dư?` :
    `Xếp ${a} khối lên bàn rồi lấy ra ${b} khối. Số khối còn lại nhiều hơn hay ít hơn lúc đầu?`;
  const act = add ? "Thêm 1 khối" : compare ? "Ghép 1 cặp" : "Bớt 1 khối";
  const caption = add ? "Mỗi chấm xanh là một khối ban đầu. Chấm cam là khối mới thêm." : compare ?
    "Mỗi cột là một cặp. Hãy nhìn những chấm không có bạn." : "Mỗi chấm là một khối. Chấm bị gạch là khối đã lấy ra.";
  const picture = add ? "Hình nào cho thấy đúng số khối bé vừa thêm?" : compare ?
    "Hình nào giống hai hàng bé vừa xếp?" : "Hình nào cho thấy đúng số khối bé vừa lấy ra?";
  const alternatives = [b, b > 1 ? b - 1 : !add && a === 1 ? 0 : b + 1];
  const drawings = mix(alternatives, seed + a * 23 + b);
  const formula = `${a} ${add ? "+" : "−"} ${b}`;
  const read = compare ? `Hàng trên nhiều hơn hàng dưới mấy khối? ${a} trừ ${b} bằng mấy?` : `${a} ${add ? "cộng" : "trừ"} ${b} bằng mấy?`;
  const answers = mix([result, result + 1, result === 0 ? 2 : result - 1], seed + 39);
  const explanation = add ? `Gộp hai nhóm lại, bé có ${result} khối.` : compare ?
    `Sau khi ghép cặp, hàng trên dư ${result} khối.` : `Lấy bớt ${b} khối, còn lại ${result} khối.`;
  const reflect = add ? "Nếu tách các khối mới thêm ra, bé sẽ được nhóm nào?" : compare ?
    "Làm sao để hai hàng có số khối bằng nhau?" : "Nếu đặt các khối đã lấy ra trở lại, bé được mấy khối?";
  return { model, a, b, result, needed, concrete, act, caption, picture, formula, read, drawings, answers, explanation, reflect };
}
export function modelFor(age: Age, model: Model, variant: number) {
  const [x, y] = starts[age][variant % starts[age].length];
  const a = model === "add" ? x : x + y;
  return cpaExample({ a, b: y, model }, variant % starts[age].length);
}
