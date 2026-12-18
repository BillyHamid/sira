// Test sur la base locale : échange de points, stock et demandes simultanées.
// Lancer avec : npx tsx tests/rewards.integration.ts
import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { prisma } from "../src/lib/prisma";
import { claimReward, getRanking, getWallet } from "../src/lib/rewards";

async function main() {
  if (!process.env.DATABASE_URL?.startsWith("file:")) throw new Error("Test réservé à SQLite local.");
  const tag = `test-lots-${randomUUID()}`;
  try {
    const session = await prisma.session.create({
      data: { slug: tag, titre: "Test", formateur: "Test", active: false, dateDebut: "01/02/2031", certificationRef: "P2F",
        attestation: { create: { pdfData: new Uint8Array([1]), fileName: "t.pdf", passwordHash: "x", accounts: { create: ["a", "b"].map((x) => ({ nom: x, prenom: "Test", email: `${x}@example.test`, telephone: "0", passwordHash: "x", examResult: x === "a" ? "REUSSI" : "ECHEC" })) } } } },
      include: { attestation: { include: { accounts: { orderBy: { nom: "asc" } } } } },
    });
    const [a, b] = session.attestation!.accounts.map((x) => ({ ...x, formations: [{ id: x.id, success: null, examen: x.examResult as "REUSSI" | "ECHEC" }] }));
    const lot = (points: number, stock: number | null, extra = {}) => prisma.reward.create({ data: { nom: tag, points, stock, active: true, ...extra } });
    const cher = await lot(500, 5), unique = await lot(100, 1), masque = await lot(10, 1, { active: false }), prix = await lot(0, 1, { rang: 1, annee: 2031 });

    assert.equal((await getWallet(a)).available, 400);
    assert.match((await claimReward(a, cher.id))!, /pas encore assez/);
    assert.match((await claimReward(a, masque.id))!, /plus disponible/);
    assert.match((await claimReward(a, prix.id))!, /plus disponible/, "Un grand prix ne s'échange pas");
    const results = await Promise.all([claimReward(a, unique.id), claimReward(a, unique.id), claimReward(b, unique.id)]);
    assert.equal(results.filter((r) => r === null).length, 1, "Un seul lot en stock, une seule demande acceptée");
    assert.equal((await prisma.reward.findUniqueOrThrow({ where: { id: unique.id } })).stock, 0);
    assert.equal((await getWallet(a)).available + (await getWallet(b)).available, 400, "500 points gagnés à deux, 100 réservés");
    await prisma.rewardClaim.updateMany({ where: { rewardId: unique.id }, data: { status: "REFUSEE" } });
    assert.equal((await getWallet(a)).available, 400, "Un refus rend les points");
    assert.deepEqual((await getRanking(2031)).filter((m) => [a.id, b.id].includes(m.key)).map((m) => [m.points, m.rang]), [[400, 1], [100, 2]]);
    console.log("Récompenses : points, stock, demandes simultanées et classement OK");
  } finally {
    await prisma.rewardClaim.deleteMany({ where: { reward: { nom: tag } } });
    await prisma.reward.deleteMany({ where: { nom: tag } });
    await prisma.session.deleteMany({ where: { slug: tag } });
    await prisma.$disconnect();
  }
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
