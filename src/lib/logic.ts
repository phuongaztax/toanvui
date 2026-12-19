import type { LessonId } from "./learning";
import { animals, choices, colorNames, colors, countItems, fruits, mix, numberQuestion, pic, pictureNames, shape, type Exercise, type Picture } from "./exercise";

const toys: Picture[] = ["car", "ball", "gift"];
const images: Picture[] = [...fruits, ...animals, ...toys, "clock", "flower"];
const directions = [{ arrow: "→", x: 1, y: 0 }, { arrow: "←", x: -1, y: 0 }, { arrow: "↑", x: 0, y: -1 }, { arrow: "↓", x: 0, y: 1 }];

function routeQuestion(k: number, seed: number): Exercise {
  const start = k % 9;
  const trail = [start];
  const path: string[] = [];
  for (let step = 0; step < 2 + k % 2; step++) {
    const current = trail[trail.length - 1];
    const x = current % 3, y = Math.floor(current / 3);
    const options = directions.filter((d) => x + d.x >= 0 && x + d.x < 3 && y + d.y >= 0 && y + d.y < 3 && !trail.includes(current + d.x + d.y * 3));
    const direction = mix(options, seed + step)[0];
    trail.push(current + direction.x + direction.y * 3);
    path.push(direction.arrow);
  }
  const cells = mix(images, seed).slice(0, 9);
  cells[start] = "star";
  const target = cells[trail[trail.length - 1]];
  return {
    ...choices(seed, "Đi từ ngôi sao theo mũi tên. Bé tới hình nào?", cells.map((p) => pic(p)), pic(target),
      cells.filter((p) => p !== target && p !== "star").slice(0, 2).map((p) => pic(p)),
      "Đặt tay ở ngôi sao. Với mỗi mũi tên, dịch ngón tay một ô theo hướng đó.", `${path.join(" ")} dẫn tới ${pictureNames[target]}.`),
    layout: "route", directions: path,
  };
}

export function logicExercise(id: LessonId, i: number, seed: number, series = 0): Exercise | undefined {
  const k = i + 5 * series;
  const start = (k + 2 * series) % images.length;
  const [a, b, c] = series ? [images[start], images[(start + 1 + series) % images.length], images[(start + 6) % images.length]] :
    [countItems[i], countItems[(i + 1) % 5], countItems[(i + 2) % 5]];
  switch (id) {
    case "colors": {
      const name = colorNames[colors[i]];
      const model = (["circle", "square", "triangle", "rectangle"] as const)[series];
      const answer = series === 1 ? "circle" : "square";
      return choices(seed, "Hình nào có cùng màu với hình trên?", [shape(model, i)], shape(answer, i), [shape(answer, i + 1), shape(answer, i + 3)],
        `Hình mẫu có màu ${name}. Hãy chọn hình màu ${name} nhé!`, `Cả hai đều có màu ${name}.`);
    }
    case "odd": case "oddGroup": case "exclude": {
      const fruit = k % 2 === 1;
      const other = fruit ? fruits[k % fruits.length] : animals[k % animals.length];
      const group = mix(fruit ? animals : fruits, seed);
      const single = id === "odd" ? b : other;
      const ask = id === "odd" ? "Hình nào khác hai hình còn lại?" : id === "exclude" ?
        `Hình nào không phải là ${fruit ? "con vật" : "trái cây"}?` : "Hình nào không cùng nhóm?";
      return choices(seed, ask, [], pic(single), id === "odd" ? [pic(a), pic(a)] : [pic(group[0]), pic(group[1])],
        id === "odd" ? "Có hai hình giống hệt nhau. Hãy chọn hình không giống hai hình đó." : "Nhìn xem đâu là trái cây và đâu là con vật nhé!",
        id === "odd" ? `Chỉ có một ${pictureNames[single]}.` : fruit ? "Đây là trái cây, hai hình còn lại là con vật." : "Đây là con vật, hai hình còn lại là trái cây.");
    }
    case "kinds": case "belong": {
      const animal = k % 2 === 1;
      const pool = animal ? animals : fruits;
      const sample = Math.floor(k / 2) % pool.length;
      const group = [...pool.slice(sample), ...pool.slice(0, sample)];
      const other = mix(animal ? fruits : animals, seed)[0];
      const shown = series % 2 === 0 ? [pic(group[0])] : [pic(group[0]), pic(group[1])];
      const ask = id === "belong" ? "Hình nào cùng nhóm với mẫu ở trên?" : animal ? "Đâu là một con vật?" : "Đâu là một loại trái cây?";
      if (id === "belong") group[0] = group[shown.length];
      return choices(seed, ask, id === "belong" ? shown : [], pic(group[0]), [pic(other), pic(toys[k % 3])],
        animal ? "Tìm con vật có thể tự bơi hoặc bay nhé!" : "Trái cây mọc trên cây và có thể ăn được.",
        id === "belong" ? animal ? "Cả hai đều là con vật." : "Cả hai đều là trái cây." : `Đó là ${pictureNames[group[0]]}.`);
    }
    case "pairs": {
      const gap = k % 4, target = gap < 2 ? a : b;
      return { ...choices(seed, "Hình nào ghép thành một đôi?", [a, a, b, b].map((x, n) => n === gap ? "?" : pic(x)), pic(target), [pic(target === a ? b : a), pic(c)],
        "Mỗi hàng có hai hình giống hệt nhau. Nhìn hình bên cạnh dấu hỏi nhé!", `Cần thêm một ${pictureNames[target]} để thành đôi.`), layout: "pairs" };
    }
    case "colorRule": {
      const gap = (k + 1) % 5;
      const row = [i, i + series + 1, i, i + series + 1, i];
      return choices(seed, "Màu nào còn thiếu trong dãy?", row.map((n, j) => j === gap ? "?" : shape("circle", n)),
        shape("circle", row[gap]), [shape("circle", row[(gap + 1) % 2])],
        "Hai màu xuất hiện xen kẽ. Đọc tên từng màu rồi tìm màu bị che.", `Đó là màu ${colorNames[colors[row[gap] % 5]]}.`);
    }
    case "pair": case "missing": case "pattern3": case "abb": {
      const simple = id === "pair" || id === "missing";
      const unit = simple ? [a, b] : id === "pattern3" ? [a, b, c] : k % 2 ? [a, a, b] : [a, b, b];
      const sequence = [...unit, ...unit, ...unit].slice(0, simple ? 5 : 7);
      const gap = id === "pair" ? 4 : id === "missing" ? [2, 1, 3, 2, 1][i] : [6, 5, 4, 3, 6][i];
      const target = sequence[gap];
      const scene = sequence.map((name, j) => j === gap ? "?" : pic(name));
      return choices(seed, "Hình nào thay cho dấu hỏi?", scene, pic(target), (simple ? [a, b] : [a, b, c]).filter((x) => x !== target).map((x) => pic(x)),
        simple ? "Hai hình xuất hiện xen kẽ. Đọc tên từng hình để nghe quy luật nhé!" : "Tách dãy thành từng nhóm ba hình. Nhóm sau lặp lại giống nhóm trước.", `Ở đây cần một ${pictureNames[target]}.`);
    }
    case "matchGrid": case "grid": {
      const small = id === "matchGrid";
      const size = small ? 2 : 3;
      const unit = small ? [a, b] : [a, b, c];
      const gap = small ? k % 4 : (8 + k * 5) % 9;
      const sequence = Array.from({ length: size * size }, (_, j) => unit[(Math.floor(j / size) + j) % size]);
      const target = sequence[gap];
      return { ...choices(seed, "Ô trống cần hình nào?", sequence.map((n, j) => j === gap ? "?" : pic(n)), pic(target), unit.filter((x) => x !== target).map((x) => pic(x)),
        small ? "Mỗi hàng và mỗi cột đều phải có hai hình khác nhau." : "Mỗi hàng và mỗi cột phải có ba hình khác nhau.", `Ô này còn thiếu một ${pictureNames[target]}.`), layout: small ? "pairs" : "grid" };
    }
    case "path": return routeQuestion(k, seed);
    case "skip2": case "down2": case "skip": case "next": {
      const down = id === "down2";
      const step = id === "skip2" || down ? 2 : [3, 5, 4, 10, 6][i];
      const start = down ? 8 + k % 8 : id === "skip2" ? (k + 2) % 8 : k + 1;
      const increment = 1 + series;
      const nums = Array.from({ length: 5 }, (_, n) => start + (id === "next" ? n * (n - 1) / 2 + increment * n : n * (down ? -step : step)));
      const gap = id === "next" ? 4 : [4, 4, 3, 2, 1][i];
      const hint = id === "next" ? `Mỗi bước cộng nhiều hơn bước trước một đơn vị. Bước đầu tiên cộng ${increment}.` :
        down ? "Mỗi bước sang phải bớt đi hai đơn vị nhé!" : `Mỗi số bằng số đứng trước cộng thêm ${step}.`;
      return numberQuestion(seed, "Số nào thay cho dấu hỏi?", nums.map((n, j) => j === gap ? "?" : n), nums[gap], hint, `Dãy đúng là ${nums.join(", ")}.`);
    }
    case "mystery": case "pairSum": {
      const value = id === "pairSum" ? i + 1 : 6 + k % 13;
      const fruit: Picture = fruits[(i + series) % 4];
      return numberQuestion(seed, `Một ${pictureNames[fruit]} có giá trị bao nhiêu?`, [pic(fruit), "+", pic(fruit), "=", value * 2], value,
        "Hai quả giống nhau có giá trị bằng nhau. Chia đôi tổng để tìm giá trị một quả.", `${value} + ${value} = ${value * 2}`);
    }
    case "oddEven": {
      const even = k % 2 === 0, n = k * 3 + 12;
      return choices(seed, `Số nào là số ${even ? "chẵn" : "lẻ"}?`, [], n, [n - 1, n + 3], "Số chẵn có chữ số tận cùng là không, hai, bốn, sáu hoặc tám. Các số còn lại là số lẻ.", `${n} là số ${even ? "chẵn" : "lẻ"}.`);
    }
    case "reasoning": {
      const people = mix(["Thỏ", "Sóc", "Mèo"], 23 + k);
      const position = [0, 2, 1, 2, 0][(i + series) % 5];
      const [first, second, third] = people;
      const clues = i < 3 ? `${first} về trước ${second}. ${third} về sau ${second}.` : `${second} về trước ${third}. ${second} về sau ${first}.`;
      return choices(seed, `${clues} Ai về ${["đầu tiên", "thứ hai", "cuối cùng"][position]}?`, [], people[position], people.filter((_, j) => j !== position),
        "Xếp ba bạn thành hàng theo từng gợi ý. Bạn ở giữa về sau một bạn và về trước một bạn.", `Thứ tự là ${people.join(", ")}.`);
    }
    case "pyramid": {
      const x = i + 1 + series, y = [2, 4, 1, 3, 7][i], z = [3, 2, 5, 6, 8][i] + 2 * series;
      return numberQuestion(seed, "Số nào ở đỉnh kim tự tháp?", [{ kind: "pyramid", a: x, b: y, c: z }], x + 2 * y + z,
        "Mỗi ô bằng tổng hai ô nằm ngay bên dưới nó.", `${x + y} + ${y + z} = ${x + 2 * y + z}`);
    }
    case "matrix": {
      const rows = Array.from({ length: 3 }, (_, j) => {
        const x = 3 + k + j * 2, y = 2 + (i + j + series) % 8;
        return [x, y, x + y];
      });
      const gap = 6 + k % 3;
      const scene = rows.flat();
      const [x, y, sum] = rows[2];
      return { ...numberQuestion(seed, "Theo quy luật từng hàng, ô trống là số nào?", scene.map((n, j) => j === gap ? "?" : n), scene[gap],
        "Trong mỗi hàng, tổng của hai ô đầu bằng ô cuối. Nếu thiếu một số hạng, hãy lấy tổng trừ số còn lại.", `${x} + ${y} = ${sum}`), layout: "matrix" };
    }
    case "secret": {
      const x = 2 + k % 7, y = x + 1 + series;
      const left = fruits[k % 4], right = fruits[(k + 1) % 4];
      return { ...numberQuestion(seed, `Tìm giá trị của ${pictureNames[right]}`, [pic(left), "+", pic(left), "=", x * 2, pic(left), "+", pic(right), "=", x + y], y,
        "Chia đôi kết quả hàng trên để tìm quả thứ nhất. Lấy tổng ở hàng dưới trừ đi giá trị đó.", `${x * 2} : 2 = ${x}, rồi ${x + y} − ${x} = ${y}.`), layout: "secret" };
    }
    case "twoRules": {
      const up = 4 + i, down = 1 + series % 3;
      const row = [k + 1];
      for (let j = 1; j <= 5; j++) row.push(row[j - 1] + (j % 2 ? up : -down));
      return numberQuestion(seed, "Hai bước lặp lại. Số tiếp theo là gì?", [...row.slice(0, 5), "?"], row[5],
        "Từ số đầu đến số thứ hai là bước cộng. Từ số thứ hai đến số thứ ba là bước trừ. Lặp lại hai bước đó.",
        `Luân phiên cộng ${up}, trừ ${down}. Vậy ${row[4]} + ${up} = ${row[5]}.`);
    }
  }
}
