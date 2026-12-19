import { choices, mix, numberQuestion, pic, pictureNames, type Exercise, type Picture, type Shape } from "../exercise";
import type { IQActivity } from "./catalog";
import type { Cutting, IQLook } from "./figures";

export function spatialExercise(activity: IQActivity, i: number, seed: number): Exercise | undefined {
  const { skill, rule } = activity;
  switch (skill) {
    case "dots": {
      const [start, step, gap] = [[9, -2, 2], [1, 2, 3], [8, -1, 1], [0, 3, 2], [9, -3, 3]][i];
      const row = Array.from({ length: 4 }, (_, j) => start + step * j);
      const sequence = row.map((x, j) => gap === j ? null : x);
      return { ...numberQuestion(seed, "Số ô màu thay đổi đều. Khung bị che có mấy ô màu?", [], row[gap], rule,
        `Mỗi lần ${step > 0 ? "thêm" : "bớt"} ${Math.abs(step)} ô: ${row.join(", ")}.`, 0, 9), diagram: { type: "dots", sequence } };
    }
    case "sizing": {
      const unit = [[3, 1], [1, 3], [1, 2, 3], [3, 2, 1], [2, 3, 1]][i];
      const gap = [4, 4, 5, 4, 5][i];
      const row = Array.from({ length: unit.length === 2 ? 5 : 6 }, (_, j) => unit[j % unit.length]);
      const labels = ["", "Nhỏ", "Vừa", "Lớn"];
      const form: Shape = (["circle", "triangle", "square", "circle", "triangle"] as Shape[])[i];
      const sequence = row.map((v, j) => j === gap ? null : v);
      return { prompt: "Hình bị che có kích thước nào?", scene: [], choices: labels.slice(1), answer: row[gap] - 1, hint: rule,
        explanation: `Lặp lại nhóm ${unit.map((n) => labels[n].toLowerCase()).join(", ")}. Chọn hình ${labels[row[gap]].toLowerCase()}.`,
        diagram: { type: "sizes", shape: form, color: i, sequence } };
    }
    case "growth": {
      const groups = [[1, 2, 3], [4, 3, 2], [1, 3, 5], [2, 3, 4], [6, 4, 2]][i];
      const step = groups[1] - groups[0];
      const n = groups[2] + step;
      return { ...numberQuestion(seed, "Mỗi nhóm thay đổi đều. Giữa hai sao cuối sẽ có mấy chấm?", [], n, rule,
        `Số chấm ${step > 0 ? "tăng" : "giảm"} ${Math.abs(step)} sau mỗi nhóm: ${groups.join(", ")}, ${n}.`, 0, 9),
        diagram: { type: "growth", groups } };
    }
    case "queue": {
      const rows: [string, number, string, Extract<IQLook, { type: "queue" }>, string][] = [
        ["Có 4 bạn trước An và 3 bạn sau An. Hàng có tất cả mấy bạn?", 8, "4 + 1 + 3 = 8 bạn. Nhớ tính cả An.", { type: "queue", left: 4, right: 3 }, "An cũng ở trong hàng. Hãy cộng cả bạn đứng giữa."],
        ["An đứng thứ 3 từ trái, thứ 6 từ phải. Có bao nhiêu bạn trong hàng?", 8, "An được tính hai lần nên có 3 + 6 − 1 = 8 bạn.", { type: "queue", left: 3, right: 6, leftRank: true, rightRank: true }, rule],
        ["Trong hàng 20 bạn, An đứng thứ 6 từ phải. An đứng thứ mấy từ trái?", 15, "Có 5 bạn bên phải An. Từ trái An đứng thứ 20 − 5 = 15.", { type: "queue", total: 20, right: 6, rightRank: true, leftRank: true }, rule],
        ["Trong hàng 12 bạn, An đứng thứ 4 từ trái. Có mấy bạn bên phải An?", 8, "Tính đến An có 4 bạn. Bên phải còn 12 − 4 = 8 bạn.", { type: "queue", total: 12, left: 4, leftRank: true }, "Cả hàng có 12 bạn. Bỏ đi nhóm từ đầu hàng đến hết vị trí của An."],
        ["Một dãy phố đánh số liên tiếp. Giữa nhà số 7 và nhà số 12 có mấy ngôi nhà?", 4, "Các nhà ở giữa mang số 8, 9, 10, 11. Có 4 nhà.", { type: "queue", left: 7, right: 12 }, "Không tính hai nhà ở đầu và cuối. Hãy đếm các số lớn hơn 7 và nhỏ hơn 12."],
      ];
      const [text, n, explanation, diagram, hint] = rows[i];
      const q = numberQuestion(seed, text, [], n, hint, explanation);
      if (i === 4) return { ...q, diagram: { type: "cards", values: ["Nhà 7", "…", "Nhà 12"] } };
      return { ...q, diagram };
    }
    case "age-gap": {
      const [first, second, years] = [[4, 9, 5], [7, 10, 3], [6, 8, -2], [5, 12, 4], [9, 15, -4]][i];
      const yearText = years < 0 ? `${-years} năm trước` : `${years} năm nữa`;
      return { ...numberQuestion(seed, `Em ${first} tuổi, chị ${second} tuổi. ${yearText}, chị hơn em mấy tuổi?`, [], second - first, rule,
        `Khi đó chị ${second + years} tuổi và em ${first + years} tuổi. Hiệu vẫn là ${second - first} tuổi.`, 1),
        diagram: { type: "ages", first, second, years } };
    }
    case "facing": {
      const right = i % 2 === 0, front = [true, true, false, false, true][i];
      const [before, after] = ([["ball", "gift"], ["apple", "flower"], ["star", "banana"], ["orange", "berry"], ["butterfly", "car"]] as [Picture, Picture][])[i];
      const actor: Picture = i % 2 ? "bird" : "fish";
      const side = front ? "trước" : "sau";
      const q = choices(seed, `Hình nào ở phía ${side} ${pictureNames[actor]}?`, [], pic(front ? before : after), [pic(front ? after : before)], rule,
        `Mũi tên chỉ sang ${right ? "phải" : "trái"}. Phía ${side} là ${pictureNames[front ? before : after]}.`);
      return { ...q, diagram: { type: "facing", right, before, after, actor } };
    }
    case "cut": {
      if (i > 2) {
        const missing = i === 3 ? 1 : 2;
        const options = mix(i === 3 ? [0, 1, 3] : [1, 2, 3], seed);
        return { prompt: "Chọn mảnh ghép để hoàn thành hình thoi màu xanh. Không xoay mảnh.",
          scene: [], choices: ["A", "B", "C"], answer: options.indexOf(missing),
          hint: "Nhìn hai cạnh ở sát chỗ trống. Góc màu xanh của mảnh ghép phải hướng vào tâm hình lớn.",
          explanation: `Mảnh ${["A", "B", "C"][options.indexOf(missing)]} nối liền hai cạnh màu xanh, tạo thành hình thoi.`,
          diagram: { type: "tile", missing, options } };
      }
      const tasks: [string, Cutting, Cutting, Cutting, string][] = [
        ["Đường cắt nào tạo thành 2 tam giác?", "diagonal", "horizontal", "corner", "Nối hai góc đối diện được hai tam giác."],
        ["Cách cắt nào tạo được 4 hình vuông bằng nhau?", "cross", "both", "upright", "Hai đường qua giữa, một dọc và một ngang, chia thành bốn hình vuông."],
        ["Cách cắt nào tạo được 4 tam giác bằng nhau?", "both", "cross", "diagonal", "Hai đường chéo qua tâm tạo ra bốn tam giác bằng nhau."],
      ];
      const [ask, target, x, y, explanation] = tasks[i];
      const variants = mix([target, x, y], seed);
      return { prompt: ask, scene: [], choices: ["A", "B", "C"], answer: variants.indexOf(target), hint: rule, explanation, diagram: { type: "cuts", variants } };
    }
    case "fan": {
      const parts = [2, 3, 4, 3, 5][i];
      const reversed = i % 2 === 1;
      const n = parts * (parts + 1) / 2;
      const onlyCombined = i === 3;
      const ask = onlyCombined ? "Có mấy tam giác ghép từ ít nhất hai phần nhỏ?" : "Có tất cả bao nhiêu tam giác, kể cả tam giác lớn?";
      const counts = Array.from({ length: parts - Number(onlyCombined) }, (_, k) => parts - k - Number(onlyCombined));
      const q = numberQuestion(seed, ask, [], onlyCombined ? n - parts : n, rule,
        `${onlyCombined ? "Không tính ba phần nhỏ. " : ""}Đếm theo kích thước: ${counts.join(" + ")} = ${onlyCombined ? n - parts : n} tam giác.`);
      return { ...q, diagram: { type: "fan", parts, reversed } };
    }
    case "grid-count": {
      const [cols, rows] = [[2, 2], [3, 2], [3, 3], [4, 1], [2, 2]][i];
      const squares = i < 3;
      const bySize = Array.from({ length: Math.min(cols, rows) }, (_, j) => (cols - j) * (rows - j));
      const n = squares ? bySize.reduce((a, b) => a + b) : rows * (rows + 1) * cols * (cols + 1) / 4;
      const why = squares ? `Từ nhỏ đến lớn: ${bySize.join(" + ")} = ${n} hình vuông.` :
        rows === 1 ? "Theo độ rộng: 4 + 3 + 2 + 1 = 10 hình chữ nhật." : "Có 4 ô nhỏ, 2 hàng, 2 cột và cả khung lớn: 4 + 2 + 2 + 1 = 9 hình.";
      return { ...numberQuestion(seed, squares ? "Có tất cả bao nhiêu hình vuông?" : "Có bao nhiêu hình chữ nhật, tính cả hình vuông?", [], n, rule, why),
        diagram: { type: "grid-count", columns: cols, rows } };
    }
    case "cubes": {
      const heights = [[1, 2, 1], [3, 2, 1], [2, 3, 2, 1], [1, 2, 3, 4], [2, 4, 3, 2, 1]][i];
      const sum = heights.reduce((a, b) => a + b);
      return { ...numberQuestion(seed, "Mô hình có tất cả bao nhiêu khối lập phương?", [], sum, rule, `Cộng từng cột: ${heights.join(" + ")} = ${sum} khối.`),
        diagram: { type: "cubes", heights } };
    }
  }
}
