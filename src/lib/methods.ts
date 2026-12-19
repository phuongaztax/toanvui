import type { Age, Attempt, Topic } from "./learning";

export const methodViews = ["lo-trinh", "cpa", "hoi-dap", "soroban", "finger-math"] as const;
export type MethodView = (typeof methodViews)[number];
export type CountingTool = "soroban" | "finger-math";
export type Model = "add" | "take" | "compare";
export type WorkshopId = "survey" | `cpa-${Model}` | `talk-${Topic}` | CountingTool;
export const workshopInfo: Record<WorkshopId, { name: string; total: number; art: string }> = {
  survey: { name: "Khảo sát 4 chủ đề", total: 8, art: "cat" },
  "cpa-add": { name: "CPA · Gộp lại", total: 2, art: "apple" },
  "cpa-take": { name: "CPA · Bớt đi", total: 2, art: "orange" },
  "cpa-compare": { name: "CPA · So sánh", total: 2, art: "compare" },
  "talk-numbers": { name: "Hỏi đáp · Số học", total: 2, art: "numbers" },
  "talk-shapes": { name: "Hỏi đáp · Hình học", total: 2, art: "shapes" },
  "talk-compare": { name: "Hỏi đáp · So sánh", total: 2, art: "compare" },
  "talk-logic": { name: "Hỏi đáp · Quy luật", total: 2, art: "logic" },
  soroban: { name: "Bàn tính Soroban", total: 5, art: "numbers" },
  "finger-math": { name: "Finger Math", total: 5, art: "hand" },
};
export function isWorkshop(id: unknown): id is WorkshopId {
  return typeof id === "string" && Object.hasOwn(workshopInfo, id);
}
export type WorkshopProps = {
  age: Age; sound: boolean; history: Attempt[];
  record: (id: WorkshopId, missed: number[]) => void;
};
export function roundsFor(history: Attempt[], age: Age, id: WorkshopId) {
  return history.filter((a) => a.activity === id && a.age === age).length;
}
