import { test } from "node:test";
import { strict as assert } from "node:assert";
import { activeControl, columns, componentsOf, digit, move, ones, showHow, toolIntros, toolRounds, toolSamples } from "../src/lib/counting";
import { conversationFor, thinkingQuestions } from "../src/lib/discussion";
import { lessonsFor, levels, practiceFor, roundCount, starCount, topics, type Attempt } from "../src/lib/learning";
import { isWorkshop, workshopInfo } from "../src/lib/methods";
import { modelFor, modelList } from "../src/lib/models";
import { learningPlan, surveyFor } from "../src/lib/path";
import { getDeck, practiceSkills, skillBank, exerciseKey } from "../src/lib/questions";
import voiceIndex from "../src/lib/voice-index.json";

const ages = [0, 1, 2] as const;
function narration(text: string) {
  assert(Object.hasOwn(voiceIndex, text), `No Vietnamese recording: ${text}`);
}
function attempt(activity: string, firstTry: number, missed: number[]): Attempt {
  return { id: "local-test", finishedAt: "", age: 0, activity, total: roundCount(activity, 0), variant: 0, firstTry, missed };
}

test("Both representations: compose 0 to 99, then test every possible bead or finger action", () => {
  for (let n = 0; n <= 99; n++) {
    let built = 0;
    for (const unit of columns) {
      const required = digit(n, unit);
      if (required >= 5) built = move(built, unit, 5);
      for (const part of ones) if (part <= required % 5) built = move(built, unit, part);
      assert.equal(digit(built, unit), required);
      const lower = ones.filter((part) => activeControl(required, part));
      assert.deepEqual(lower, ones.slice(0, required % 5));
      assert.equal((activeControl(required, 5) ? 5 : 0) + lower.length, required);
      for (const part of [1, 2, 3, 4, 5] as const) {
        const next = move(n, unit, part);
        assert(next >= 0 && next <= 99);
        assert.equal(digit(next, unit === 10 ? 1 : 10), digit(n, unit === 10 ? 1 : 10));
        assert.notEqual(activeControl(required, part), activeControl(digit(next, unit), part));
      }
    }
    assert.equal(n, built);
    assert.equal(componentsOf(n).reduce((v, x) => v + x, 0), n);
    narration(String(n));
  }
});

test("All CPA activities keep the same starting quantities, diagram and abstract result", () => {
  for (const age of ages) for (const model of modelList) for (let v = 0; v < 5; v++) {
    const q = modelFor(age, model, v);
    assert(q.b >= 1 && q.a > 0 && q.result >= 0);
    assert.equal(q.result, q.a + (model === "add" ? q.b : -q.b));
    assert.equal(q.drawings.filter((x) => x === q.b).length, 1);
    assert.equal(q.answers.filter((x) => x === q.result).length, 1);
    assert.equal(new Set(q.answers).size, 3);
    for (const s of [q.concrete, q.picture, q.caption, q.explanation, q.reflect, q.read]) narration(s);
  }
});

test("Every age/topic has a probing dialogue and every lesson has three spoken prompts", () => {
  for (const age of ages) {
    for (const topic of topics) {
      const q = conversationFor(age, topic);
      for (const text of [q.notice, q.example, q.reflect]) narration(text);
      for (const question of q.probes) {
        assert(question.options[question.answer] !== undefined);
        assert.equal(new Set(question.options.map((item) => JSON.stringify(item))).size, question.options.length);
        narration(question.ask); narration(question.reconsider);
      }
    }
    for (const l of lessonsFor(age)) for (const q of skillBank(l.id)) {
      const texts = thinkingQuestions(q, l.topic);
      assert.equal(texts.length, 3); texts.forEach(narration);
    }
    for (const tool of ["finger-math", "soroban"] as const) {
      narration(toolIntros[tool]);
      toolSamples[age].forEach((n) => narration(showHow(n, tool)));
      for (let v = 0; v < 2; v++) {
        const exercises = toolRounds(age, v);
        assert.equal(exercises.length, workshopInfo[tool].total);
        exercises.forEach((q) => {
          assert(q.target > 0 && q.target <= [5, 10, 99][age]);
          narration(q.read); narration(showHow(q.target, tool));
        });
      }
    }
  }
});

test("Survey is age-specific, has no stars and identifies precise gaps, including after retesting", () => {
  for (const age of ages) {
    const survey = surveyFor(age, 0);
    assert.equal(survey.length, 8);
    for (const topic of topics) assert.equal(survey.filter((item) => item.topic === topic).length, 2);
    survey.forEach(({ topic, id }, i) => {
      const surveyResult = { ...attempt("survey", 7, [i]), age };
      assert.equal(starCount([surveyResult]), 0);
      const path = learningPlan(age, [surveyResult]);
      assert.equal(path[0].lesson.id, id);
      assert.equal(path[0].lesson.topic, topic);
      assert(path.slice(1).every((r) => r.lesson.level === "trung-binh"));
      const newer = { ...attempt("survey", 8, []), age };
      assert(learningPlan(age, [newer, surveyResult]).every((r) => r.lesson.level === "trung-binh"));
    });
  }
  const earlier = attempt("survey", 8, []);
  assert.equal(learningPlan(0, [attempt("count5", 2, [0, 1, 3]), earlier])[0].lesson.id, "count3");
  assert.equal(learningPlan(0, [attempt("count5", 3, [0, 1]), earlier])[0].lesson.id, "count5");
  assert.equal(learningPlan(0, [attempt("count5", 5, []), earlier]).find((r) => r.lesson.topic === "numbers")?.lesson.id, "zero");
  assert.equal(learningPlan(1, [earlier])[0].lesson.id, "count10");
  assert.equal(isWorkshop("unknown"), false);
});

test("Mixed practice traces every question back to the exact source for targeted recommendations", () => {
  for (const age of ages) for (const level of levels) for (const size of [5, 10, 15] as const) {
    const config = practiceFor(age, "all", level, size);
    const deck = getDeck(config.id, age, 2);
    const source = practiceSkills(config, age, 2);
    deck.forEach((question, i) => {
      assert(skillBank(source[i].id).some((q) => exerciseKey(q) === exerciseKey(question)));
      const entry = { ...attempt(config.id, size - 1, [i]), age, variant: 2 };
      assert.equal(learningPlan(age, [entry])[0].lesson.id, source[i].id);
    });
  }
});
