import { test } from "node:test";
import assert from "node:assert/strict";
import { chercherFormations } from "../src/lib/boxa/formations";

const refs = (q: string) => chercherFormations(q).map((f) => f.ref);

test("Box'A : la recherche du planning trouve par pôle, thème et référence", () => {
  for (const ref of ["FGT", "ISO/IEC 27001 LI", "ISO/IEC 27001 LA", "SC-200"]) assert.ok(refs("cyber").includes(ref), ref);
  assert.ok(refs("cybersécurité").includes("FGT"));
  assert.deepEqual(refs("power bi")[0], "PL-300");
  assert.deepEqual(refs("PL-300")[0], "PL-300");
  assert.ok(refs("27001").includes("ISO/IEC 27001 LA"));
  assert.ok(refs("intelligence artificielle").includes("ISO/IEC 42001"));
  assert.ok(refs("formation en IA").includes("ISO/IEC 42001"));
  assert.ok(refs("Microsoft").includes("PL-400"));
  assert.ok(!refs("gestion des risques financiers").includes("ISO/IEC 42001")); // « ia » n'est plus un piège
  assert.deepEqual(refs("pâtisserie"), []);
});
