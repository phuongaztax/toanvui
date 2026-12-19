import { strict as assert } from "node:assert";
import { test } from "node:test";
import { exerciseKey, getDeck, seriesCount, skillBank } from "../src/lib/questions";
import { findActivity, lessonsFor, levels, practiceFor, practiceLengths, roundCount, topics } from "../src/lib/learning";
import type { Exercise, Piece } from "../src/lib/exercise";

const ages = [0, 1, 2] as const;
function valid(q: Exercise) {
  assert(q.prompt && q.explanation && q.hint);
  assert([2, 3].includes(q.choices.length));
  assert(q.answer >= 0 && q.answer < q.choices.length);
  const expected = q.choices[q.answer];
  assert.equal(q.choices.filter((x) => JSON.stringify(x) === JSON.stringify(expected)).length, 1, q.prompt);
  for (const p of [...q.scene, ...q.choices]) {
    assert(p !== undefined && (typeof p !== "number" || Number.isFinite(p)));
    if (typeof p === "object" && p.kind === "picture") assert(p.name && (p.count === undefined || p.count >= 0));
  }
  assert(!JSON.stringify(q).match(/NaN|undefined/));
  if (q.narration) {
    const [a, sign, b] = q.scene;
    const value = sign === "+" ? Number(a) + Number(b) : Number(a) - Number(b);
    assert.equal(expected, value);
    if (q.counters) assert.equal(value, q.counters.start + q.counters.change);
    assert(value >= 0 && value <= 100);
  }
  if (q.directions) {
    let at = q.scene.findIndex((p) => typeof p === "object" && p.kind === "picture" && p.name === "star");
    const delta: Record<string, number> = { "↑": -3, "↓": 3, "←": -1, "→": 1 };
    for (const arrow of q.directions) {
      const to = at + delta[arrow];
      if (Math.abs(to - at) === 1) assert.equal(Math.floor(at / 3), Math.floor(to / 3));
      assert(to >= 0 && to < 9);
      at = to;
    }
    assert.deepEqual(q.scene[at], expected);
  }
  if (q.choices.join("") === "<=>") {
    const value = (p: Piece) => {
      if (typeof p === "number") return p;
      const [a, op, b] = String(p).split(/[ /]/);
      if (String(p).includes("/")) return Number(a) / Number(op);
      switch (op) {
        case "m": return Number(a) * 100;
        case "giờ": return Number(a) * 60;
        case "+": return Number(a) + Number(b);
        case "−": return Number(a) - Number(b);
        case "×": return Number(a) * Number(b);
        case ":": return Number(a) / Number(b);
        default: return Number(a);
      }
    };
    assert.equal(q.answer, Math.sign(value(q.scene[0]) - value(q.scene[2])) + 1, JSON.stringify(q.scene));
  }
}

test("One three-skill path per topic, age and level; stable unique IDs", () => {
  const ids = new Set<string>();
  for (const age of ages) {
    const lessons = lessonsFor(age);
    for (const topic of topics) for (const level of levels) {
      assert.equal(lessons.filter((l) => l.topic === topic && l.level === level).length, 3);
    }
    for (const lesson of lessons) {
      assert(!ids.has(lesson.id));
      ids.add(lesson.id);
      for (let v = 0; v < seriesCount; v++) {
        const deck = getDeck(lesson.id, age, v);
        assert.equal(deck.length, roundCount(lesson.id, age));
        deck.forEach(valid);
        assert.equal(new Set(deck.map(exerciseKey)).size, deck.length, `${lesson.id} series ${v}`);
      }
      assert(skillBank(lesson.id).length >= 5);
    }
  }
  assert.equal(ids.size, 108);
});

test("135 practice settings: accurate lengths, unique items, exact replay, changing sets", () => {
  for (const age of ages) for (const level of levels) for (const topic of ["all", ...topics] as const) for (const size of practiceLengths) {
    const activity = practiceFor(age, topic, level, size);
    assert.deepEqual(findActivity(age, activity.id), activity);
    assert.equal(roundCount(activity.id, age), size);
    let previous: string[] = [];
    for (let i = 0; i < 8; i++) {
      const deck = getDeck(activity.id, age, i);
      assert.equal(deck.length, size);
      assert.deepEqual(deck, getDeck(activity.id, age, i));
      const keys = deck.map(exerciseKey);
      assert.equal(new Set(keys).size, deck.length, `${activity.id} age ${age} variant ${i}`);
      assert(keys.some((k) => !previous.includes(k)), `${activity.id} unchanged set, age ${age}`);
      previous = keys;
    }
  }
});

test("Unknown practice settings cannot be saved", () => {
  for (const id of ["practice:all:de:1", "practice:l:de:5", "practice:logic:other:15", "practice:logic:kho:15:extra"]) {
    assert.equal(findActivity(0, id), undefined);
  }
});
