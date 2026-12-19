import { findIQ, iqLength, type IQActivity } from "./iq/catalog";
import { findWorksheet, type Worksheet } from "./worksheets";
import { isWorkshop, workshopInfo } from "./methods";

export const ages = ["3 - 4 tuổi", "5 - 6 tuổi", "7+ tuổi"] as const;
export type Age = 0 | 1 | 2;
export const avatars = ["boy", "girl", "cat", "bird", "fish", "butterfly"] as const;
export type Avatar = (typeof avatars)[number];
export type Profile = { name: string; age: Age; avatar: Avatar; sound: boolean };
export const defaultProfile: Profile = { name: "An", age: 0, avatar: "boy", sound: true };

export const topics = ["numbers", "shapes", "compare", "logic"] as const;
export type Topic = (typeof topics)[number];
export const topicNames: Record<Topic, string[]> = {
  numbers: ["Số và phép tính", "Số và phép tính", "Phép tính"],
  shapes: ["Hình dạng", "Hình khối", "Hình học"],
  compare: ["So sánh", "So sánh", "So sánh"],
  logic: ["Tư duy logic", "Tư duy logic", "Tư duy logic"],
};

export const levels = ["de", "trung-binh", "kho"] as const;
export type Level = (typeof levels)[number];
export const levelNames: Record<Level, string> = { de: "Dễ", "trung-binh": "Trung bình", kho: "Khó" };
export const practiceLengths = [5, 10, 15] as const;
export type PracticeLength = (typeof practiceLengths)[number];
export type Area = Topic | "all";

// Each row represents one level, from recognition to reasoning. Existing lesson
// IDs stay stable even when the lesson changes its position in the library.
type Skill = readonly [id: string, name: string, art: string];
type Stage = readonly [Skill, Skill, Skill];
type Curriculum = Record<Topic, readonly [Stage, Stage, Stage]>;
const curriculum = [
  {
    numbers: [
      [["count3", "Bé đếm đến 3", "apple"], ["count5", "Bé đếm đến 5", "bird"], ["zero", "Số 0 tròn xinh", "orange"]],
      [["find5", "Tìm nhóm đúng số", "flower"], ["trail5", "Số nào còn thiếu?", "numbers"], ["selectCount", "Đếm đúng loại quả", "berry"]],
      [["plus1", "Phép cộng: Thêm một bạn", "fish"], ["minus1", "Phép trừ: Bớt một bạn", "bird"], ["fill5", "Cần thêm mấy quả?", "apple"]],
    ],
    shapes: [
      [["basic", "Hình tròn và hình vuông", "ball"], ["others", "Tam giác và chữ nhật", "shapes"], ["twins", "Tìm hình giống nhau", "gift"]],
      [["around", "Hình dạng quanh bé", "clock"], ["position", "Trái, phải và ở giữa", "car"], ["vertical", "Ở trên hay ở dưới?", "bird"]],
      [["shadow", "Chiếc bóng bí mật", "butterfly"], ["shapeColor", "Đúng hình, đúng màu", "shapes"], ["shapeCount", "Đếm hình trong nhóm", "numbers"]],
    ],
    compare: [
      [["size", "To và nhỏ", "apple"], ["towers", "Cao và thấp", "numbers"], ["strips", "Dài và ngắn", "car"]],
      [["quantity", "Nhiều và ít", "compare"], ["same", "Số lượng bằng nhau", "butterfly"], ["tallest", "Tháp cao nhất, thấp nhất", "numbers"]],
      [["middleSize", "Tìm cỡ vừa", "ball"], ["moreOne", "Nhiều hơn một", "flower"], ["lessOne", "Ít hơn một", "berry"]],
    ],
    logic: [
      [["colors", "Màu sắc của bé", "ball"], ["odd", "Tìm hình khác biệt", "berry"], ["kinds", "Phân loại đồ vật", "gift"]],
      [["belong", "Tìm bạn cùng nhóm", "butterfly"], ["pairs", "Ghép thành từng đôi", "orange"], ["pair", "Hai bạn xen kẽ", "bird"]],
      [["missing", "Đoán vật bị che", "logic"], ["colorRule", "Dãy màu bí ẩn", "ball"], ["exclude", "Vật nào không thuộc nhóm?", "car"]],
    ],
  },
  {
    numbers: [
      [["count10", "Đếm đến 10", "fish"], ["count15", "Đếm đến 15", "flower"], ["near10", "Số liền trước, liền sau", "numbers"]],
      [["add10", "Cộng trong phạm vi 10", "apple"], ["sub10", "Trừ trong phạm vi 10", "orange"], ["backward", "Tập đếm lùi", "car"]],
      [["make10", "Hai số tạo thành 10", "ball"], ["story10", "Câu chuyện của Mèo Hồng", "cat"], ["twoMoves", "Thêm rồi bớt", "bird"]],
    ],
    shapes: [
      [["edges", "Đếm các cạnh", "shapes"], ["points", "Đếm các đỉnh", "star"], ["neighbor", "Ai ở bên cạnh?", "bird"]],
      [["solids", "Các khối quanh bé", "ball"], ["realSolids", "Đồ vật và hình khối", "gift"], ["hunt", "Thám tử tìm hình", "logic"]],
      [["twoTraits", "Lọc theo hình và màu", "shapes"], ["totalEdges", "Cộng số cạnh", "numbers"], ["mirror", "Hình trong gương", "butterfly"]],
    ],
    compare: [
      [["extremes", "Số lớn nhất, bé nhất", "numbers"], ["order10", "Sắp xếp các số", "bird"], ["measures", "Đo bằng ô vuông", "car"]],
      [["signs", "Lớn hơn, bé hơn, bằng nhau", "compare"], ["difference", "Nhiều hơn bao nhiêu?", "berry"], ["compare10", "So sánh sau khi tính", "apple"]],
      [["between", "Số nằm ở giữa", "numbers"], ["nearest", "Số nào gần nhất?", "clock"], ["rank", "Bạn nào cao hơn?", "cat"]],
    ],
    logic: [
      [["oddGroup", "Vật nào không cùng nhóm?", "butterfly"], ["matchGrid", "Ghép hình trong ô", "gift"], ["pattern3", "Quy luật ba hình", "logic"]],
      [["abb", "Quy luật lặp theo nhóm", "flower"], ["skip2", "Đếm cách 2", "numbers"], ["down2", "Đếm lùi cách 2", "car"]],
      [["grid", "Ô trống bí mật", "gift"], ["pairSum", "Hai quả giống nhau", "apple"], ["path", "Đi tìm kho báu", "cat"]],
    ],
  },
  {
    numbers: [
      [["tens", "Hàng chục và hàng đơn vị", "numbers"], ["add20", "Cộng qua 10", "apple"], ["sub20", "Trừ qua 10", "berry"]],
      [["add100", "Cộng trong phạm vi 100", "fish"], ["sub100", "Trừ trong phạm vi 100", "orange"], ["multiply", "Bảng nhân 2, 3 và 5", "numbers"]],
      [["divide", "Chia đều cho các bạn", "gift"], ["unknown", "Tìm số hạng còn thiếu", "logic"], ["story", "Bài toán hai bước", "cat"]],
    ],
    shapes: [
      [["angle", "Làm quen với góc", "shapes"], ["time", "Xem giờ trên đồng hồ", "clock"], ["area", "Diện tích theo ô vuông", "logic"]],
      [["perimeter", "Chu vi hình chữ nhật", "gift"], ["square", "Bí mật hình vuông", "numbers"], ["fraction", "Phân số qua hình vẽ", "ball"]],
      [["missingSide", "Tìm cạnh chưa biết", "shapes"], ["elapsed", "Thời gian trôi qua", "clock"], ["cutout", "Diện tích hình ghép", "logic"]],
    ],
    compare: [
      [["compare100", "So sánh số có hai chữ số", "numbers"], ["distance", "Khoảng cách giữa hai số", "bird"], ["order100", "Sắp xếp từ lớn đến bé", "car"]],
      [["compareCalc", "So sánh hai phép tính", "compare"], ["lengthUnits", "So sánh độ dài", "car"], ["timeUnits", "So sánh thời gian", "clock"]],
      [["products", "So sánh nhân và chia", "numbers"], ["compareFractions", "So sánh phân số", "ball"], ["bestValue", "Biểu thức lớn nhất", "compare"]],
    ],
    logic: [
      [["skip", "Đếm cách đều", "fish"], ["oddEven", "Số chẵn và số lẻ", "ball"], ["mystery", "Mật mã trái cây", "apple"]],
      [["reasoning", "Ai về đích trước?", "car"], ["next", "Quy luật tăng dần", "numbers"], ["pyramid", "Kim tự tháp số", "logic"]],
      [["matrix", "Quy luật theo hàng", "gift"], ["secret", "Giải mã hai hình", "orange"], ["twoRules", "Hai quy luật xen kẽ", "logic"]],
    ],
  },
] as const satisfies readonly [Curriculum, Curriculum, Curriculum];

export type LessonId = (typeof curriculum)[number][Topic][number][number][0];
export type Lesson = { kind: "lesson"; id: LessonId; title: string; art: string; topic: Topic; order: number; level: Level };
export function lessonsFor(age: Age): Lesson[] {
  return topics.flatMap((topic) => levels.flatMap((level, stage) =>
    curriculum[age][topic][stage].map(([id, title, art], i): Lesson => ({
      id, title, art, topic, level, order: stage * 3 + i + 1, kind: "lesson",
    }))));
}

export type Practice = {
  kind: "practice"; id: `practice:${Area}:${Level}:${PracticeLength}`;
  topic: Area; level: Level; length: PracticeLength; title: string;
};
export function practiceFor(age: Age, topic: Area, level: Level, length: PracticeLength): Practice {
  return {
    id: `practice:${topic}:${level}:${length}`, kind: "practice", topic, level, length,
    title: topic === "all" ? "Luyện tập tổng hợp" : `Luyện ${topicNames[topic][age].toLocaleLowerCase("vi")}`,
  };
}
function readPractice(age: Age, id: string): Practice | undefined {
  const [, area, stage, length] = id.split(":");
  const topic = area === "all" ? area : topics.find((t) => t === area);
  const level = levels.find((l) => l === stage);
  const count = practiceLengths.find((n) => String(n) === length);
  if (!topic || !level || !count) return;
  const result = practiceFor(age, topic, level, count);
  return id === result.id ? result : undefined;
}

export const games = [
  { kind: "game", id: "bubbles", title: "Bong bóng số", subtitle: "Nhanh mắt tìm số đúng" },
  { kind: "game", id: "memory", title: "Lật thẻ ghi nhớ", subtitle: "Tìm các cặp thẻ bí mật" },
  { kind: "game", id: "apples", title: "Hái táo cùng Mèo Hồng", subtitle: "Đếm và hái đủ số táo" },
] as const;
export const challenge = { kind: "game", id: "mix", title: "Thử thách 5 câu" } as const;
export type Game = (typeof games)[number] | typeof challenge;
export type Activity = Lesson | Game | Practice | Worksheet | IQActivity;
export function findActivity(age: Age, id: string): Activity | undefined {
  if (typeof id !== "string") return;
  if (id.startsWith("iq1-")) return findIQ(id);
  if (id.startsWith("sheet-")) return findWorksheet(id);
  if (id.startsWith("practice:")) return readPractice(age, id);
  return [...lessonsFor(age), ...games, challenge].find((a) => a.id === id);
}

export type Attempt = {
  id: string; activity: string; age: Age; firstTry: number; total: number; finishedAt: string;
  variant?: number; missed?: number[];
};
export function roundCount(id: string, age: Age) {
  if (isWorkshop(id)) return workshopInfo[id].total;
  if (id.startsWith("iq1-")) return findIQ(id) ? iqLength : 0;
  if (id.startsWith("sheet-")) return findWorksheet(id)?.items.length ?? 0;
  if (id.startsWith("practice:")) return readPractice(age, id)?.length ?? 0;
  return id === "memory" ? [3, 4, 6][age] : 5;
}
export function starsFor(attempt: Pick<Attempt, "firstTry" | "total"> & { activity?: string }) {
  if (attempt.activity === "survey") return 0;
  return attempt.firstTry === attempt.total ? 3 : attempt.firstTry >= attempt.total / 2 ? 2 : 1;
}
export function starCount(history: Attempt[]) {
  return history.reduce((sum, entry) => sum + starsFor(entry), 0);
}
export function completedLessons(age: Age, history: Attempt[]) {
  const ids = new Set(history.filter((a) => a.age === age).map((a) => a.activity));
  return lessonsFor(age).filter((lesson) => ids.has(lesson.id));
}
export function isAge(value: unknown): value is Age {
  return value === 0 || value === 1 || value === 2;
}
export function isProfile(value: unknown): value is Profile {
  if (!value || typeof value !== "object") return false;
  const p = value as Profile;
  return isAge(p.age) && typeof p.sound === "boolean" && avatars.includes(p.avatar) &&
    typeof p.name === "string" && p.name === p.name.trim() && /^[\p{L}\p{M}\p{N} -]{1,12}$/u.test(p.name);
}
