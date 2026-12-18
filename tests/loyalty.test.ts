import assert from "node:assert/strict";
import { test } from "node:test";
import { badges, classer, conseils, niveau, pointsFormation } from "../src/lib/loyalty";
import { FORMATIONS } from "../src/lib/boxa/formations";

const suivi = (titre: string, success: number | null = null, year = 2026) => ({ titre, year, success, note: null, results: [] });

test("fidélité : la réussite rapporte un bonus, un échec ne retire rien", () => {
  assert.deepEqual([null, 40, 60, 79.9, 80].map((success) => pointsFormation({ success })), [100, 100, 125, 125, 150]);
  assert.equal(pointsFormation({ success: 90, examen: "REUSSI" }), 450);
  assert.equal(pointsFormation({ success: 90, examen: "ECHEC" }), 150);
});

test("fidélité : niveaux et points restants", () => {
  assert.equal(niveau([]).actuel.nom, "Bronze");
  const n = niveau([{ success: 90 }, { success: null }]);
  assert.deepEqual([n.points, n.actuel.nom, n.suivant?.nom, n.reste], [250, "Bronze", "Argent", 50]);
  const max = niveau(Array(20).fill({ success: 100 }));
  assert.deepEqual([max.suivant, max.reste, max.progression], [null, 0, 100]);
});

test("fidélité : pas de podium à trois participants ou moins", () => {
  const avec = (players: number) => badges([{ ...suivi("A"), results: [{ percent: 50, rank: 2, players }] }]).find((b) => b.id === "podium")!.obtenu;
  assert.equal(avec(3), false);
  assert.equal(avec(4), true);
});

test("fidélité : conseils dans le domaine le mieux réussi, sans formation déjà suivie", () => {
  const c = conseils([suivi("Excel pour l’analyse de données", 65), suivi("FortiGate Administrator", 85)]);
  assert.equal(c.length, 3);
  assert.equal(c[0].formation.domaine, "Cyberdéfense");
  assert.match(c[0].raison, /85 %/);
  assert.equal(c[1].formation.ref, "PL-300");
  assert.ok(c.every((x) => x.formation.ref !== "FGT"));
  assert.equal(new Set(c.map((x) => x.formation.ref)).size, 3);
  assert.deepEqual(conseils(FORMATIONS.map((f) => suivi(f.nom))), []);
});

test("fidélité : un examen manqué propose de le repasser, sauf s'il a été réussi depuis", () => {
  const echec = { ...suivi("Prince2"), examen: "ECHEC" as const, certificationRef: "P2F" };
  assert.equal(conseils([echec])[0].formation.ref, "P2F");
  assert.ok(conseils([echec, { ...echec, examen: "REUSSI" as const }]).every((c) => c.formation.ref !== "P2F"));
});

test("classement : les ex æquo partagent leur rang, zéro point n'est pas classé", () => {
  assert.deepEqual(classer([{ points: 100 }, { points: 0 }, { points: 300 }, { points: 300 }]).map((x) => [x.points, x.rang]), [[300, 1], [300, 1], [100, 3]]);
});
