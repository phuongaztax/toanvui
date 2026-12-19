import { choices, colorNames, colors, mix, numberQuestion, pic, pictureNames, shape, shapeNames, type Exercise, type Picture, type Shape } from "./exercise";
import type { LessonId } from "./learning";

const flat: Shape[] = ["circle", "square", "triangle", "rectangle"];
const solid: Shape[] = ["sphere", "cube", "cylinder", "cone"];
const polygons: Shape[] = ["triangle", "square", "rectangle", "pentagon", "hexagon"];
const edgeNumbers = [3, 4, 4, 5, 6];
const icons: Picture[] = ["apple", "bird", "butterfly", "fish", "car", "berry", "flower", "banana", "gift", "clock", "star", "ball"];
const around: [Picture, Shape, string][] = [
  ["clock", "circle", "Mặt đồng hồ"], ["window", "square", "Khung cửa sổ"], ["roof", "triangle", "Mái nhà"],
  ["door", "rectangle", "Cánh cửa"], ["orange", "circle", "Đường viền quả cam"],
];
const realSolids: [Picture, Shape, string][] = [
  ["ball", "sphere", "Quả bóng"], ["gift", "cube", "Hộp quà"], ["can", "cylinder", "Lon nước"],
  ["hat", "cone", "Mũ sinh nhật"], ["orange", "sphere", "Quả cam"],
];
const clues: Record<Shape, string> = {
  circle: "Hình tròn có đường bao cong khép kín, không có góc.",
  square: "Hình vuông có bốn cạnh dài bằng nhau và bốn góc vuông.",
  triangle: "Đếm ba cạnh và ba góc để tìm hình tam giác nhé!",
  rectangle: "Tìm hình có hai cạnh dài và hai cạnh ngắn, với bốn góc vuông.",
  pentagon: "Hình ngũ giác có năm cạnh.", hexagon: "Hình lục giác có sáu cạnh.",
  sphere: "Khối cầu tròn như quả bóng và lăn được về mọi phía.",
  cube: "Khối lập phương có sáu mặt đều là hình vuông.",
  cylinder: "Khối trụ có hai mặt đáy tròn giống nhau.",
  cone: "Khối nón có một đáy tròn và một đỉnh nhọn.",
};
function time(h: number, m: number) {
  return `${(h + Math.floor(m / 60)) % 12 || 12}:${String(m % 60).padStart(2, "0")}`;
}

export function geometryExercise(id: LessonId, i: number, seed: number, series = 0): Exercise | undefined {
  const k = i + series * 5;
  switch (id) {
    case "basic": case "others": case "twins": case "around": case "solids": case "realSolids": {
      const isSolid = id === "solids" || id === "realSolids";
      const pool = isSolid ? solid : flat;
      const thing = id === "realSolids" ? realSolids[i] : id === "around" ? around[i] : null;
      const intro = id === "basic" || id === "others";
      const index = intro ? (id === "basic" ? 0 : 2) + k % 2 : k % 4;
      const target = thing?.[1] ?? pool[index];
      const others = intro && i < 3 ? [pool[index % 2 ? index - 1 : index + 1]] :
        mix(pool.filter((s) => s !== target && !(target === "rectangle" && s === "square")), seed).slice(0, 2);
      if (thing && series % 2 === 1) {
        const objects = (isSolid ? realSolids : around).filter(([, name]) => name !== target);
        return choices(seed, isSolid ? "Đồ vật nào giống khối mẫu?" : "Đồ vật nào có dạng giống hình mẫu?", [shape(target, k + series)], pic(thing[0]),
          mix(objects, seed).slice(0, 2).map(([p]) => pic(p)), clues[target], `${thing[2]} có dạng ${shapeNames[target]}.`);
      }
      const prompt = thing ? `${thing[2]} giống ${isSolid ? "khối" : "hình"} nào?` : id === "twins" ? "Hình nào có cùng hình dạng?" : `Đâu là ${shapeNames[target]}?`;
      const scene = thing ? [pic(thing[0])] : isSolid ? [] : [shape(target, i + series, intro)];
      return choices(seed, prompt, scene, shape(target, i + series + 1), others.map((o, j) => shape(o, i + series + j + 2)), clues[target], `Đây là ${shapeNames[target]}.`);
    }
    case "position": case "vertical": case "neighbor": {
      const vertical = id === "vertical";
      const items = mix(icons, seed).slice(0, vertical ? 2 : 3);
      const place = k % items.length;
      const word = vertical ? ["ở trên", "ở dưới"][place] : ["ngoài cùng bên trái", "ở giữa", "ngoài cùng bên phải"][place];
      let ask = `Hình nào ${word}?`;
      if (id === "neighbor") {
        const direction = place === 0 || (place === 1 && k % 2 === 0) ? -1 : 1;
        ask = `Hình nào ở ngay bên ${direction < 0 ? "trái" : "phải"} ${pictureNames[items[place - direction]]}?`;
      }
      const hint = vertical ? "Nhìn từ trên xuống dưới. Hình đầu tiên ở trên, hình thứ hai ở dưới." : id === "neighbor" ?
        "Tìm hình được nhắc đến, rồi đi đúng một bước về phía được hỏi." : "Nhìn từ trái sang phải. Hình thứ hai nằm ở giữa hai hình kia.";
      return { ...choices(seed, ask, items.map((p) => pic(p)), pic(items[place]), items.filter((_, n) => n !== place).map((p) => pic(p)),
        hint, `Đó là ${pictureNames[items[place]]}.`), layout: vertical ? "vertical" : undefined };
    }
    case "shadow": {
      const name = icons[k % icons.length];
      const options = mix(icons.filter((item) => item !== name), seed).slice(0, 2);
      return { ...choices(seed, "Chiếc bóng này của hình nào?", [pic(name)], pic(name), options.map((x) => pic(x)),
        "Nhìn kỹ đường viền của chiếc bóng rồi so với từng hình bên dưới nhé!", `Đó là bóng của ${pictureNames[name]}.`), layout: "shadow" };
    }
    case "shapeColor": {
      const target = flat[k % 4], color = colors[i];
      return choices(seed, "Hình nào giống hệt hình mẫu?", [shape(target, i)], shape(target, i),
        [shape(target, i + 1), shape(flat[(k + 1) % 4], i)], "Tìm hình giống mẫu cả về hình dạng lẫn màu sắc.",
        `Cả hai đều là ${shapeNames[target]} màu ${colorNames[color]}.`);
    }
    case "edges": case "points": {
      const n = edgeNumbers[i], unit = id === "edges" ? "cạnh" : "đỉnh";
      return numberQuestion(seed, `Hình này có mấy ${unit}?`, [shape(polygons[i], i + series)], n,
        id === "edges" ? "Lần theo đường viền, đếm từng đoạn thẳng một lần nhé!" : "Đếm từng góc, nơi hai cạnh gặp nhau, mỗi góc là một đỉnh.", `Hình này có ${n} ${unit}.`, 1);
    }
    case "totalEdges": {
      const j = (i + series + 1) % 5;
      const n = edgeNumbers[i], m = edgeNumbers[j];
      return numberQuestion(seed, "Hai hình có tất cả mấy cạnh?", [shape(polygons[i], i), shape(polygons[j], i + 2)], n + m,
        "Đếm số cạnh của từng hình trước rồi cộng hai số lại.", `${n} + ${m} = ${n + m} cạnh.`);
    }
    case "shapeCount": case "hunt": case "twoTraits": {
      const small = id === "shapeCount", useColor = id === "twoTraits";
      const target = flat[k % 4], n = 1 + (i + series) % (small ? 3 : 4);
      const pool = flat.filter((name) => name !== target && !(target === "rectangle" && name === "square"));
      const scene = mix(Array.from({ length: small ? 5 : 8 }, (_, j) => {
        if (j < n) return shape(target, useColor ? i : j + series);
        if (useColor && j % 2 === 0) return shape(target, i + 1);
        return shape(pool[j % pool.length], useColor ? i : j);
      }), seed);
      const label = `${shapeNames[target]}${useColor ? ` màu ${colorNames[colors[i]]}` : ""}`;
      const hint = useColor ? "Tìm đúng hình trước, rồi chỉ đếm những hình có màu được hỏi." : "Chỉ đếm hình được hỏi, không cần để ý màu.";
      return { ...numberQuestion(seed, `Có bao nhiêu ${label}?`, scene, n, hint, `Có ${n} ${label}.`, 1, small ? 5 : 8), layout: small ? undefined : "collection" };
    }
    case "mirror": {
      const names = mix(icons, seed).slice(0, 3);
      const gap = k % 3;
      const row = [...names.map((x) => pic(x)), "|", ...[...names].reverse().map((x, n) => n === gap ? "?" : pic(x))];
      const target = names[2 - gap];
      return choices(seed, "Hình nào còn thiếu ở phía đối xứng?", row, pic(target), names.filter((p) => p !== target).map((p) => pic(p)),
        "Nhìn từ vạch giữa sang hai phía. Hai hình cách vạch bằng nhau phải giống nhau.", `Hai bên cùng có ${pictureNames[target]} ở vị trí này.`);
    }
    case "angle": {
      const degrees = [90, 40, 125, 65, 145][i] + (i ? series * 4 : 0);
      const correct = degrees === 90 ? "Góc vuông" : degrees < 90 ? "Góc nhọn" : "Góc tù";
      return choices(seed, "Đây là loại góc nào?", [{ kind: "angle", degrees }], correct,
        ["Góc vuông", "Góc nhọn", "Góc tù"].filter((x) => x !== correct),
        "So với góc vuông ở góc quyển vở, góc nhọn nhỏ hơn, còn góc tù lớn hơn.", `${correct} có số đo ${degrees}° trong hình này.`);
    }
    case "perimeter": case "area": case "square": {
      const width = id === "square" ? 2 + k % 8 : [4, 5, 6, 7, 8][i] + series % 2;
      const height = id === "square" ? width : 1 + (i + series + 1) % (width - 1);
      const outline = id === "perimeter" || (id === "square" && (i + Math.floor(k / 8)) % 2 === 0);
      const prompt = id === "area" ? "Có bao nhiêu ô vuông tất cả?" : outline ? "Chu vi của hình là bao nhiêu xăng-ti-mét?" : "Diện tích hình vuông là bao nhiêu xăng-ti-mét vuông?";
      const value = outline ? (width + height) * 2 : width * height;
      const hint = outline ? "Cộng độ dài của cả bốn cạnh. Hai cạnh đối diện thì dài bằng nhau." : id === "area" ? "Nhân số ô trên một hàng với số hàng." : "Diện tích hình vuông bằng cạnh nhân với chính nó.";
      return numberQuestion(seed, prompt, [{ kind: "frame", width, height, grid: id === "area" }], value, hint,
        outline ? `(${width} + ${height}) × 2 = ${value} cm` : `${width} × ${height} = ${value} ${id === "area" ? "ô vuông" : "cm²"}`);
    }
    case "fraction": {
      const parts = 3 + k % 6, painted = 1 + Math.floor(k / 5) % (parts - 1);
      const result = `${painted}/${parts}`;
      return choices(seed, "Phần tô màu chiếm bao nhiêu phần của thanh?", [{ kind: "fraction", parts, painted }], result,
        [`${painted + 1}/${parts}`, `${painted}/${parts + 1}`], "Số phần đã tô ở trên gạch phân số. Tổng số phần bằng nhau ở dưới.",
        `Đã tô ${painted} trong ${parts} phần bằng nhau, tức ${result}.`);
    }
    case "missingSide": {
      const width = 4 + k % 6, height = 1 + (i + series) % (width - 1), perimeter = 2 * (width + height);
      return numberQuestion(seed, `Hình chữ nhật có chu vi ${perimeter} cm. Cạnh bị che dài mấy cm?`, [{ kind: "frame", width, height, hideWidth: true }], width,
        "Chia chu vi cho hai để tìm tổng chiều dài và chiều rộng, rồi trừ cạnh đã biết.", `${perimeter} : 2 − ${height} = ${width} cm.`);
    }
    case "cutout": {
      const w = 5 + k % 4, h = 3 + i % 3, x = 1 + series, y = 1 + i % 2;
      return numberQuestion(seed, "Phần màu xanh có bao nhiêu ô vuông?", [{ kind: "frame", width: w, height: h, grid: true, cut: [x, y] }], w * h - x * y,
        "Tính số ô của cả hình chữ nhật rồi trừ số ô màu trắng.", `${w} × ${h} − ${x} × ${y} = ${w * h - x * y} ô.`);
    }
    case "time": case "elapsed": {
      const hour = 1 + ([2, 7, 4, 6, 9][i] + series * 3) % 12, minute = [0, 0, 30, 15, 45][i];
      const advance = id === "elapsed" ? [15, 45, 30, 50, 25][i] + series * 5 : 0;
      const result = time(hour, minute + advance);
      return choices(seed, advance ? `Sau ${advance} phút nữa là mấy giờ?` : "Đồng hồ chỉ mấy giờ?", [{ kind: "clock", hour, minute }], result,
        [time(hour + 1, minute + advance), time(hour, minute + advance + 30)],
        advance ? "Đọc giờ hiện tại rồi cộng thêm số phút. Cứ đủ sáu mươi phút thì tăng một giờ." : "Kim ngắn chỉ giờ. Với kim dài, đếm từ số 12, mỗi bước giữa hai số là 5 phút.",
        advance ? `${time(hour, minute)} thêm ${advance} phút là ${result}.` : `${hour} giờ${minute ? ` ${minute} phút` : " đúng"}.`);
    }
  }
}
