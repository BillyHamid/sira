import { test } from "node:test";
import assert from "node:assert/strict";
import { extraireNom } from "../src/lib/boxa/compliments";

test("Box'A : garde le prénom ET le nom, dans l'ordre donné", () => {
  const cas: [string, string | null][] = [
    ["Tarif Power BI ? Je suis Test", "Test"],
    ["Tarif Power BI ?", null],
    ["Tarif Power BI", null],
    ["je suis développeur", null],
    ["Je veux une formation en cybersécurité", null],
    ["Billy Ouattara", "Billy Ouattara"],
    ["ouattara billy", "Ouattara Billy"],
    ["je m'appelle billy ouattara", "Billy Ouattara"],
    ["Bonjour, moi c'est Awa Traoré", "Awa Traoré"],
    ["Mon nom est Jean-Baptiste Koné.", "Jean-Baptiste Koné"],
    ["Billy Ouattara et je veux me former en cybersécurité", "Billy Ouattara"],
    ["Awa, je cherche une certification", "Awa"],
    ["Awa", "Awa"],
    ["!!!", null],
  ];
  for (const [message, attendu] of cas) assert.equal(extraireNom(message), attendu, message);
});
