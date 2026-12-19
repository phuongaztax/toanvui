import { choices, colors, countItems, mix, numberQuestion, pic, type Exercise, type Piece, type Picture } from "./exercise";
import type { LessonId } from "./learning";

function compare(left: number, right: number, hint: string, a: Piece = left, b: Piece = right, units = ""): Exercise {
  const symbol = left > right ? ">" : left < right ? "<" : "=";
  return { prompt: "Điền dấu nào vào ô trống?", scene: [a, "?", b], choices: ["<", "=", ">"],
    answer: left > right ? 2 : left < right ? 0 : 1, hint, explanation: `${left}${units} ${symbol} ${right}${units}` };
}

const objects: Picture[] = [...countItems, "berry", "orange", "gift", "star", "banana", "butterfly", "bird"];
export function comparisonExercise(id: LessonId, i: number, seed: number, series = 0): Exercise | undefined {
  const k = i + 5 * series, item = objects[k % objects.length];
  const big = (i + series) % 2 === 0;
  switch (id) {
    case "size": case "towers": case "strips": case "quantity": {
      const [noun, high, low, hint] = {
        size: ["Hình", "to", "nhỏ", "Hãy xem hình nào chiếm nhiều chỗ hơn, hình đó to hơn."],
        towers: ["Tháp", "cao", "thấp", "Nhìn từ chân tháp lên đỉnh, đỉnh cao hơn là tháp cao hơn."],
        strips: ["Thanh", "dài", "ngắn", "Nhìn từ đầu đến cuối mỗi thanh. Thanh vươn xa hơn là thanh dài hơn."],
        quantity: ["Nhóm", "nhiều hình", "ít hình", "Đếm từng nhóm. Nhóm có số lớn hơn là nhóm nhiều hơn."],
      }[id];
      const token = (more: boolean): Piece => {
        if (id === "size") return pic(item, undefined, more ? 1 : .43 + series * .04);
        if (id === "quantity") return pic(item, more ? 3 + i % 3 : 1 + k % 2);
        return { kind: "bar", vertical: id === "towers", length: more ? 5 - (series % 2) : 1 + k % 3, color: colors[(k + (more ? 0 : 2)) % 5] };
      };
      const word = big ? high : low;
      return choices(seed, `${noun} nào ${word} hơn?`, [], token(big), [token(!big)], hint, `${noun} này ${word} hơn.`);
    }
    case "same": case "moreOne": case "lessOne": {
      const diff = id === "same" ? 0 : id === "moreOne" ? 1 : -1;
      const n = diff === 0 ? [1, 2, 4, 3, 5][i] : diff === 1 ? 1 + k % 4 : 2 + k % 4;
      const other = objects[(k + series + 1) % objects.length];
      const ask = diff === 0 ? "Nhóm nào có số lượng bằng nhóm trên?" : `Nhóm nào ${diff > 0 ? "nhiều" : "ít"} hơn nhóm trên 1 hình?`;
      const hint = diff === 0 ? "Đếm số hình ở trên trước, rồi tìm nhóm có cùng số hình bên dưới nhé!" :
        diff === 1 ? "Đếm các hình ở trên rồi đếm thêm một." : "Đếm nhóm trên rồi bớt đi một nhé!";
      const distractors = mix([1, 2, 3, 4, 5].filter((x) => x !== n + diff), seed).slice(0, 2);
      return choices(seed, ask, [pic(item, n)], pic(other, n + diff), distractors.map((x) => pic(other, x)), hint,
        diff === 0 ? `Cả hai nhóm đều có ${n} hình.` : `${n} ${diff > 0 ? "thêm" : "bớt"} 1 là ${n + diff}.`);
    }
    case "tallest": {
      const bar = (length: number, j: number): Piece => ({ kind: "bar", length, vertical: true, color: colors[(i + j) % 5] });
      const high = bar(5, 0), low = bar(1 + series % 2, 1), mid = bar(series < 2 ? 3 : 4, 2);
      return choices(seed, `Tháp nào ${big ? "cao" : "thấp"} nhất?`, [], big ? high : low, [mid, big ? low : high],
        "So sánh đỉnh của cả ba tháp. Tháp có nhiều khối hơn sẽ cao hơn.", `Tháp này ${big ? "cao" : "thấp"} nhất trong ba tháp.`);
    }
    case "middleSize": return choices(seed, "Hình nào có kích thước vừa?", [], pic(item, undefined, .67),
      [pic(item, undefined, .38), pic(item)], "Loại hình to nhất và hình nhỏ nhất, bé còn lại hình cỡ vừa.", "Hình này không to nhất, cũng không nhỏ nhất.");
    case "extremes": case "order10": case "order100": {
      const descending = id === "order100";
      const nums = mix(Array.from({ length: descending ? 90 : 10 }, (_, n) => n + (descending ? 10 : 1)), seed).slice(0, 3);
      const [a, b, c] = [...nums].sort((x, y) => x - y);
      if (id === "extremes") return choices(seed, `Số nào ${big ? "lớn nhất" : "bé nhất"}?`, [], big ? c : a, [b, big ? a : c],
        "Khi đếm từ một, số nào đọc sau thì lớn hơn.", `${a} < ${b} < ${c}`);
      const order = (x: number, y: number, z: number) => [x, y, z].join(" · ");
      return choices(seed, descending ? "Dãy nào xếp từ lớn đến bé?" : "Dãy nào xếp từ bé đến lớn?", nums,
        descending ? order(c, b, a) : order(a, b, c), [order(a, c, b), order(b, a, c)],
        descending ? "Tìm số lớn nhất rồi chọn số nhỏ hơn ở mỗi bước." : "Bắt đầu bằng số bé nhất, sau đó chọn số lớn hơn ở mỗi bước.",
        descending ? `${c} > ${b} > ${a}` : `${a} < ${b} < ${c}`);
    }
    case "signs": case "compare100": {
      const small = id === "signs";
      const a = small ? (k * 3 + 4) % 11 : 13 + (k * 13 + 32) % 77;
      const b = k % 5 === 2 ? a : small ? (k * 4 + 7) % 11 : a + (big ? 1 : -1) * (1 + k % 9);
      return compare(a, b, small ? "Miệng rộng của dấu quay về phía số lớn. Hai số giống nhau thì dùng dấu bằng." : "So sánh hàng chục trước. Nếu bằng nhau, hãy so sánh hàng đơn vị.");
    }
    case "difference": case "distance": {
      const images = id === "difference";
      const a = images ? [3, 4, 6, 7, 10][i] : 35 + (k * 17) % 65;
      const b = images ? 1 + k % (a - 1) : 11 + k * 9 % (a - 11);
      return numberQuestion(seed, images ? "Nhóm bên trái nhiều hơn mấy hình?" : "Hai số này hơn kém nhau bao nhiêu?",
        images ? [pic(item, a), "|", pic(item, b)] : [b, "↔", a], a - b, images ? "Ghép mỗi hình bên phải với một hình bên trái rồi đếm phần còn dư." : "Tìm hiệu bằng cách lấy số lớn trừ số bé.", `${a} − ${b} = ${a - b}`);
    }
    case "measures": {
      const length = 2 + (3 * k + 1) % 8;
      return numberQuestion(seed, "Thanh này dài bằng mấy ô vuông?", [{ kind: "bar", units: true, length, color: colors[i] }], length,
        "Đếm từng ô từ đầu bên trái đến đầu bên phải.", `Thanh dài ${length} ô vuông.`, 1);
    }
    case "compare10": {
      const a = 3 + k % 5, b = 1 + k % 3, result = big ? a + b : a - b;
      return compare(result, Math.max(0, Math.min(10, result + (k % 3 - 1))), "Tính vế bên trái trước rồi so sánh với số bên phải.", `${a} ${big ? "+" : "−"} ${b}`);
    }
    case "between": {
      const a = 1 + k % 6, c = a + 2 + series % 2, b = a + 1 + series % 2;
      return choices(seed, "Số nào nằm giữa hai số này?", [a, "<", "?", "<", c], b, [a - i % 2, c + i % 2],
        "Chọn số lớn hơn số bên trái và bé hơn số bên phải.", `${a} < ${b} < ${c}`);
    }
    case "nearest": {
      const n = 1 + (k * 3 + 2) % 10, d = n < 4 ? 1 : n > 7 ? -1 : big ? 1 : -1;
      const other = mix(Array.from({ length: 11 }, (_, j) => j).filter((j) => Math.abs(j - n) > 1), seed).slice(0, 2);
      return choices(seed, "Số nào gần số trên nhất?", [n], n + d, other,
        "Hãy đếm xem cần đi mấy bước để đến từng số. Ít bước nhất là gần nhất.", `${n} và ${n + d} chỉ cách nhau 1 đơn vị.`);
    }
    case "rank": {
      const all = mix(["Gấu", "Thỏ", "Mèo"], seed);
      const [a, b, c] = all;
      const pos = k % 3;
      const ask = ["Ai cao nhất?", "Ai cao thứ hai?", "Ai thấp nhất?"][pos];
      return choices(seed, `${a} cao hơn ${b}. ${c} thấp hơn ${b}. ${ask}`, [], all[pos], all.filter((x) => x !== all[pos]),
        "Xếp ba bạn từ cao đến thấp. Bạn ở giữa thấp hơn một bạn và cao hơn bạn kia.", `Từ cao đến thấp: ${all.join(", ")}.`);
    }
    case "compareCalc": {
      const a = 7 + k, b = 2 + k % 9, d = 3 + k % 6, c = a + b + d + k % 3 - 1;
      return compare(a + b, c - d, "Tính kết quả ở mỗi bên trước, sau đó so sánh hai kết quả.", `${a} + ${b}`, `${c} − ${d}`);
    }
    case "lengthUnits": case "timeUnits": {
      const meters = id === "lengthUnits";
      const a = 1 + k % 4, units = a * (meters ? 100 : 60), b = units + (k % 5 - 2) * 10;
      return compare(units, b, meters ? "Đổi về cùng đơn vị. Một mét bằng một trăm xăng-ti-mét." : "Đổi về cùng đơn vị. Một giờ bằng sáu mươi phút.", `${a} ${meters ? "m" : "giờ"}`, `${b} ${meters ? "cm" : "phút"}`, meters ? " cm" : " phút");
    }
    case "products": {
      const a = [2, 3, 5][k % 3], b = 1 + k % 5, c = 2 + k % 3, d = Math.max(1, a * b + i - 2);
      return compare(a * b, d, "Tính tích bên trái, tính thương bên phải rồi so sánh hai kết quả.", `${a} × ${b}`, `${d * c} : ${c}`);
    }
    case "compareFractions": {
      const d = 4 + k % 6, a = 1 + k % (d - 1), b = 1 + (k + 1 + series) % (d - 1);
      const x = `${a}/${d}`, y = `${b}/${d}`;
      return { ...compare(a, b, "Khi hai mẫu số bằng nhau, so sánh hai tử số ở trên.", x, y),
        explanation: `${x} ${a > b ? ">" : a < b ? "<" : "="} ${y}` };
    }
    case "bestValue": {
      const a = 2 + k % 4, b = 3 + i, product = a * b;
      const vals = [product, product + (k % 3 === 0 ? -2 : 1), product + (k % 3 === 2 ? 2 : -1)];
      const expr = [`${a} × ${b}`, `${vals[1] - 3} + 3`, `${vals[2] + 5} − 5`];
      const index = vals.indexOf(Math.max(...vals));
      return choices(seed, "Phép tính nào có kết quả lớn nhất?", [], expr[index], expr.filter((_, n) => n !== index),
        "Tính riêng ba kết quả, sau đó chọn kết quả lớn nhất.", `${expr[index]} = ${vals[index]}, lớn hơn cả hai kết quả còn lại.`);
    }
  }
}
