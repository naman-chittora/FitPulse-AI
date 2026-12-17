import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  exercises,
  matches,
  makePlan,
  initial,
  eligible,
  localCoach,
  progression,
  gear,
  levels,
  avoid,
} from "../lib/training";
import { POST as plan } from "../app/api/plan/route";
import { POST as coach } from "../app/api/coach/route";
const req = (input: unknown) =>
  new Request("http://localhost/api/test", {
    method: "POST",
    body: JSON.stringify(input),
  });
test("each movement has a unique ID, both media files and instructions", () => {
  assert.equal(new Set(exercises.map((e) => e.id)).size, exercises.length);
  for (const e of exercises) {
    assert.equal(e.steps.length, 3);
    assert.ok(e.mistake);
    for (const ext of ["jpg", "gif"])
      assert.ok(existsSync("public/moves/" + e.id + "." + ext));
  }
});
test("the example query combines level, muscle and equipment", () => {
  assert.deepEqual(
    exercises
      .filter((e) => matches(e, "chest exercises with dumbbells for beginners"))
      .map((e) => e.name),
    ["Dumbbell Bench Press", "Dumbbell Fly"],
  );
});
test("all settings honor the eligible pool and reject unknown Gemini IDs", () => {
  for (const equipment of gear)
    for (const level of levels)
      for (const injury of avoid)
        for (let days = 1; days <= 6; days++) {
          const p = { ...initial, equipment, level, injury, days };
          const pool = eligible(p).map((e) => e.id);
          const week = makePlan(p, [999, 44, 95]);
          assert.equal(week.length, days);
          for (const day of week) {
            assert.equal(day.ids.length, new Set(day.ids).size);
            assert.ok(day.ids.every((id) => pool.includes(id)));
          }
        }
});
test("knee filter excludes squat variations", () =>
  assert.ok(
    !eligible({ ...initial, injury: "Knee" }).some((e) =>
      e.name.includes("Squat"),
    ),
  ));
test("the coach offers relevant substitutions", () =>
  assert.ok(
    localCoach("replace barbell bench press", initial).ids.includes(575),
  ));
test("pain question goes to a fixed safety response", async () => {
  const reply = await (
    await coach(
      req({ profile: initial, question: "replace squats, my knee hurts" }),
    )
  ).json();
  assert.deepEqual(reply.ids, []);
  assert.match(reply.answer, /clinician/);
});
test("invalid request bodies return HTTP 400", async () => {
  assert.equal((await plan(req({ ...initial, days: 9 }))).status, 400);
  assert.equal(
    (await coach(req({ profile: initial, question: "" }))).status,
    400,
  );
});
test("planner works without a provider key", async () => {
  delete process.env.GEMINI_API_KEY;
  const out = await (await plan(req(initial))).json();
  assert.equal(out.source, "Rule-based");
  assert.equal(out.plan.length, 3);
  assert.ok(out.plan.every((r: { ids: number[] }) => r.ids.length > 0));
});
test("progression uses two separate days at a matching load", () => {
  const last = {
    id: 223,
    sets: 3,
    kg: 6,
    reps: 12,
    date: "2026-01-04",
    uid: "a",
  };
  assert.match(progression([last, last]), /Repeat/);
  assert.match(
    progression([last, { ...last, date: "2026-01-01" }]),
    /weight increase/,
  );
});
test("mock Gemini ranking excludes an invented movement and keeps secrets server-side", async () => {
  const old = globalThis.fetch;
  try {
    process.env.GEMINI_API_KEY = "mock";
    globalThis.fetch = async (_, options) => {
      assert.ok(!String(options?.body).includes("mock"));
      return Response.json({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    ids: [999, 228],
                    answer: "Try a fly.",
                  }),
                },
              ],
            },
          },
        ],
      });
    };
    const out = await (await plan(req(initial))).json();
    assert.equal(out.source, "Gemini + rules");
    assert.equal(out.plan[0].ids[0], 228);
    assert.ok(!JSON.stringify(out).includes("999"));
  } finally {
    globalThis.fetch = old;
    delete process.env.GEMINI_API_KEY;
  }
});
