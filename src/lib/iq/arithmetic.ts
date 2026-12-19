import { choices, numberQuestion, pic, type Exercise, type Picture } from "../exercise";
import type { IQActivity } from "./catalog";
import { strokeNames, strokes, weekDay, weekdays, type Triple } from "./figures";

const objects: Picture[] = ["apple", "flower", "ball", "orange", "fish"];
const itemCounts: [number, number][] = [[3, 2], [6, -2], [7, -3], [4, 3], [5, -4]];

export function arithmetic(activity: IQActivity, i: number, seed: number): Exercise | undefined {
  const { skill, rule } = activity;
  switch (skill) {
    case "reading": {
      const [word, result, x, y] = ([
        ["Mười lăm", 15, 50, 51], ["Ba mươi mốt", 31, 13, 30], ["Năm mươi", 50, 15, 5],
        ["Bốn mươi lăm", 45, 54, 40], ["Chín mươi mốt", 91, 19, 90],
      ] as const)[i];
      const q = choices(seed, "Bé chọn số nào?", [], result, [x, y], rule, `${word} viết là ${result}.`);
      return { ...q, diagram: { type: "word", text: word }, narration: { question: `${word}. Bé chọn số nào?`, answer: `Đúng rồi! ${word}.` } };
    }
    case "bounds": {
      const [max, unit, fixed] = ([
        [true, true, 1], [false, true, 4], [true, false, 6], [false, false, 8], [true, true, 0],
      ] as const)[i];
      const other = max ? 9 : unit ? 1 : 0;
      const result = unit ? other * 10 + fixed : fixed * 10 + other;
      const field = unit ? "đơn vị" : "chục";
      const step = unit ? 10 : 1;
      const adjust = max ? -step : step;
      return choices(seed, `Tìm số ${max ? "lớn" : "bé"} nhất có hai chữ số, biết chữ số hàng ${field} là ${fixed}.`, [], result,
        [result + adjust, result + 2 * adjust], rule, `Chọn ${other} ở hàng ${unit ? "chục" : "đơn vị"}, ta được ${result}.`);
    }
    case "digit-cards": {
      const cards = [[0, 4, 8], [5, 1, 7], [2, 0, 6], [4, 9, 3], [0, 9, 7]][i];
      const largest = i % 2 === 1;
      const all = cards.flatMap((a) => a === 0 ? [] : cards.filter((b) => a !== b).map((b) => a * 10 + b));
      all.sort((a, b) => largest ? b - a : a - b);
      const result = all[0];
      const q = choices(seed, `Dùng hai thẻ khác nhau để lập số có hai chữ số ${largest ? "lớn" : "nhỏ"} nhất.`, [], result, [all[1], all.at(-1)!], rule,
        `Hàng chục là ${Math.floor(result / 10)}, hàng đơn vị là ${result % 10}. Số cần lập là ${result}.`);
      return { ...q, diagram: { type: "cards", values: cards } };
    }
    case "operators": case "stories": {
      const signOnly = skill === "operators";
      const [a, change] = signOnly ? itemCounts[i] : [[5, -2], [4, 4], [8, -3], [6, 3], [9, -5]][i];
      const result = a + change, b = Math.abs(change), add = change > 0, sign = add ? "+" : "−";
      const explanation = `${a} ${add ? "thêm" : "bớt"} ${b} là ${result}.`;
      const q = signOnly ? choices(seed, "Điền dấu cộng hay dấu trừ?", [], sign, [add ? "−" : "+"], rule, explanation) :
        choices(seed, "Chọn phép tính đúng với bức tranh.", [], `${a} ${sign} ${b}`, [`${a} ${sign} ${b - 1}`, `${a} ${add ? "−" : "+"} ${b}`], rule,
          `${explanation} ${a} ${sign} ${b} = ${result}.`);
      return { ...q, diagram: { type: "change", image: objects[i], start: a, change, line: signOnly ? `${a}  ?  ${b} = ${result}` : undefined } };
    }
    case "sticks": {
      const [initial, target, equation] = ([
        [2, 3, undefined], [3, 5, undefined], [0, 6, "+ 2 = 8"], [6, 9, "− 4 = 5"], [9, 0, "+ 7 = 7"],
      ] as const)[i];
      const from = [...strokes[initial]].find((s) => !strokes[target].includes(s))!;
      const to = [...strokes[target]].find((s) => !strokes[initial].includes(s))!;
      const prompt = equation ? "Chuyển một que ở số đầu để phép tính đúng." : `Chuyển một que để tạo số ${target}.`;
      const hint = equation ? "Tìm số ở đầu phép tính trước. Chạm một que, rồi chọn một vạch trống để chuyển que đến đó." :
        "So sánh với chữ số cần tạo. Chạm một que thừa rồi chạm vào vạch trống cần thêm.";
      const q = numberQuestion(seed, prompt, [], target, hint, `Chuyển que ${strokeNames[from]} sang vị trí ${strokeNames[to]}. Ta được ${target}${equation ? ` ${equation}` : ""}.`, 0, 9);
      return { ...q, diagram: { type: "sticks", initial, target, equation } };
    }
    case "splits": {
      const n = [4, 5, 7, 8, 10][i];
      const pairs = Array.from({ length: Math.floor(n / 2) }, (_, k) => `${k + 1} + ${n - k - 1}`);
      return numberQuestion(seed, `Tách ${n} hình thành 2 nhóm đều có hình. Không tính đổi chỗ, có mấy cách?`, [pic(objects[i], n)], pairs.length,
        "Thử nhóm đầu có một quả, rồi hai quả. Dừng khi nhóm đầu nhiều hơn nhóm sau.", `${pairs.length} cách: ${pairs.join("; ")}.`, 1, 6);
    }
    case "chain": {
      const [a, b, c] = [[3, 2, 4], [10, -4, -2], [2, 3, 5], [9, -3, -3], [10, -7, 4]][i];
      const op = (n: number) => n < 0 ? "−" : "+";
      const nums = [a, op(b), Math.abs(b), op(c), Math.abs(c)];
      const q = numberQuestion(seed, "Tính lần lượt từ trái sang phải.", nums, a + b + c, rule,
        `${a} ${op(b)} ${Math.abs(b)} = ${a + b}, rồi ${a + b} ${op(c)} ${Math.abs(c)} = ${a + b + c}.`, 0, 10);
      return { ...q, narration: { question: `${a} ${b < 0 ? "trừ" : "cộng"} ${Math.abs(b)}, rồi ${c < 0 ? "trừ" : "cộng"} ${Math.abs(c)}. Kết quả bằng mấy?`, answer: `Kết quả là ${a + b + c}.` } };
    }
    case "shopping": {
      const [cash, a, b] = [[10, 5, 2], [9, 3, 4], [8, 2, 2], [10, 6, 4], [10, 2, 3]][i];
      const goods: [Picture, Picture][] = [["apple", "orange"], ["berry", "banana"], ["flower", "apple"], ["ball", "flower"], ["orange", "banana"]];
      const q = numberQuestion(seed, "Mua cả hai món, bé còn mấy nghìn đồng?", [], cash - a - b, rule,
        `Hai món hết ${a + b} nghìn. Bé còn ${cash} − ${a + b} = ${cash - a - b} nghìn đồng.`, 0, 10);
      return { ...q, diagram: { type: "shopping", cash, prices: [a, b], goods: goods[i] }, narration: { question: `Bé có ${cash} nghìn đồng. Mua một món ${a} nghìn và một món ${b} nghìn. Bé còn mấy nghìn đồng?`, answer: `Bé còn ${cash - a - b} nghìn đồng.` } };
    }
    case "inequality": {
      const [offset, bound, less] = ([[4, 5, true], [-2, 6, false], [3, 7, true], [-3, 3, false], [2, 8, true]] as const)[i];
      const value = bound - offset + (less ? -1 : 1);
      const op = offset < 0 ? "−" : "+", sign = less ? "<" : ">";
      const q = choices(seed, "Trong ba đáp án, số nào thay được dấu hỏi?", ["?", op, Math.abs(offset), sign, bound], value,
        [bound - offset, bound - offset + (less ? 1 : -1)], rule, `${value} ${op} ${Math.abs(offset)} = ${value + offset}, nên ${value + offset} ${sign} ${bound}.`);
      return q;
    }
    case "family": {
      const [a, b] = [[9, 4], [8, 7], [12, 5], [6, 13], [11, 9]][i];
      const n = a + b;
      const q = choices(seed, "Phép trừ nào lập được từ ba số đã cho?", [], `${n} − ${b} = ${a}`,
        [`${n} − ${a} = ${a}`, `${n} − ${b} = ${b}`], rule, `Vì ${a} + ${b} = ${n} nên ${n} − ${b} = ${a}.`);
      return { ...q, diagram: { type: "cards", values: [a, n, b] } };
    }
    case "start-hour": {
      const [hour, minute, elapsed] = [[9, 0, 60], [10, 30, 30], [11, 0, 120], [8, 0, 30], [10, 30, 90]][i];
      const t = hour * 60 + minute;
      const clock = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
      const duration = elapsed === 60 ? "1 giờ" : elapsed === 120 ? "2 giờ" : `${elapsed} phút`;
      return choices(seed, `Bé học vẽ trong ${duration}. Đồng hồ chỉ giờ kết thúc. Bé bắt đầu lúc nào?`, [{ kind: "clock", hour, minute }],
        clock(t - elapsed), [clock(t), clock(t - elapsed - 30)], rule, `Từ ${clock(t)}, lùi ${duration} được ${clock(t - elapsed)}.`);
    }
    case "double-gap": {
      const [start, d] = [[1, 3], [2, 2], [20, -3], [0, 4], [17, -2]][i];
      const row = Array.from({ length: 6 }, (_, k) => start + k * d);
      const a = row[2], b = row[3];
      const q = choices(seed, "Hai toa còn thiếu mang số nào theo thứ tự?", [], `${a} · ${b}`, [`${b} · ${a}`, `${a + 1} · ${b + 1}`], rule,
        `Mỗi bước ${d > 0 ? "thêm" : "bớt"} ${Math.abs(d)}: ${row.join(", ")}.`);
      return { ...q, diagram: { type: "cards", values: row.map((v, k) => k === 2 || k === 3 ? "?" : v) } };
    }
    case "pyramid-base": {
      const [a,b,c] = [[3, 4, 5], [2, 6, 3], [7, 2, 5], [5, 3, 6], [4, 5, 6]][i];
      const index = [3, 5, 4, 3, 4][i];
      const values = [a + 2 * b + c, a + b, b + c, a, b, c];
      const q = numberQuestion(seed, "Điền số nào vào ô dưới cùng còn trống?", [], values[index], rule,
        index === 5 ? `${b + c} − ${b} = ${c}.` : `${a + b} − ${index === 3 ? b : a} = ${values[index]}.`, 0, 20);
      return { ...q, diagram: { type: "pyramid", values: values.map((v, j) => j === index ? null : v) } };
    }
    case "equal-value": {
      const [a, b, n] = [[8, 6, 19], [7, 4, 18], [9, 7, 20], [8, 5, 17], [9, 9, 20]][i];
      const s = a + b, d = n - s;
      return choices(seed, "Phép tính nào có cùng kết quả?", [a, "+", b], `${n} − ${d}`, [`${n} − ${d + 1}`, `${n - 2} − ${d}`], rule,
        `${a} + ${b} và ${n} − ${d} đều bằng ${s}.`);
    }
    case "round-tens": {
      const [a, b, c] = [[60, -10, 30], [40, 10, 40], [80, -20, -30], [20, 60, -40], [70, -50, 80]][i];
      const row = [a, b < 0 ? "−" : "+", Math.abs(b), c < 0 ? "−" : "+", Math.abs(c)];
      const sum = a + b + c;
      return choices(seed, "Tính nhẩm theo chục nhé!", row, sum, [sum - 10, sum === 100 ? 80 : sum + 10], rule,
        `${row.join(" ")} = ${sum}, tức ${sum / 10} chục.`);
    }
    case "bundles": {
      const [tens, units] = [[2, 3], [4, 0], [6, 1], [5, 7], [9, 0]][i];
      const amount = tens * 10 + units;
      const q = choices(seed, "Mỗi bó có 10 que. Có tất cả bao nhiêu que?", [], amount, [amount - 10, amount + 1], rule,
        `${tens} chục và ${units} đơn vị là ${amount} que.`);
      return { ...q, diagram: { type: "bundles", tens, units } };
    }
    case "column": {
      const [a, b, row, column] = [[32, 17, 2, 1], [78, -50, 1, 0], [43, 25, 0, 1], [96, -41, 2, 0], [28, 31, 0, 0]][i];
      const values: Triple = [a, Math.abs(b), a + b];
      const missing = Number(String(values[row])[column]);
      const op = b < 0 ? "−" : "+";
      const explanation = `${a} ${op} ${Math.abs(b)} = ${a + b}. Điền ${missing} vào hàng ${column ? "đơn vị" : "chục"}.`;
      return { ...numberQuestion(seed, "Chữ số nào còn thiếu trong phép tính?", [], missing, rule, explanation, 0, 9),
        diagram: { type: "column", lines: values, sign: op, row, column } };
    }
    case "week": {
      const [day, jump] = [[9, -1], [14, 2], [20, -2], [10, 7], [25, -7]][i];
      const label = (d: number) => `${weekDay(d)}, ${d}`;
      const next = day + jump;
      const ask = ["Hôm qua", "Ngày kia", "Hôm kia", "Cùng thứ tuần sau", "Cùng thứ tuần trước"][i];
      const q = choices(seed, `${ask} là thứ mấy, ngày mấy?`, [], label(next), [label(next + 1), label(next - 1)],
        `${rule} Mỗi ô trên lịch là một ngày.`, `${weekdays[(day - 1) % 7]}, ngày ${day}: ${jump > 0 ? "tiến" : "lùi"} ${Math.abs(jump)} ngày là ${weekDay(next).toLowerCase()}, ngày ${next}.`);
      return { ...q, diagram: { type: "week", day }, narration: { question: `Hôm nay là ${weekDay(day)}, ngày ${day} tháng 6. ${ask} là thứ mấy, ngày mấy?`, answer: `Đúng rồi! ${weekDay(next)}, ngày ${next} tháng 6.` } };
    }
    case "centimetres": {
      const values: Triple = [[33, 42, 10], [21, 18, 16], [52, 24, 35], [35, 23, 12], [60, 35, 24]][i] as Triple;
      const [a, b, c] = values;
      const q = numberQuestion(seed, "Nối hai đoạn dây rồi cắt bớt. Còn bao nhiêu xăng-ti-mét?", [], a + b - c, rule,
        `Nối được ${a + b} cm, sau đó còn ${a + b} − ${c} = ${a + b - c} cm.`);
      return { ...q, diagram: { type: "lengths", values }, narration: { question: `Nối đoạn dây ${a} xăng-ti-mét với đoạn ${b} xăng-ti-mét, rồi cắt bớt ${c} xăng-ti-mét. Đoạn dây còn dài bao nhiêu xăng-ti-mét?`, answer: `Đúng rồi, còn ${a + b - c} xăng-ti-mét.` } };
    }
  }
}
