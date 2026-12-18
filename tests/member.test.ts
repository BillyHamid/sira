import assert from "node:assert/strict";
import { test } from "node:test";
import { average, countByYear, evolution, totals, formationMonth, formationYear, mention, sameIdentity } from "../src/lib/member-stats";

test("membre : l'année vient de la période, sinon de la création", () => {
  const created = new Date(2026, 5, 1);
  assert.equal(formationYear("16 au 17/05/2025", created), 2025);
  assert.equal(formationYear("30/12/2025 au 02/01/2026", created), 2026);
  assert.equal(formationYear("en mai", created), 2026);
  assert.equal(formationYear(null, created), 2026);
  assert.equal(formationMonth("16 au 17/05/2025"), 5);
  assert.equal(formationMonth("mai 2025"), null);
  assert.equal(formationMonth("99/2025"), null);
  assert.equal(formationMonth(null), null);
});

test("membre : les années sans formation restent visibles", () => {
  assert.deepEqual(countByYear([2026, 2024, 2026], 2026), [{ year: 2024, count: 1 }, { year: 2025, count: 0 }, { year: 2026, count: 2 }]);
  assert.equal(countByYear([2010, 2026], 2026).length, 6);
  assert.deepEqual(countByYear([], 2026), []);
});

test("membre : moyenne et mentions", () => {
  assert.equal(average([]), null);
  assert.equal(average([10, 15]), 12.5);
  assert.equal(mention(16), "Très bien");
  assert.equal(mention(9.9), "À renforcer");
});

test("membre : une copie de quiz n'est attribuée que si le nom correspond", () => {
  assert.ok(sameIdentity("KONE Émilie", "Emilie", "Koné"));
  assert.ok(!sameIdentity("KONE Paul", "Emilie", "Koné"));
});

test("membre : évolution entre deux années, sans année inventée", () => {
  const f = (year: number, success: number | null, note: number | null = null) => ({ year, success, note });
  const list = [f(2024, 60), f(2025, null), f(2026, 80), f(2026, 90)];
  assert.deepEqual(evolution(list, "quiz", null), { delta: 25, since: 2024 });
  assert.deepEqual(evolution(list, "quiz", 2026), { delta: 25, since: 2024 });
  assert.equal(evolution(list, "quiz", 2025), null);
  assert.equal(evolution(list, "quiz", 2024), null);
  assert.deepEqual(evolution(list, "formations", 2026), { delta: 1, since: 2025 });
  assert.equal(evolution(list, "note", null), null);
  assert.deepEqual(totals([]), { formations: 0, quiz: null, note: null });
});
