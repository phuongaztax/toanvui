import { choices, colorNames, colors, numberQuestion, pic, pictureNames, shapeNames, type Exercise, type Picture, type Shape } from "../exercise";
import type { IQActivity } from "./catalog";
import type { ChartLabels, IQLook, Triple } from "./figures";

const chartLabels: ChartLabels[] = [
  ["apple", "banana", "berry"], ["bird", "fish", "butterfly"], ["car", "ball", "gift"],
  ["orange", "apple", "banana"], ["star", "flower", "butterfly"],
];
const reports: Triple[] = [[2, 5, 3], [4, 3, 1], [3, 2, 5], [4, 2, 3], [3, 5, 1]];
const charts: Triple[] = [[5, 3, 2], [4, 1, 5], [4, 3, 1], [2, 5, 3], [4, 2, 5]];

function chart(kind: "pictures" | "bars", i: number, seed: number, rule: string): Exercise {
  const count = (kind === "pictures" ? reports : charts)[i];
  const labels = chartLabels[(i + (kind === "bars" ? 2 : 0)) % 5];
  const names = labels.map((p) => pictureNames[p]);
  const diagram: IQLook = { type: kind, counts: count, labels };
  if (i <= 1) {
    const largest = i === 0;
    const amount = largest ? Math.max(...count) : Math.min(...count);
    const index = count.indexOf(amount);
    const result = choices(seed, `Nhóm nào có số lượng ${largest ? "nhiều" : "ít"} nhất?`, [], pic(labels[index]),
      labels.filter((_, j) => j !== index).map((x) => pic(x)), rule,
      `Có ${amount} ${names[index]}, ${largest ? "nhiều" : "ít"} nhất trong ba nhóm.`);
    return { ...result, diagram };
  }
  const [x, y, z] = count;
  if (i === 2) return { ...numberQuestion(seed, `Biểu đồ cho biết có mấy ${names[1]}?`, [], y, rule, `Nhóm ${names[1]} có ${y} hình.`, 0, 5), diagram };
  if (i === 3) {
    const larger = x > y ? 0 : 1, smaller = 1 - larger, diff = Math.abs(x - y);
    return { ...numberQuestion(seed, `Nhóm ${names[larger]} nhiều hơn nhóm ${names[smaller]} mấy hình?`, [], diff, rule,
      `Lấy số lớn trừ số bé: ${count[larger]} − ${count[smaller]} = ${diff} hình.`, 0, 5), diagram };
  }
  return { ...numberQuestion(seed, `Hai nhóm ${names[0]} và ${names[2]} có tất cả mấy hình?`, [], x + z, rule,
    `Gộp đúng hai nhóm: ${x} + ${z} = ${x + z} hình.`), diagram };
}

export function dataExercise(activity: IQActivity, i: number, seed: number): Exercise | undefined {
  const { skill, rule } = activity;
  switch (skill) {
    case "pictures": case "bars": return chart(skill, i, seed, rule);
    case "venn": {
      const [color, shape, sample, tint]: [number, Shape, Shape, number] = ([
        [1, "circle", "circle", 1], [0, "triangle", "square", 0], [2, "square", "square", 3],
        [3, "triangle", "triangle", 3], [4, "circle", "triangle", 4],
      ] as [number, Shape, Shape, number][])[i];
      const left = color === tint, right = shape === sample;
      const position = left && right ? 1 : left ? 0 : 2;
      const reasons = ["chỉ đúng màu", "đúng cả màu và hình", "chỉ đúng hình dạng"];
      return { prompt: "Hình mẫu thuộc vùng nào của hai vòng tròn?", scene: [], choices: ["A", "B", "C"], answer: position,
        hint: rule, explanation: `Đây là ${shapeNames[sample]} màu ${colorNames[colors[tint]]}, ${reasons[position]}. Chọn vùng ${["A", "B", "C"][position]}.`,
        diagram: { type: "venn", color, shape, candidate: [sample, tint] } };
    }
    case "venn-count": {
      const even = i !== 2 && i !== 4;
      const threshold = [10, 12, 15, 20, 16][i];
      const input = [[2, 4, 14, 18, 13], [4, 8, 14, 15, 17], [5, 9, 17, 19, 16, 18], [16, 22, 24, 23, 25], [5, 7, 9, 19, 20, 22]][i];
      const groups: [number[], number[], number[]] = [[], [], []];
      input.forEach((n) => {
        const l = n % 2 === (even ? 0 : 1), r = n > threshold;
        if (!l && !r) throw new Error("Value is outside both sets");
        groups[l && r ? 1 : l ? 0 : 2].push(n);
      });
      const [l, both, r] = groups.map((g) => g.length);
      const ask = ["Có mấy số thuộc cả hai vòng?", "Có mấy số chẵn trong cả vòng trái?", "Có tất cả bao nhiêu số lớn hơn 15?", "Có mấy số chỉ thuộc vòng bên phải?", "Hai vòng có tất cả bao nhiêu số khác nhau?"][i];
      const answers = [both, l + both, both + r, r, l + both + r];
      const why = [`Phần chung có ${groups[1].join(" và ")}.`, `Cả vòng trái có ${l} + ${both} = ${l + both} số.`,
        `Đếm trọn vòng phải: ${both} + ${r} = ${both + r} số.`, `Chỉ tính ${groups[2].join(" và ")}, không tính phần chung.`,
        `Đếm mỗi số một lần: ${l} + ${both} + ${r} = ${l + both + r}.`];
      return { ...numberQuestion(seed, ask, [], answers[i], rule, why[i], 0), diagram: { type: "venn-count", even, threshold, groups } };
    }
    case "table": {
      const [title, unit, text, rate, gap] = ([
        ["Ngày", "Trang", "Mỗi ngày An đọc 3 trang. Điền số trang đã đọc vào ô trống.", 3, 3],
        ["Bạn", "Phút", "Mỗi bạn hát 5 phút, lần lượt không nghỉ. Ô trống là mấy phút?", 5, 2],
        ["Túi", "Quả", "Mỗi túi có 4 quả. Ô trống cần điền số mấy?", 4, 1],
        ["Chuyến", "Khách", "Mỗi chuyến chở 6 khách. Điền số khách cộng dồn còn thiếu.", 6, 3],
        ["Bạn", "Phút", "Mỗi bạn đánh đàn 13 phút, lần lượt không nghỉ. Cả buổi kéo dài mấy phút?", 13, 3],
      ] as const)[i];
      const steps = [1, 2, 3, 4];
      const value = (gap + 1) * rate;
      return { ...numberQuestion(seed, text, [], value, rule, `${Array(gap + 1).fill(rate).join(" + ")} = ${value}.`),
        diagram: { type: "table", labels: [title, unit], rows: [steps, steps.map((n, j) => j === gap ? "?" : rate * n)] } };
    }
    case "balance": {
      const [left, right, ratio, count, askOne] = ([
        ["apple", "berry", 2, 3, false], ["gift", "ball", 3, 2, false], ["orange", "apple", 2, 4, false],
        ["gift", "kg", 2, 3, true], ["ball", "kg", 3, 4, true],
      ] as const satisfies readonly (readonly [Picture, Picture | "kg", number, number, boolean])[])[i];
      const unit = right === "kg" ? "kg" : pictureNames[right];
      const value = askOne ? ratio : count * ratio;
      const text = askOne ? `Mỗi ${pictureNames[left]} nặng mấy ki-lô-gam?` : `${count} ${pictureNames[left]} nặng bằng mấy ${unit}?`;
      const why = askOne ? `Chia đều ${count * ratio} kg cho ${count} vật: ${count * ratio} : ${count} = ${value} kg.` :
        `Thay mỗi ${pictureNames[left]} bằng ${ratio} ${unit}. Có ${Array(count).fill(ratio).join(" + ")} = ${value} ${unit}.`;
      return { ...numberQuestion(seed, text, [], value, rule, why, 1), diagram: { type: "balance", left, right, ratio, count, askOne } };
    }
    case "ruler": {
      const [start, end] = [[2, 6], [3, 9], [4, 11], [5, 8], [2, 12]][i];
      const result = end - start;
      const distractors = [end, result + 1];
      return { ...choices(seed, "Bút chì dài bao nhiêu xăng-ti-mét?", [], result, distractors, rule, `Hai đầu bút ở vạch ${start} và ${end}. Độ dài là ${end} − ${start} = ${result} cm.`),
        diagram: { type: "ruler", start, end } };
    }
    case "digital": {
      const [hour, minute] = [[7, 30], [13, 0], [17, 35], [20, 15], [9, 5]][i];
      const am = hour < 12, twelve = am ? hour : hour - 12;
      const halfDay = am ? "sáng" : hour < 18 ? "chiều" : "tối";
      const display = (h: number, m: number, period: string) => `${h}:${String(m).padStart(2, "0")} ${period}`;
      const right = display(twelve, minute, halfDay);
      return { ...choices(seed, "Đồng hồ điện tử đang chỉ lúc nào?", [], right,
        [display(twelve, minute, am ? "tối" : "sáng"), display(twelve, minute === 0 ? 30 : 0, halfDay)], rule,
        `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")} là ${right}.`), diagram: { type: "digital", hour, minute } };
    }
    case "orchard": {
      const [n, distance] = [[4, 1], [6, 1], [5, 2], [4, 4], [8, 1]][i];
      const intervals = n - 1, length = intervals * distance;
      const ask = i < 2 ? `Có mấy khoảng cách giữa ${n} cây trên một hàng thẳng?` : i < 4 ?
        `${n} cây trên một hàng, hai cây liền nhau cách ${distance} mét. Từ cây đầu đến cây cuối dài mấy mét?` :
        `${n} cây cách đều trên hàng dài ${length} mét, có cây ở hai đầu. Hai cây liền nhau cách mấy mét?`;
      const answer = i < 2 ? intervals : i < 4 ? length : distance;
      const explanation = i < 2 ? `${n} cây tạo ${n} − 1 = ${intervals} khoảng.` :
        i < 4 ? `${intervals} khoảng, mỗi khoảng ${distance} m. Vậy ${intervals} × ${distance} = ${length} m.` :
          `${n} cây có ${intervals} khoảng. Mỗi khoảng dài ${length} : ${intervals} = ${distance} m.`;
      return { ...numberQuestion(seed, ask, [], answer, rule, explanation, 1),
        diagram: { type: "trees", count: n, gap: i === 2 || i === 3 ? distance : undefined, span: i === 4 ? length : undefined } };
    }
    case "stairs": {
      const [from, to, steps] = [[1, 3, 5], [1, 4, 4], [2, 5, 6], [3, 5, 8], [1, 5, 5]][i];
      const flights = to - from;
      const text = `Mỗi đoạn giữa hai tầng liền nhau có ${steps} bậc. Từ tầng ${from} lên tầng ${to} có mấy bậc?`;
      return { ...choices(seed, text, [], flights * steps, [(flights + 1) * steps, (flights - 1) * steps], rule,
        `Đi ${to} − ${from} = ${flights} đoạn. Cần leo ${Array(flights).fill(steps).join(" + ")} = ${flights * steps} bậc.`),
        diagram: { type: "stairs", from, to, steps } };
    }
  }
}
