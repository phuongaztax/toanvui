import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { completedSheets, fieldCues, fieldImages, filteredSheets, isBond, invitations, bondOrder, sheetDeck, sheetGroups, worksheets } from "../src/lib/worksheets";
import { getDeck } from "../src/lib/questions";
import { findActivity, roundCount, type Attempt } from "../src/lib/learning";
import { learningPlan } from "../src/lib/path";
import voice from "../src/lib/voice-index.json";

// Independent transcription of the four exercises on each source page.
const pages = [
  ["2−1", "2−2", "3−1", "3−2"],
  ["2+3", "2+2", "3+1", "1+3"],
  ["2+3", "2+2", "3+1", "1+3"],
  ["1+2", "1+1", "2+1", "1+4"],
  ["1+1", "1+2", "1+3", "1+4"],
  ["3+2", "4+1", "0+5", "5+0"],
  ["2+3", "3+2", "4+1", "1+5"],
  ["1+1", "1+2", "2+1", "1+3"],
  ["1+6", "2+5", "3+4", "4+3"],
  ["1+1", "1+2", "2+1", "2+2"],
  ["3+3", "4+2", "6+1", "5+2"],
  ["3+3", "3+4", "3+5", "3+6"],
  ["1+7", "1+8", "1+9", "2+4"],
  ["5+3", "5+4", "5+5", "6+0"],
  ["4+6", "9+1", "2+7", "3+3"],
  ["6+0", "4+5", "3+4", "7+1"],
];

test("16 source pages, 64 illustrated problems, each has a single correct result", () => {
  assert.equal(worksheets.length, 16);
  assert.deepEqual(sheetGroups.map((g) => filteredSheets(g).length), [1, 5, 3, 2, 5]);
  assert.equal(new Set(worksheets.map((s) => s.id)).size, 16);
  const keys = new Set<string>();
  for (const [index, sheet] of worksheets.entries()) {
    const deck = sheetDeck(sheet);
    assert.equal(sheet.page, index + 1);
    assert.equal(deck.length, 4);
    const expressions = deck.map((question) => question.scene.slice(0, 3).join(""));
    assert.deepEqual(expressions, pages[index]);
    for (const [i, q] of deck.entries()) {
      const [a, op, b] = pages[index][i];
      const total = op === "+" ? Number(a) + Number(b) : Number(a) - Number(b);
      const item = sheet.items[i];
      keys.add(JSON.stringify([sheet.group, item]));
      assert.equal(q.choices[q.answer], total);
      assert.equal(item.left.length, Number(a));
      assert.equal(item.right.length, op === "−" ? 0 : Number(b));
      assert.equal(new Set(q.choices).size, q.choices.length);
      if (isBond(sheet.group)) {
        const fields = bondOrder(sheet.group);
        assert.deepEqual(fields.map((f) => fieldImages(item, f).length), sheet.page <= 9 ? [total, Number(a), Number(b)] : [Number(a), Number(b), total]);
        fields.forEach((f) => assert(q.choices.includes(fieldImages(item, f).length)));
      }
      for (const art of [...item.left, ...item.right, ...sheet.cover]) assert(existsSync(`public/art/sheets/${art}.webp`), art);
      for (const clip of [q.prompt, q.hint, q.narration!.question, q.narration!.answer]) assert(Object.hasOwn(voice, clip), clip);
    }
  }
  assert.equal(keys.size, 64);
  for (const clip of [...Object.values(fieldCues), ...Object.values(invitations)]) assert(Object.hasOwn(voice, clip), clip);
});

test("Stable sheet identifiers, ages, and review positions are separate from guided lessons", () => {
  for (const age of [0, 1, 2] as const) for (const sheet of worksheets) {
    assert.equal(findActivity(age, sheet.id), sheet);
    assert.equal(roundCount(sheet.id, age), 4);
    assert.deepEqual(getDeck(sheet.id, age, 0), getDeck(sheet.id, age, 12));
  }
  for (const bad of ["sheet-0", "sheet-17", "sheet-01", "sheet-1-extra"]) {
    assert.equal(findActivity(0, bad), undefined);
    assert.equal(roundCount(bad, 0), 0);
  }
  const one: Attempt = { id: "one", age: 0, activity: "sheet-9", firstTry: 3, total: 4, missed: [2], finishedAt: "" };
  assert.equal(completedSheets(0, [one, { ...one, id: "two" }]).length, 1);
  assert.equal(completedSheets(1, [one]).length, 0);
  assert.deepEqual(learningPlan(0, [one]), learningPlan(0, []));
});
