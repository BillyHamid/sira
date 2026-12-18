// Compte membre FICTIF (démonstrations).
// Local : npx tsx prisma/seed-membre.ts  (relançable : remet le compte à zéro)
// Ajouter les formations manquantes et mettre à jour les intitulés, sans rien effacer : npx tsx prisma/seed-membre.ts --completer
// Production : npx tsx prisma/seed-membre.ts --production  (+ --lots pour copier le catalogue de récompenses)
//   avec DATABASE_URL / DIRECT_URL de Supabase et DEMO_MEMBRE_PASSWORD définis dans le terminal.
//   Ne touche qu'au compte démo : les vraies sessions et les vrais membres ne sont jamais modifiés.
import "dotenv/config";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "../src/lib/passwords";
import { pgConnectionString } from "../src/lib/pg-url";

// ---------- ACCÈS FICTIFS ----------
const EMAIL = "billy.ouattara@demo.test";
const PASSWORD_LOCAL = "demo-membre-2026"; // base locale uniquement
// -----------------------------------

const SLUG = "demo-espace-membre";
const url = process.env.DIRECT_URL || process.env.DATABASE_URL || "file:./dev.db";
const enLigne = !url.startsWith("file:");
// Le mot de passe local est visible dans le dépôt : en ligne, il vient du terminal, jamais du code.
if (enLigne && !process.argv.includes("--production")) {
  throw new Error("Base distante détectée : relancer avec --production pour confirmer.");
}
const PASSWORD = enLigne ? process.env.DEMO_MEMBRE_PASSWORD ?? "" : PASSWORD_LOCAL;
if (enLigne && PASSWORD.length < 12) {
  throw new Error("Définir DEMO_MEMBRE_PASSWORD (12 caractères minimum) avant de lancer en production.");
}

const prisma = new PrismaClient({
  adapter: enLigne ? new PrismaPg({ connectionString: pgConnectionString(url) }) : new PrismaBetterSqlite3({ url }),
});

// Catalogue de récompenses tel qu'en local (copié seulement avec --lots, si absent).
const LOTS = [
  { nom: "Voyage au Maroc", description: "Pour la première place du classement de l’année.", visuel: "maroc", points: 0, rang: 1, annee: 2027, stock: 1 },
  { nom: "Week-end détente pour deux", description: "Pour la deuxième place du classement de l’année : une nuit d’hôtel avec petit-déjeuner.", visuel: "weekend", points: 0, rang: 2, annee: 2027, stock: 1 },
  { nom: "Ordinateur portable", description: "Pour la troisième place du classement de l’année.", visuel: "ordinateur", points: 0, rang: 3, annee: 2027, stock: 1 },
  { nom: "Cursus de formation + certification", description: "Pour la quatrième place du classement de l’année : une IT Masterclass et son examen de certification offerts.", visuel: "examen", points: 0, rang: 4, annee: 2027, stock: 1 },
  { nom: "Écouteurs sans fil", description: "Pour réviser partout, au calme.", visuel: "ecouteurs", points: 700, stock: 10 },
  { nom: "Dîner pour deux à l’Azalaï", description: "Une belle table pour fêter votre réussite.", visuel: "diner", points: 1000, stock: 6 },
  { nom: "Examen de certification offert", description: "Nous prenons en charge votre prochain passage d’examen.", visuel: "examen", points: 1500, stock: 5 },
  { nom: "Tablette", description: "Vos cours et vos supports toujours avec vous.", visuel: "tablette", points: 2800, stock: 3 },
  { nom: "Nouveau téléphone", description: "Un smartphone récent, au choix avec l’équipe.", visuel: "telephone", points: 3500, stock: 2 },
];

async function copierLots() {
  let ajoutes = 0;
  for (const lot of LOTS) {
    if (await prisma.reward.count({ where: { nom: lot.nom } })) continue;
    await prisma.reward.create({ data: { ...lot, active: true } });
    ajoutes++;
  }
  console.log(`Récompenses : ${ajoutes} ajoutée(s), ${LOTS.length - ajoutes} déjà présente(s).`);
}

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
  { titre: "Sécurité de l’information, Lead Implementer (ISO/IEC 27001)", dateDebut: "8 au 10/12/2026", formateur: "Formateur fictif", note: null, comment: null, score: 9, downloaded: false },
  { titre: "Analyste des opérations de sécurité (SC-200)", dateDebut: "14 au 15/09/2026", formateur: "Awa Exemple", note: 17, comment: "Très bonne participation. Vos exercices pratiques étaient précis et bien expliqués au groupe.", score: 8, downloaded: true, certif: "SC-200", examen: "REUSSI" },
  { titre: "Analyse de données avec Power BI (PL-300)", dateDebut: "3 au 5/03/2026", formateur: "Formateur fictif", note: 15, comment: "De vrais progrès sur la modélisation et les tableaux de bord.", score: 7, downloaded: true, certif: "PL-300" },
  { titre: "PRINCE2 v7 Foundation", dateDebut: "20 au 21/10/2025", formateur: "Awa Exemple", note: 13, comment: null, score: null, downloaded: true, certif: "P2F", examen: "ECHEC" },
  { titre: "TOGAF Foundation", dateDebut: "12/06/2024", formateur: "Formateur fictif", note: 12, comment: null, score: 6, downloaded: true },
  // Ajouter à la fin : le rang dans la liste sert d'identifiant.
  { titre: "FortiGate Administrator", dateDebut: "7 au 8/11/2024", formateur: "Awa Exemple", note: 14, comment: "Bonne curiosité et questions pertinentes.", score: 7, downloaded: true },
  { titre: "Power Platform Developer (PL-400)", dateDebut: "18 au 19/02/2025", formateur: "Formateur fictif", note: 14, comment: null, score: 7, downloaded: true },
  { titre: "Gouvernance d’entreprise (ISO 37000)", dateDebut: "10 au 11/06/2025", formateur: "Awa Exemple", note: 16, comment: "Aisance remarquable lors de la présentation finale.", score: 8, downloaded: true },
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
  if (process.argv.includes("--lots")) await copierLots();
  if (!completer) await remettreAZero();
  const pdfData = await modelePdf();
  const passwordHash = await hashPassword(PASSWORD);
  for (const [i, f] of FORMATIONS.entries()) {
    const slug = i ? `${SLUG}-${i}` : SLUG;
    // --completer : ajoute les sessions manquantes et remet à jour l'intitulé des autres.
    if (completer && (await prisma.session.count({ where: { slug } }))) {
      await prisma.session.update({ where: { slug }, data: { titre: f.titre } });
      continue;
    }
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
  console.log(
    enLigne
      ? `Compte fictif prêt en production : ${EMAIL}, avec le mot de passe DEMO_MEMBRE_PASSWORD choisi.`
      : "Compte fictif prêt : identifiants en haut de prisma/seed-membre.ts"
  );
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
