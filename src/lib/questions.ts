import type { IQActivity } from "./iq/catalog";
import { iqDeck } from "./iq/deck";
import { sheetDeck, type Worksheet } from "./worksheets";
import { numberExercise } from "./numbers";
import { comparisonExercise } from "./comparisons";
import { geometryExercise } from "./geometry";
import { logicExercise } from "./logic";
import { findActivity, lessonsFor, topics, type Age, type Lesson, type LessonId, type Practice } from "./learning";
import { mix, type Exercise } from "./exercise";

export const seriesCount = 4;

export function exercise(id: LessonId, i: number, variant: number): Exercise {
  const series = variant % seriesCount;
  const seed = i * 67 + series * 319 + id.charCodeAt(1) * 7 + id.length;
  const args = [id, i, seed, series] as const;
  const q = numberExercise(...args) ?? geometryExercise(...args) ?? comparisonExercise(...args) ?? logicExercise(...args);
  if (!q) throw new Error(`Missing exercise: ${id}`);
  return q;
}

// A simple change of answer order never qualifies as another question.
export function exerciseKey(q: Exercise) {
  return JSON.stringify([q.prompt, q.scene, q.layout, q.counters, q.directions, q.scene.length ? null : q.choices.map((p) => JSON.stringify(p)).sort()]);
}

export function skillBank(id: LessonId) {
  const seen = new Set<string>();
  const questions: Exercise[] = [];
  for (let series = 0; series < seriesCount; series++) {
    for (let i = 0; i < 5; i++) {
      const question = exercise(id, i, series);
      const key = exerciseKey(question);
      if (!seen.has(key)) { seen.add(key); questions.push(question); }
    }
  }
  return mix(questions, id.charCodeAt(0) * 23 + id.length);
}

function practicePlan(config: Practice, age: Age, variant: number) {
  const catalog = lessonsFor(age).filter((lesson) => lesson.level === config.level);
  const areas = config.topic === "all" ? topics : [config.topic];
  const banks = areas.map((topic) => catalog.filter((lesson) => lesson.topic === topic));
  return Array.from({ length: config.length }, (_, i) => {
    const cursor = variant * config.length + i;
    const skills = banks[cursor % banks.length];
    const offset = Math.floor(cursor / banks.length);
    return { lesson: skills[offset % skills.length], pick: Math.floor(offset / skills.length) };
  });
}

function practiceSeed(config: Practice, age: Age, variant: number) {
  return variant * 733 + age * 13 + config.length;
}

// Use exactly the same order as the saved worksheet, even for mixed-topic reviews.
export function practiceSkills(config: Practice, age: Age, variant: number): Lesson[] {
  return mix(practicePlan(config, age, variant).map((item) => item.lesson), practiceSeed(config, age, variant));
}

function practiceDeck(config: Practice, age: Age, variant: number) {
  const pools = new Map<LessonId, Exercise[]>();
  const deck: Exercise[] = [];
  const seen = new Set<string>();
  for (const { lesson, pick } of practicePlan(config, age, variant)) {
    const pool = pools.get(lesson.id) ?? skillBank(lesson.id);
    pools.set(lesson.id, pool);
    let q = pool[pick % pool.length];
    for (let extra = 1; extra < pool.length && seen.has(exerciseKey(q)); extra++) {
      q = pool[(pick + extra) % pool.length];
    }
    seen.add(exerciseKey(q));
    deck.push(q);
  }
  return mix(deck, practiceSeed(config, age, variant));
}

export function getDeck(id: LessonId | "mix" | Practice["id"] | Worksheet["id"] | IQActivity["id"], age: Age, variant: number): Exercise[] {
  if (id === "mix") {
    const pool = lessonsFor(age);
    const picks = topics.map((topic, i) => mix(pool.filter((x) => x.topic === topic), 59 * i + variant * 19)[0]);
    picks.push(mix(pool.filter((x) => !picks.includes(x)), variant)[0]);
    return mix(picks, variant).map((lesson, i) => exercise(lesson.id, (i + variant) % 5, variant));
  }
  const activity = findActivity(age, id);
  if (activity?.kind === "iq") return iqDeck(activity);
  if (activity?.kind === "sheet") return sheetDeck(activity);
  if (activity?.kind === "practice") return practiceDeck(activity, age, variant);
  if (activity?.kind !== "lesson") throw new Error(`Invalid lesson for this age: ${id}`);
  const order = [0, 1, 2, 3, 4];
  return (variant > 0 ? mix(order, variant) : order).map((n) => exercise(activity.id, n, variant));
}
