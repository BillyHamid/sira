// Test sur la base locale : le regroupement des comptes exige le mot de passe, pas seulement l'email.
// Lancer avec : npx tsx tests/member-link.integration.ts
import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { prisma } from "../src/lib/prisma";
import { linkAccounts } from "../src/lib/member";
import { hashPassword } from "../src/lib/passwords";

async function main() {
  if (!process.env.DATABASE_URL?.startsWith("file:")) throw new Error("Test réservé à SQLite local.");
  const tag = `test-lien-${randomUUID()}`;
  const email = `${tag}@example.test`;
  try {
    const create = async (n: number, password: string) => {
      const session = await prisma.session.create({
        data: {
          slug: `${tag}-${n}`, titre: "Test", formateur: "Test", active: false,
          attestation: { create: { pdfData: new Uint8Array([1]), fileName: "t.pdf", passwordHash: "x", accounts: {
            create: { nom: "Test", prenom: "Test", email, telephone: "0", passwordHash: await hashPassword(password) } } } },
        },
        include: { attestation: { include: { accounts: true } } },
      });
      return session.attestation!.accounts[0].id;
    };
    const a = await create(1, "titulaire-1");
    const b = await create(2, "titulaire-1");
    const intruder = await create(3, "autre-personne");
    const memberId = async (id: string) => (await prisma.attestationAccount.findUniqueOrThrow({ where: { id } })).memberId;

    assert.deepEqual(await linkAccounts(email, "mauvais"), [], "Mauvais mot de passe : rien n'est reconnu");
    assert.equal(await memberId(a), null);
    assert.deepEqual((await linkAccounts(email, "titulaire-1")).sort(), [a, b].sort());
    assert.ok(await memberId(a));
    assert.equal(await memberId(a), await memberId(b));
    assert.deepEqual(await linkAccounts(email, "autre-personne"), [intruder]);
    assert.notEqual(await memberId(intruder), await memberId(a), "Même email, autre mot de passe : parcours séparés");
    console.log("Regroupement des comptes validé : mot de passe exigé, parcours étanches.");
  } finally {
    await prisma.session.deleteMany({ where: { slug: { startsWith: tag } } });
    await prisma.$disconnect();
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
