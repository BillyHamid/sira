// Box'A de bout en bout contre un faux serveur Claude local (aucun appel facturé).
// Lancer : npx tsx tests/boxa-chat.integration.ts
import "dotenv/config";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

type Sent = { messages: { role: string; content: unknown }[] };
const received: Sent[] = [];

const server = createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    received.push(JSON.parse(body));
    const first = received.length === 1;
    const tools = [
      ["chercher_formation", { requete: "power bi" }],
      ["enregistrer_lead", { nom: "Test", formationRef: "PL-300", interet: "tarifs" }],
    ] as const;
    const send = (type: string, data: object) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
    res.writeHead(200, { "content-type": "text/event-stream" });
    send("message_start", { message: { id: "msg", type: "message", role: "assistant", model: "faux", content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } } });
    if (first) tools.forEach(([name, input], index) => {
      send("content_block_start", { index, content_block: { type: "tool_use", id: `t${index}`, name, input: {} } });
      send("content_block_delta", { index, delta: { type: "input_json_delta", partial_json: JSON.stringify(input) } });
      send("content_block_stop", { index });
    });
    else {
      send("content_block_start", { index: 0, content_block: { type: "text", text: "" } });
      for (const text of ["Bonjour ", "Test"]) send("content_block_delta", { index: 0, delta: { type: "text_delta", text } });
      send("content_block_stop", { index: 0 });
    }
    send("message_delta", { delta: { stop_reason: first ? "tool_use" : "end_turn", stop_sequence: null }, usage: { output_tokens: 2 } });
    send("message_stop", {});
    res.end();
  });
});

async function main() {
  assert.match(process.env.DATABASE_URL ?? "", /^file:/, "base locale uniquement");
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  process.env.BOXA_API_BASE_URL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  process.env.OPENROUTER_API_KEY = "test";
  const { POST } = await import("../src/app/api/chat/route");
  const { prisma } = await import("../src/lib/prisma");
  const sessionId = `test-${Date.now()}`;
  const post = (body: unknown) => POST(new Request("http://localhost/api/chat", { method: "POST", body: JSON.stringify(body) }));
  try {
    const res = await post({ sessionId, messages: [{ role: "assistant", content: "Bienvenue" }, { role: "user", content: "Tarif Power BI ? Je suis Test" }] });
    const texte = await res.text();
    assert.match(texte, /^\S.*Test.* Bonjour Test$/); // compliment avec le nom, puis la réponse
    const sansNom = await post({ messages: [{ role: "user", content: "Tarif Power BI ?" }] });
    assert.equal(await sansNom.text(), "Bonjour Test"); // pas de nom : pas de compliment absurde
    assert.equal(received[0].messages[0].role, "user"); // l'accueil n'est pas envoyé
    const results = JSON.stringify(received[1].messages.at(-1));
    assert.match(results, /PL-300/);
    assert.match(results, /06 Juil\. 2027/);
    assert.match(results, /à venir/);
    const lead = await prisma.boxaLead.findUnique({ where: { sessionId } });
    assert.equal(lead?.nom, "Test");
    assert.equal(lead?.interet, "tarifs");
    assert.match(lead?.formationNom ?? "", /Power BI/);
    assert.equal((await post({ messages: [{ role: "assistant", content: "seul" }] })).status, 400);
    console.log("Box'A : réponse, outils et fiche prospect OK");
  } finally {
    await prisma.boxaLead.deleteMany({ where: { sessionId } });
    await prisma.$disconnect();
    server.close();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
