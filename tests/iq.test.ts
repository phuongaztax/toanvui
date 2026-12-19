import { strict as assert } from "node:assert";
import { test } from "node:test";
import { chapters, chapterNumber, findIQ, iqActivities, iqLength, iqProgress } from "../src/lib/iq/catalog";
import { iqDeck } from "../src/lib/iq/deck";
import { moveStroke, strokes } from "../src/lib/iq/figures";
import { findActivity, lessonsFor, levels, roundCount, type Attempt } from "../src/lib/learning";
import { getDeck, seriesCount } from "../src/lib/questions";
import { sheetDeck, worksheets } from "../src/lib/worksheets";
import type { Exercise } from "../src/lib/exercise";
import voiceIndex from "../src/lib/voice-index.json";

const ages = [0, 1, 2] as const;
const key = (q: Exercise) => JSON.stringify([q.prompt, q.scene, q.diagram]);
const spoken = (text: string) => assert(Object.hasOwn(voiceIndex, text), `Missing audio: ${text}`);

test("IQ: eight source chapters, no duplicated problem and full voice coverage", () => {
  const seen = new Set<string>();
  for (const age of ages) for (const l of lessonsFor(age)) {
    for (let i = 0; i < seriesCount; i++) getDeck(l.id, age, i).forEach((q) => seen.add(key(q)));
  }
  for (const sheet of worksheets) sheetDeck(sheet).forEach((q) => seen.add(key(q)));
  assert.equal(chapters.length, 8);
  assert.equal(iqActivities.length, 40);
  assert.equal(new Set(iqActivities.map((a) => a.id)).size, 40);
  assert.equal(chapterNumber("09"), undefined);
  assert.equal(chapterNumber("8"), 8);
  assert.equal(findActivity(1, "iq1-invalid"), undefined);
  assert.equal(roundCount("iq1-invalid", 1), 0);
  for (const chapter of chapters) {
    assert.equal(chapter.lessons.length, 5);
    for (const level of levels) assert(chapter.lessons.some((l) => l[2] === level));
  }
  let count = 0;
  for (const lesson of iqActivities) {
    spoken(`${lesson.rule} ${lesson.example}`);
    const deck = iqDeck(lesson);
    for (const age of ages) {
      assert.equal(lesson, findActivity(age, lesson.id));
      assert.equal(roundCount(lesson.id, age), iqLength);
      assert.deepEqual(getDeck(lesson.id, age, 27), deck);
    }
    assert.equal(deck.length, iqLength);
    for (const q of deck) {
      assert(!seen.has(key(q)), `Duplicate: ${lesson.id}: ${q.prompt}`);
      seen.add(key(q));
      assert(q.answer >= 0 && q.answer < q.choices.length);
      assert.equal(new Set(q.choices.map((item) => JSON.stringify(item))).size, q.choices.length);
      assert(!JSON.stringify(q).match(/undefined|NaN/));
      [q.prompt, q.hint, q.explanation].forEach(spoken);
      if (q.narration) { spoken(q.narration.question); spoken(q.narration.answer); }
      count++;
    }
  }
  assert.equal(count, 200);
});

test("IQ: one and only one valid virtual stick move; verify every diagram against its data", () => {
  let moves = 0;
  for (const lesson of iqActivities) for (const [i, q] of iqDeck(lesson).entries()) {
    const diagram = q.diagram;
    const expected = q.choices[q.answer];
    if (!diagram) continue;
    switch (diagram.type) {
      case "sticks": {
        const possibilities = [...strokes[diagram.initial]].flatMap((from) => [..."abcdefg"].map((to) => moveStroke(diagram.initial, from, to)));
        assert.equal(possibilities.filter((v) => v === diagram.target).length, 1);
        if (diagram.equation) {
          const [sign, n, , total] = diagram.equation.split(" ");
          assert.equal(diagram.target + (sign === "+" ? Number(n) : -Number(n)), Number(total));
        }
        moves++;
        break;
      }
      case "ruler": assert.equal(expected, diagram.end - diagram.start); break;
      case "trees": assert.equal(expected, diagram.span ? diagram.span / (diagram.count - 1) : (diagram.count - 1) * (diagram.gap ?? 1)); break;
      case "stairs": assert.equal(expected, diagram.steps * (diagram.to - diagram.from)); break;
      case "balance": assert.equal(expected, diagram.ratio * (diagram.askOne ? 1 : diagram.count)); break;
      case "venn": {
        const [shape, color] = diagram.candidate;
        const sameColor = diagram.color === color, sameShape = diagram.shape === shape;
        assert(sameColor || sameShape);
        assert.equal(expected, sameColor && sameShape ? "B" : sameColor ? "A" : "C");
        break;
      }
      case "venn-count": {
        const values = diagram.groups.flat();
        const left = (n: number) => n % 2 === (diagram.even ? 0 : 1);
        const right = (n: number) => n > diagram.threshold;
        diagram.groups.forEach((group, j) => group.forEach((n) => {
          assert.equal(left(n), j !== 2); assert.equal(right(n), j !== 0);
        }));
        const filters = [(n: number) => left(n) && right(n), left, right, (n: number) => !left(n), () => true];
        assert.equal(expected, values.filter(filters[i]).length);
        break;
      }
      case "grid-count": {
        let found = 0;
        for (let r = 0; r < diagram.rows; r++) for (let c = 0; c < diagram.columns; c++) {
          for (let x = c + 1; x <= diagram.columns; x++) for (let y = r + 1; y <= diagram.rows; y++) {
            if (i >= 3 || x - c === y - r) found++;
          }
        }
        assert.equal(found, expected); break;
      }
      case "fan": {
        let found = 0;
        for (let start = 0; start < diagram.parts; start++) for (let end = start + 1; end <= diagram.parts; end++) {
          if (i !== 3 || end > start + 1) found++;
        }
        assert.equal(found, expected); break;
      }
      case "cubes": assert.equal(expected, diagram.heights.reduce((a,b) => a+b,0)); break;
      case "pyramid": {
        const [t, x, y, a, b, c] = diagram.values.map((v) => Number(v ?? expected));
        assert(x === a + b && y === b + c && t === x + y); break;
      }
      case "lengths": assert.equal(expected, diagram.values[0] + diagram.values[1] - diagram.values[2]); break;
      case "shopping": assert.equal(expected, diagram.cash - diagram.prices[0] - diagram.prices[1]); break;
      case "bundles": assert.equal(expected, diagram.tens * 10 + diagram.units); break;
      case "column": {
        const [a, b, c] = diagram.lines;
        assert.equal(diagram.sign === "+" ? a + b : a - b, c);
        assert.equal(expected, Number(String(diagram.lines[diagram.row])[diagram.column]));break;
      }
      case "week": {
        const n = diagram.day + [-1, 2, -2, 7, -7][i];
        const d = new Date(Date.UTC(2026, 5, n));
        const weekday = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"][d.getUTCDay()];
        assert.equal(expected, `${weekday}, ${n}`); break;
      }
      case "tile": assert.equal(diagram.options[q.answer], diagram.missing); break;
      case "ages": assert.equal(expected, diagram.second - diagram.first); break;
    }
  }
  assert.equal(moves, 5);
});

test("IQ: unique progress per age and correct first miss for review", () => {
  const row: Attempt = { id: "x", firstTry: 4, total: 5, activity: "iq1-week", age: 1, missed: [2], finishedAt: "" };
  const plan = iqProgress([row, { ...row, id: "z" }], 1);
  assert.equal(plan.done.size, 1);
  assert.equal(plan.review.get(row.activity)?.id, row.id);
  assert.equal(iqProgress([row], 0).done.size, 0);
  assert.equal(findIQ(row.activity)?.chapter, 8);
});
