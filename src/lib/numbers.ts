import type { LessonId } from "./learning";
import { choices, countItems, fruits, mix, numberQuestion, pic, pictureNames, type Exercise, type Picture } from "./exercise";

const counts = {
  count3: [2, 1, 3, 2, 3], count5: [4, 3, 5, 2, 4], zero: [0, 1, 0, 2, 0],
  count10: [6, 8, 7, 10, 9], count15: [11, 13, 12, 15, 14],
};
const sums = {
  add10: [[2, 1], [3, 2], [1, 5], [4, 3], [6, 4], [4, 2], [2, 6], [5, 2], [7, 2], [5, 5], [1, 2], [2, 3], [4, 4], [3, 6], [8, 2], [2, 2], [5, 1], [3, 5], [4, 5], [7, 3]],
  sub10: [[3, 1], [5, 3], [7, 2], [9, 4], [10, 3], [4, 2], [6, 1], [5, 4], [8, 2], [10, 6], [2, 1], [4, 3], [6, 4], [7, 5], [9, 3], [5, 1], [6, 3], [8, 3], [9, 2], [10, 5]],
  add20: [[8, 4], [7, 6], [9, 7], [8, 9], [6, 5], [9, 2], [8, 5], [7, 7], [9, 6], [9, 9], [7, 5], [6, 8], [8, 8], [9, 4], [5, 6], [8, 3], [4, 9], [6, 9], [9, 8], [7, 9]],
  sub20: [[11, 2], [13, 7], [16, 9], [12, 8], [17, 9], [11, 6], [12, 7], [13, 4], [14, 8], [15, 9], [12, 3], [13, 5], [14, 7], [15, 8], [16, 7], [11, 5], [15, 6], [12, 4], [14, 9], [16, 8]],
  add100: [[12, 23], [32, 19], [27, 38], [45, 39], [56, 44], [21, 36], [19, 15], [47, 23], [36, 52], [82, 18], [18, 21], [34, 47], [27, 49], [46, 25], [51, 39], [17, 32], [52, 19], [23, 48], [29, 57], [67, 29]],
  sub100: [[49, 24], [62, 37], [81, 29], [93, 56], [100, 64], [37, 15], [42, 26], [61, 23], [72, 38], [100, 27], [56, 24], [73, 38], [82, 19], [90, 63], [96, 58], [39, 17], [61, 28], [85, 49], [70, 36], [100, 49]],
};

// Derive the equation, picture counters and narration from one signed change.
function calculation(seed: number, start: number, change: number, limit: number, hint: string, picture?: Picture, story?: string): Exercise {
  const value = start + change;
  const amount = Math.abs(change);
  const op = change > 0 ? "+" : "−";
  const words = `${start} ${change > 0 ? "cộng" : "trừ"} ${amount}`;
  return {
    ...numberQuestion(seed, story ?? "Kết quả là bao nhiêu?", [start, op, amount, "=", "?"], value, hint,
      `${start} ${op} ${amount} = ${value}`, 0, limit),
    counters: picture ? { name: picture, start, change } : undefined,
    countAlong: !!picture && value > 0,
    narration: { question: story ?? `${words} bằng mấy?`, answer: `Đúng rồi! ${words} bằng ${value}.` },
  };
}

const objects: Picture[] = [...countItems, "berry", "orange", "star", "bird", "butterfly", "gift", "banana"];
export function numberExercise(id: LessonId, i: number, seed: number, series = 0): Exercise | undefined {
  const k = i + series * 5;
  const item = objects[(i + series * 3) % objects.length];
  switch (id) {
    case "count3": case "count5": case "zero": case "count10": case "count15": {
      const name = objects[(i + (id === "count5" ? 5 : 0) + series * 3) % objects.length];
      const noun = pictureNames[name];
      const n = counts[id][(i + series) % 5];
      const hint = id === "zero" ? "Nếu khung trống, không có gì cả, ta chọn số không nhé!" :
        id === "count15" ? "Mỗi hàng đầy có 5 hình. Đếm từng hàng rồi cộng lại nhé!" : `Chạm vào từng ${noun} để cùng đếm nhé!`;
      const q = numberQuestion(seed, `Có mấy ${noun}?`, [pic(name, n)], n, hint,
        n === 0 ? "Khung trống, vậy là không có hình nào!" : `Có ${n} ${noun}.`, 0, id === "count5" ? 5 : id === "count10" ? 10 : 15);
      q.countAlong = n > 0;
      if (id === "count3" || id === "zero") {
        q.choices = id === "count3" ? [1, 2, 3] : [0, 1, 2];
        q.answer = q.choices.indexOf(n);
      }
      return q;
    }
    case "find5": {
      const n = [1, 3, 2, 5, 4][i];
      const noun = pictureNames[item];
      return choices(seed, `Nhóm nào có ${n} ${noun}?`, [n], pic(item, n), [pic(item, n % 5 + 1), pic(item, (n + 2) % 5 + 1)],
        "Chỉ vào từng hình trong mỗi nhóm. Đếm chậm từ một nhé!", `Nhóm này có đúng ${n} ${noun}.`);
    }
    case "trail5": case "backward": {
      const down = id === "backward";
      const start = down ? 10 - (i + 2 * series) % 7 : series % 2 ? 0 : 1;
      const nums = Array.from({ length: 5 }, (_, p) => start + (down ? -p : p));
      const gap = [2, 3, 1, 4, 0][(i + series) % 5];
      return numberQuestion(seed, down ? "Đếm lùi, số nào còn thiếu?" : "Số nào còn thiếu?", nums.map((v, j) => j === gap ? "?" : v), nums[gap],
        down ? "Mỗi bước sang phải, bớt đi một đơn vị." : "Đếm từ trái sang phải, mỗi lần thêm một đơn vị nhé!", `Dãy đúng là ${nums.join(", ")}.`, 0, down ? 10 : 5);
    }
    case "selectCount": {
      const n = [1, 2, 3, 2, 4][i];
      const target = fruits[k % 4];
      const scene = mix(Array.from({ length: 5 }, (_, p) => pic(p < n ? target : fruits[(k + 1 + p % 3) % 4])), seed);
      return numberQuestion(seed, `Có mấy ${pictureNames[target]}?`, scene, n,
        "Nhìn lần lượt từng quả, chỉ đếm loại quả được hỏi nhé!", `Có ${n} ${pictureNames[target]}.`, 1, 5);
    }
    case "fill5": {
      const total = [3, 4, 5, 5, 5][i], missing = [1, 2, 3, 1, 2][i];
      const fruit = fruits[(series + i) % 4];
      return { ...numberQuestion(seed, `Cần thêm mấy quả để đủ ${total} quả?`,
        Array.from({ length: total }, (_, n) => n < total - missing ? pic(fruit) : "?"), missing,
        "Mỗi ô trống cần một quả. Bé đếm các ô trống nhé!", `${total - missing} thêm ${missing} là ${total}.`, 1, 5), layout: "fill" };
    }
    case "plus1": case "minus1": {
      const add = id === "plus1";
      const n = add ? (i + series) % 4 + 1 : [3, 2, 4, 5, 1][(i + series) % 5];
      const name: Picture = add ? ["fish", "bird", "butterfly"][(i + series * 2) % 3] as Picture :
        ["bird", "fish", "butterfly"][(i + series * 2) % 3] as Picture;
      const noun = pictureNames[name];
      if (add) return calculation(seed, n, 1, 5, "Dấu cộng nghĩa là thêm vào. Bé đếm cả bạn mới đến nhé!", name,
        `Có ${n} ${noun}, thêm 1 chú nữa. Có tất cả mấy chú?`);
      const action = name === "fish" ? "bơi đi" : "bay đi";
      const story = n === 1 ? `Chú ${noun.slice(4)} cuối cùng ${action}. Còn mấy chú?` : `Có ${n} ${noun}, 1 chú ${action}. Còn mấy chú?`;
      return calculation(seed, n, -1, 5, n === 1 ? "Không còn bạn nào. Bé chọn số không nhé!" :
        "Dấu trừ nghĩa là bớt đi. Bé chỉ đếm những bạn không bị gạch nhé!", name, story);
    }
    case "near10": {
      const n = (k + 1) % 9 + 1, after = k % 2 === 0;
      const value = n + (after ? 1 : -1);
      return numberQuestion(seed, `Số liền ${after ? "sau" : "trước"} ${n} là số nào?`, after ? [n - 1, n, "?"] : ["?", n, n + 1], value,
        after ? "Đếm thêm một bước từ số đã cho." : "Đếm lùi một bước từ số đã cho.", `Ba số liên tiếp là ${n - 1}, ${n}, ${n + 1}.`, 0, 10);
    }
    case "add10": case "sub10": case "add20": case "sub20": case "add100": case "sub100": {
      const [a, b] = sums[id][k];
      const add = id.startsWith("add");
      const hint = {
        add10: "Dấu cộng nghĩa là thêm vào. Đếm cả những hình có dấu cộng màu xanh nhé!",
        sub10: "Dấu trừ nghĩa là bớt đi. Không đếm những hình bị gạch. Còn lại mấy hình?",
        add20: `Tách ${b} thành ${10 - a} và ${a + b - 10}. Cộng cho tròn 10 trước nhé!`,
        sub20: `Bớt ${a - 10} để về 10, sau đó bớt tiếp ${b - a + 10}.`,
        add100: "Cộng hàng đơn vị trước. Nếu được 10 đơn vị thì nhớ thêm 1 chục.",
        sub100: "Trừ hàng đơn vị trước. Nếu chưa đủ, đổi 1 chục thành 10 đơn vị nhé!",
      }[id];
      const small = id === "add10" || id === "sub10";
      const limit = small ? 10 : id === "add20" || id === "sub20" ? 20 : 100;
      return calculation(seed, a, add ? b : -b, limit, hint, small ? item : undefined);
    }
    case "make10": case "unknown": {
      const a = id === "make10" ? 1 + (k * 4 + 2) % 9 : 11 + (7 * k) % 25;
      const sum = id === "make10" ? 10 : a + 5 + (k * 13) % 48;
      return numberQuestion(seed, "Điền số nào vào ô trống?", series < 2 ? [a, "+", "?", "=", sum] : ["?", "+", a, "=", sum], sum - a,
        "Lấy tổng ở bên phải trừ đi số đã biết ở bên trái.", `${a} + ${sum - a} = ${sum}`, 0, sum);
    }
    case "story10": {
      const add = k % 2 === 0;
      const [a, b] = sums[add ? "add10" : "sub10"][k];
      const n = add ? a + b : a - b;
      return numberQuestion(seed, `Mèo Hồng có ${a} quả táo, ${add ? "hái thêm" : "ăn mất"} ${b} quả. Giờ Mèo Hồng có mấy quả?`, [pic("apple", a)], n,
        add ? "Hái thêm là gộp lại, dùng phép cộng nhé!" : "Ăn mất là bớt đi. Ta dùng phép trừ nhé!", `${a} ${add ? "+" : "−"} ${b} = ${n} quả táo.`, 0, 10);
    }
    case "twoMoves": {
      const [a, b] = sums.add10[k];
      const c = 1 + (i + series) % (a + b - 1);
      return numberQuestion(seed, `Có ${a} chú chim, thêm ${b} chú đến rồi ${c} chú bay đi. Còn lại mấy chú?`, [a, "+", b, "−", c], a + b - c,
        "Gộp số chim ban đầu với số chim mới đến rồi bớt số chim bay đi.", `${a} + ${b} = ${a + b}, rồi ${a + b} − ${c} = ${a + b - c}.`, 0, 10);
    }
    case "tens": {
      const tens = 2 + (3 * k) % 8, ones = (k * 7 + 3) % 10, n = tens * 10 + ones;
      const askTens = k % 3 === 1;
      if (k % 3 === 0) return numberQuestion(seed, `${tens} chục và ${ones} đơn vị tạo thành số nào?`, [tens * 10, "+", ones], n,
        "Một chục là mười đơn vị. Viết chữ số hàng chục bên trái, hàng đơn vị bên phải.", `${tens * 10} + ${ones} = ${n}`, 10, 99);
      return numberQuestion(seed, `Chữ số hàng ${askTens ? "chục" : "đơn vị"} là số nào?`, [n], askTens ? tens : ones,
        "Hàng đơn vị ở bên phải, hàng chục ở ngay bên trái.", `${n} gồm ${tens} chục và ${ones} đơn vị.`, 0, 9);
    }
    case "multiply": case "divide": {
      const a = [2, 3, 5][k % 3], b = 2 + (k * 3 + 2) % 8;
      return id === "multiply" ? numberQuestion(seed, "Tính tích của hai số", [a, "×", b, "=", "?"], a * b,
        `Cộng số ${a} với chính nó, sao cho có ${b} số ${a} trong tổng.`, `${a} × ${b} = ${a * b}`) :
        numberQuestion(seed, `Chia đều ${a * b} quả cam cho ${a} bạn. Mỗi bạn được mấy quả?`, [a * b, ":", a, "=", "?"], b,
          `Tìm số mà khi nhân với ${a} thì được ${a * b}.`, `${a * b} : ${a} = ${b} quả.`);
    }
    case "story": {
      const a = [3, 5, 2, 4, 3][i], b = [4, 3, 6, 5, 8][i] + series, c = [2, 3, 5, 8, 9][i] + series;
      return numberQuestion(seed, `Có ${a} hộp, mỗi hộp ${b} quả cam. Mèo Hồng tặng bạn ${c} quả. Còn lại bao nhiêu quả?`, Array.from({ length: a }, () => pic("gift")), a * b - c,
        "Nhân số hộp với số quả trong mỗi hộp, rồi trừ số quả đã tặng.", `${a} × ${b} − ${c} = ${a * b - c} quả.`);
    }
  }
}
