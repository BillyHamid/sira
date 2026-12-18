// Compte membre FICTIF pour tester /connexion en local.
// Lancer avec : npx tsx prisma/seed-membre.ts  (relançable : remet le compte à zéro)
// Ajouter seulement les formations manquantes, sans rien effacer : npx tsx prisma/seed-membre.ts --completer
import "dotenv/config";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { hashPassword } from "../src/lib/passwords";

// ---------- ACCÈS FICTIFS ----------
const EMAIL = "billy.ouattara@demo.test";
const PASSWORD = "demo-membre-2026";
// -----------------------------------

const SLUG = "demo-espace-membre";
const url = process.env.DATABASE_URL ?? "file:./dev.db";
// Identifiants visibles dans le dépôt : jamais ailleurs que sur la base SQLite locale.
if (!url.startsWith("file:")) throw new Error("Compte fictif réservé à la base locale.");

const prisma = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });

async function modelePdf() {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([842, 595]);
  const font = await pdf.embedFont(StandardFonts.HelveticaBold);
  const blue = rgb(0.07, 0.51, 0.78);
  page.drawRectangle({ x: 30, y: 30, width: 782, height: 535, borderColor: blue, borderWidth: 3 });
  const center = (text: string, y: number, size: number) =>
    page.drawText(text, { x: (842 - font.widthOfTextAtSize(text, size)) / 2, y, size, font, color: blue });
  center("ATTESTATION DE FORMATION", 440, 34);
  center("SPÉCIMEN - document fictif", 120, 16);
  return new Uint8Array(await pdf.save());
}

// Parcours fictif : huit formations sur trois ans, avec quiz, notes et appréciations.
const FORMATIONS: { titre: string; dateDebut: string; formateur: string; note: number | null; comment: string | null; score: number | null; downloaded: boolean; certif?: string; examen?: string }[] = [
  { titre: "Formation de démonstration", dateDebut: "8 au 10/12/2026", formateur: "Formateur fictif", note: null, comment: null, score: 9, downloaded: false },
  { titre: "Cybersécurité au quotidien (démo)", dateDebut: "14 au 15/09/2026", formateur: "Awa Exemple", note: 17, comment: "Très bonne participation. Vos exercices pratiques étaient précis et bien expliqués au groupe.", score: 8, downloaded: true, certif: "SC-200", examen: "REUSSI" },
  { titre: "Excel pour l’analyse de données (démo)", dateDebut: "3 au 5/03/2026", formateur: "Formateur fictif", note: 15, comment: "De vrais progrès sur les tableaux croisés.", score: 7, downloaded: true, certif: "PL-300" },
  { titre: "Gestion de projet (démo)", dateDebut: "20 au 21/10/2025", formateur: "Awa Exemple", note: 13, comment: null, score: null, downloaded: true, certif: "P2F", examen: "ECHEC" },
  { titre: "Bureautique essentielle (démo)", dateDebut: "12/06/2024", formateur: "Formateur fictif", note: 12, comment: null, score: 6, downloaded: true },
  // Ajouter à la fin : le rang dans la liste sert d'identifiant.
  { titre: "Sensibilisation à la sécurité (démo)", dateDebut: "7 au 8/11/2024", formateur: "Awa Exemple", note: 14, comment: "Bonne curiosité et questions pertinentes.", score: 7, downloaded: true },
  { titre: "Word et PowerPoint professionnels (démo)", dateDebut: "18 au 19/02/2025", formateur: "Formateur fictif", note: 14, comment: null, score: 7, downloaded: true },
  { titre: "Prise de parole en public (démo)", dateDebut: "10 au 11/06/2025", formateur: "Awa Exemple", note: 16, comment: "Aisance remarquable lors de la présentation finale.", score: 8, downloaded: true },
];
const questions = JSON.stringify(
  Array.from({ length: 10 }, (_, i) => ({ text: `Question fictive ${i + 1}`, options: ["Oui", "Non"], correct: [0] }))
);

async function remettreAZero() {
  await prisma.rewardClaim.deleteMany({ where: { account: { email: EMAIL } } });
  await prisma.quiz.deleteMany({ where: { slug: { startsWith: SLUG } } });
  await prisma.session.deleteMany({ where: { slug: { startsWith: SLUG } } });
}

async function main() {
  const completer = process.argv.includes("--completer");
  if (!completer) await remettreAZero();
  const pdfData = await modelePdf();
  const passwordHash = await hashPassword(PASSWORD);
  for (const [i, f] of FORMATIONS.entries()) {
    const slug = i ? `${SLUG}-${i}` : SLUG;
    if (completer && (await prisma.session.count({ where: { slug } }))) continue;
    const session = await prisma.session.create({
      data: {
        slug, titre: f.titre, formateur: f.formateur, dateDebut: f.dateDebut, lieu: "Ouagadougou",
        certificationRef: f.certif,
        active: false, // n'apparaît pas parmi les formations ouvertes de l'accueil
        attestation: {
          create: {
            pdfData, fileName: "attestation-demo.pdf", passwordHash,
            accounts: {
              create: {
                nom: "OUATTARA", prenom: "Billy", email: EMAIL, telephone: "00 00 00 00", passwordHash,
                memberId: "demo-membre", boxNote: f.note, boxComment: f.comment,
                examResult: f.examen, examAt: f.examen ? new Date() : null,
                createdAt: new Date(Number(f.dateDebut.slice(-4)), i < 5 ? 11 - i : 11, 10 + i),
                downloadedAt: f.downloaded ? new Date() : null,
              },
            },
          },
        },
      },
      include: { attestation: { include: { accounts: true } } },
    });
    if (f.score === null) continue;
    const player = (name: string, score: number, accountId?: string) => ({
      name, score, accountId, tokenHash: `${slug}-${name}`, answers: "{}", elapsedMs: 90_000 + score * 1000, finishedAt: new Date(),
    });
    await prisma.quiz.create({
      data: {
        slug: `${slug}-quiz`, title: "Quiz de fin de formation", sessionId: session.id, questions, status: "CLOSED",
        players: {
          create: [
            player("Billy OUATTARA", f.score, session.attestation!.accounts[0].id),
            player("Participant A", 8), player("Participant B", 7), player("Participant C", 5), player("Participant D", 4),
          ],
        },
      },
    });
  }
  console.log("Compte fictif prêt : identifiants en haut de prisma/seed-membre.ts");
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
