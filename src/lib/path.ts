import { findActivity, lessonsFor, levels, topics, type Age, type Attempt, type LessonId, type Lesson, type Topic } from "./learning";
import { exercise, practiceSkills } from "./questions";

// A brief starting-point check, not an assessment of clinical or grade-level ability.
// Two passes through the four topics: concrete recognition, then application.
const surveyIds = [
  ["count3", "basic", "size", "colors", "find5", "position", "quantity", "pair"],
  ["count10", "edges", "extremes", "pattern3", "add10", "hunt", "signs", "skip2"],
  ["tens", "time", "compare100", "skip", "add100", "perimeter", "compareCalc", "pyramid"],
] as const satisfies readonly (readonly LessonId[])[];

export function surveyFor(age: Age, variant: number) {
  return surveyIds[age].map((id, index) => ({
    topic: topics[index % topics.length], id, question: exercise(id, (index + variant) % 5, variant),
  }));
}

export type Recommendation = {
  lesson: Lesson;
  reason: string;
  action: "Ôn lại" | "Củng cố" | "Khám phá" | "Học tiếp" | "Thử sức";
  priority: number;
};

function suggest(topic: Topic, lessons: Lesson[], entries: Attempt[], age: Age): Recommendation {
  const path = lessons.filter((lesson) => lesson.topic === topic);
  const done = new Set(entries.filter((a) => a.firstTry / a.total >= .8).map((a) => a.activity));
  const nextFrom = (start: number) => {
    const order = [...path.slice(start), ...path.slice(0, start)];
    return order.find((l) => !done.has(l.id)) ?? path[path.length - 1];
  };
  for (const entry of entries) {
    if (entry.activity === "survey") {
      const probes = surveyIds[age].map((id, i) => ({ id, i })).filter(({ i }) => topics[i % 4] === topic);
      const gaps = probes.filter(({ i }) => entry.missed?.includes(i));
      if (gaps.length) {
        const target = path.find((l) => l.id === gaps[0].id)!;
        return { lesson: target, priority: gaps.length === 2 ? 1 : 2, action: "Củng cố",
          reason: `Khảo sát: ${2 - gaps.length}/2 câu đúng. Bé thử lại kỹ năng này với hình minh họa nhé.` };
      }
      return { lesson: nextFrom(3), priority: 4, action: "Thử sức",
        reason: "Bé đã làm đúng cả hai câu khảo sát. Cùng thử một bài ở mức tiếp theo." };
    }
    const current = findActivity(age, entry.activity);
    if (!current || current.kind === "game" || current.kind === "sheet" || current.kind === "iq") continue;
    if (current.topic !== "all" && current.topic !== topic) continue;
    if (current.kind === "practice") {
      const skills = practiceSkills(current, age, entry.variant ?? 0);
      const missedHere = (entry.missed ?? []).map((i) => skills[i]).filter((l) => l?.topic === topic);
      if (missedHere.length > 0) {
        return { lesson: missedHere[0], priority: 0, action: "Ôn lại",
          reason: `Lượt luyện gần nhất còn ${missedHere.length} câu cần ôn ở chủ đề này. Mình tập trung vào kỹ năng đầu tiên nhé.` };
      }
      // Aggregate practice scores alone aren't evidence of mastery in any single subject.
      if (current.topic === "all") continue;
      const good = entry.firstTry / entry.total >= .8;
      const stage = Math.min(2, levels.indexOf(current.level) + (good ? 1 : 0));
      return { lesson: nextFrom(stage * 3), priority: good ? 4 : 3, action: good ? "Thử sức" : "Củng cố",
        reason: `Luyện tập: ${entry.firstTry}/${entry.total} câu đúng ngay lần đầu. ${good ? "Bé có thể thử một bài mới." : "Cùng luyện thêm ở mức hiện tại."}` };
    }
    const ratio = entry.firstTry / entry.total;
    if (ratio < .8 && entry.missed?.length) {
      const revisit = ratio < .6 && current.order > 1;
      return { lesson: revisit ? path[current.order - 2] : current, priority: 0,
        action: revisit ? "Củng cố" : "Ôn lại", reason: `Bài ${current.order}: ${entry.firstTry}/${entry.total} câu đúng ngay lần đầu. ${revisit ? "Quay lại một bước để ôn nền tảng." : "Thử lại kỹ năng này với bộ câu khác."}` };
    }
    return { lesson: nextFrom(current.order), priority: path.every((l) => done.has(l.id)) ? 6 : 4,
      action: "Học tiếp", reason: ratio >= .8 ? `Bài ${current.order}: ${entry.firstTry}/${entry.total} câu đúng ngay lần đầu. Cùng luyện tiếp nhé!` :
        "Bé đã ôn các câu cần luyện. Cùng khám phá bài tiếp theo nhé!" };
  }
  return { lesson: path[0], priority: 3, action: "Khám phá", reason: "Bắt đầu bằng một hoạt động làm quen ở mức dễ." };
}

export function learningPlan(age: Age, history: Attempt[]) {
  const entries = history.filter((entry) => entry.age === age);
  const lessons = lessonsFor(age);
  const routes = topics.map((topic) => suggest(topic, lessons, entries, age));
  // For equal priorities, rotate to the least recently studied subject.
  function freshness(t: Topic) {
    const n = entries.findIndex((a) => lessons.some((l) => l.topic === t && l.id === a.activity) || a.activity.startsWith(`practice:${t}:`));
    return n < 0 ? entries.length : n;
  }
  return routes.sort((a, b) => a.priority - b.priority || freshness(b.lesson.topic) - freshness(a.lesson.topic));
}
