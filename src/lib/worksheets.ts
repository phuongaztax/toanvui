import type { Exercise } from "./exercise";
import type { Age, Attempt, Level } from "./learning";

// The page and row order follow “Toán tư duy mầm non”: top left, top right,
// bottom left, bottom right. Keep this order stable for saved mistake indexes.
export const sheetGroups = ["phep-tru", "cong-5", "tach-so", "gop-so", "cong-10"] as const;
export type SheetGroup = (typeof sheetGroups)[number];
export const groupLabels: Record<SheetGroup, string> = {
  "phep-tru": "Phép trừ", "cong-5": "Cộng đến 5", "tach-so": "Tách số", "gop-so": "Gộp số", "cong-10": "Tổng từ 6 đến 10",
};
export const sheetHeadings: Record<SheetGroup, string> = {
  "phep-tru": "Phép trừ trong phạm vi 10", "cong-5": "Phép cộng trong phạm vi 5", "tach-so": "Tách một nhóm thành hai phần",
  "gop-so": "Gộp hai phần thành một nhóm", "cong-10": "Phép cộng có tổng từ 6 đến 10",
};

export type SheetProblem = {
  a: number; b: number;
  left: string[]; right: string[];
  noun: string; subtractionOptions?: number[];
};
export type Worksheet = {
  kind: "sheet"; id: `sheet-${number}`; page: number; group: SheetGroup; level: Level; topic: "numbers";
  title: string; theme: string; art: string; cover: [string, string];
  items: [SheetProblem, SheetProblem, SheetProblem, SheetProblem];
};

function group(art: string, count: number) {
  const options = art.split(" ");
  return Array.from({ length: count }, (_, n) => options[n % options.length]);
}
function plus(a: number, b: number, l: string, r: string, noun: string): SheetProblem {
  return { a, b, left: group(l, a), right: group(r, b), noun };
}
function bond(a: number, b: number, image: string, noun: string) {
  return plus(a, b, image, image, noun);
}
function minus(a: number, b: number, sweet: string, choices: number[]): SheetProblem {
  return { a, b, left: group(sweet, a), right: [], noun: "viên kẹo", subtractionOptions: choices };
}
function sheet(page: number, group: SheetGroup, theme: string, cover: Worksheet["cover"], items: Worksheet["items"]): Worksheet {
  return {
    kind: "sheet", id: `sheet-${page}`, page, group, topic: "numbers", theme, cover, items,
    level: page <= 6 || page === 8 || page === 10 ? "de" : page < 12 ? "trung-binh" : "kho",
    art: `sheets/${cover[0]}`, title: `Phiếu ${page} · ${theme}`,
  };
}
export const worksheets: Worksheet[] = [
  sheet(1, "phep-tru", "Bánh kẹo", ["sweetLemon", "sweetPink"], [
    minus(2, 1, "sweetPink", [3, 2, 1]), minus(2, 2, "sweetLemon", [4, 2, 0]),
    minus(3, 1, "sweetYellow", [2, 1, 5]), minus(3, 2, "sweetGrape", [1, 0, 3]),
  ]),
  sheet(2, "cong-5", "Sinh vật biển", ["fishBlue", "starfish"], [
    plus(2, 3, "fishBlue fishPink", "starfish", "sinh vật biển"), plus(2, 2, "shellGreen shellPink", "seahorse seahorse2", "sinh vật biển"),
    plus(3, 1, "stripeFish", "shark", "chú cá"), plus(1, 3, "octopus", "puffer", "sinh vật biển"),
  ]),
  sheet(3, "cong-5", "Trái cây và rau củ", ["redApple", "pear"], [
    plus(2, 3, "durian", "yellowFruit", "quả"), plus(2, 2, "cherry", "tangerine", "quả"),
    plus(3, 1, "strawberry", "melon", "quả"), plus(1, 3, "redApple", "pear", "quả"),
  ]),
  sheet(4, "cong-5", "Động vật nuôi", ["cow", "hen"], [
    plus(1, 2, "cow", "goat", "con vật"), plus(1, 1, "horse", "donkey", "con vật"),
    plus(2, 1, "lamb", "hen", "con vật"), plus(1, 4, "pig", "turkey", "con vật"),
  ]),
  sheet(5, "cong-5", "Phương tiện giao thông", ["fire", "excavator"], [
    plus(1, 1, "fire", "loader", "chiếc xe"), plus(1, 2, "lorry", "excavator", "chiếc xe"),
    plus(1, 3, "roller", "police", "chiếc xe"), plus(1, 4, "heli", "racer", "phương tiện"),
  ]),
  sheet(6, "cong-5", "Động vật hoang dã", ["monkey", "giraffe"], [
    plus(3, 2, "piglet", "hippo", "con vật"), plus(4, 1, "monkey", "giraffe", "con vật"),
    plus(0, 5, "", "panda", "chú gấu trúc"), plus(5, 0, "frog", "", "chú ếch"),
  ]),
  sheet(7, "tach-so", "Tiệm kem vui vẻ", ["coneRed", "iceBlue"], [
    bond(2, 3, "coneRed", "chiếc kem"), bond(3, 2, "iceBlue", "que kem"),
    bond(4, 1, "iceMelon", "que kem"), bond(1, 5, "iceYellow", "que kem"),
  ]),
  sheet(8, "tach-so", "Bánh và kem", ["cupcake", "swirl"], [
    bond(1, 1, "cupcake", "chiếc bánh"), bond(1, 2, "swirl", "chiếc kem"),
    bond(2, 1, "icePink", "chiếc kem"), bond(1, 3, "iceViolet", "que kem"),
  ]),
  sheet(9, "tach-so", "Tách nhóm 7 chiếc bánh", ["hearts", "doughnut"], [
    bond(1, 6, "hearts", "chiếc bánh"), bond(2, 5, "cookie", "chiếc bánh"),
    bond(3, 4, "macaron", "chiếc bánh"), bond(4, 3, "doughnut", "chiếc bánh"),
  ]),
  sheet(10, "gop-so", "Cùng bé du ngoạn", ["sail", "balloon"], [
    bond(1, 1, "fireFlat", "xe cứu hỏa"), bond(1, 2, "chopper", "máy bay trực thăng"),
    bond(2, 1, "balloon", "khinh khí cầu"), bond(2, 2, "sail", "thuyền buồm"),
  ]),
  sheet(11, "gop-so", "Xe và trực thăng", ["train", "bus"], [
    bond(3, 3, "train", "đầu tàu"), bond(4, 2, "bus", "xe buýt"),
    bond(6, 1, "van", "xe tải"), bond(5, 2, "heliRed", "máy bay trực thăng"),
  ]),
  sheet(12, "cong-10", "Kẹo nhiều màu", ["sugar", "sweetYellow"], [
    plus(3, 3, "sugar", "bonbon", "viên kẹo"), plus(3, 4, "wrap", "pastille", "viên kẹo"),
    plus(3, 5, "mint", "sweetYellow", "viên kẹo"), plus(3, 6, "sweetLemon", "sweetGrape", "viên kẹo"),
  ]),
  sheet(13, "cong-10", "Bánh quy Giáng sinh", ["ginger", "tree"], [
    plus(1, 7, "ginger", "pine", "chiếc bánh"), plus(1, 8, "tree", "heartCookie", "chiếc bánh"),
    plus(1, 9, "sock", "chocolate", "món bánh kẹo"), plus(2, 4, "bell", "bauble", "chiếc bánh"),
  ]),
  sheet(14, "cong-10", "Tiệm bánh ngọt", ["chip", "heart"], [
    plus(5, 3, "chip", "ginger", "chiếc bánh"), plus(5, 4, "heart", "cocoa", "chiếc bánh"),
    plus(5, 5, "chocHeart", "heartSquare", "chiếc bánh"), plus(6, 0, "ring", "", "chiếc bánh"),
  ]),
  sheet(15, "cong-10", "Bạn nhỏ trong rừng", ["tiger", "bunny"], [
    plus(4, 6, "tiger", "mouse", "con vật"), plus(9, 1, "chick", "leopard", "con vật"),
    plus(2, 7, "bear", "bunny", "con vật"), plus(3, 3, "wolf", "platypus", "con vật"),
  ]),
  sheet(16, "cong-10", "Vườn thú của bé", ["littlePanda", "tallGiraffe"], [
    plus(6, 0, "littleMonkey", "", "chú khỉ"), plus(4, 5, "littlePanda", "croc", "con vật"),
    plus(3, 4, "tiger", "zebra", "con vật"), plus(7, 1, "snake", "tallGiraffe", "con vật"),
  ]),
];

export const isBond = (type: SheetGroup) => type === "tach-so" || type === "gop-so";
export const findWorksheet = (id: string) => worksheets.find((s) => s.id === id);
export function completedSheets(age: Age, attempts: Attempt[]) {
  const ids = new Set(attempts.filter((a) => a.age === age).map((a) => a.activity));
  return worksheets.filter((s) => ids.has(s.id));
}
export function filteredSheets(group: string | null) {
  return sheetGroups.some((g) => g === group) ? worksheets.filter((s) => s.group === group) : worksheets;
}

export type Field = "whole" | "left" | "right";
export const fieldNames: Record<Field, string> = { whole: "Tất cả", left: "Nhóm bên trái", right: "Nhóm bên phải" };
export const fieldCues: Record<Field, string> = {
  whole: "Đếm tất cả các hình trong khung lớn rồi điền số vào ô vuông.",
  left: "Đếm nhóm bên trái rồi điền số vào ô tròn bên trái.",
  right: "Đếm nhóm bên phải rồi điền số vào ô tròn bên phải.",
};
export function bondOrder(type: SheetGroup): Field[] {
  return type === "tach-so" ? ["whole", "left", "right"] : ["left", "right", "whole"];
}
export function fieldImages(p: SheetProblem, field: Field) {
  return field === "whole" ? [...p.left, ...p.right] : p[field];
}
export const invitations = {
  "phep-tru": "Chạm vào kẹo để gạch bớt. Chạm lần nữa để bỏ dấu gạch.",
  "cong-5": "Chạm vào từng hình để đếm cả hai nhóm rồi chọn kết quả nhé!",
  "cong-10": "Chạm vào từng hình để đếm cả hai nhóm rồi chọn kết quả nhé!",
  "tach-so": "Đếm từng khung và điền đủ ba ô. Ô vuông là tất cả, ô tròn là từng phần.",
  "gop-so": "Đếm từng khung và điền đủ ba ô. Ô tròn là từng phần, ô vuông là tất cả.",
};

export function sheetDeck(sheet: Worksheet): Exercise[] {
  return sheet.items.map((p) => {
    const { a, b, noun } = p;
    const subtract = sheet.group === "phep-tru";
    const bond = isBond(sheet.group);
    const split = sheet.group === "tach-so";
    const zero = a === 0 || b === 0;
    const total = subtract ? a - b : a + b;
    const symbol = subtract ? "−" : "+";
    const choices = p.subtractionOptions ?? (bond ? [1, 2, 3, 4, 5, 6, 7] : sheet.group === "cong-5" ? [1, 2, 3, 4, 5] : [6, 7, 8, 9, 10]);
    const prompt = bond ? (split ? "Tách thành hai nhóm như thế nào?" : "Gộp hai nhóm được bao nhiêu?") :
      subtract ? `Gạch bớt ${b} viên kẹo. Còn mấy viên?` : `Có tất cả bao nhiêu ${noun}?`;
    const hint = bond ? "Chỉ đếm các hình trong khung đang sáng. Đếm xong, chọn số ở bên dưới nhé!" :
      subtract ? "Chỉ đếm những viên kẹo chưa gạch. Nếu đã gạch hết, bé chọn số không nhé!" :
      zero ? "Một nhóm trống. Bé chỉ cần đếm nhóm có hình nhé!" :
      "Đếm nhóm bên trái, rồi đếm tiếp từng hình bên phải. Đừng đếm lại từ một nhé!";
    const answerText = split ? `${total} tách thành ${a} và ${b}.` : `${a} ${subtract ? "trừ" : "cộng"} ${b} bằng ${total}.`;
    return {
      prompt, hint, choices, answer: choices.indexOf(total), scene: [a, symbol, b, "=", "?"],
      countAlong: !bond && !subtract,
      explanation: split ? `${total} = ${a} + ${b}` : `${a} ${symbol} ${b} = ${total}`,
      narration: {
        question: bond ? `${prompt} ${fieldCues[split ? "whole" : "left"]}` : subtract ? prompt : `${prompt} ${a} cộng ${b} bằng mấy?`,
        answer: `Đúng rồi! ${answerText}`,
      },
    };
  });
}
