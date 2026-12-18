// Espace membre : une personne peut avoir un compte par formation ; ils partagent un memberId.
import { createHash, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import { getParticipantAccountId } from "./participant-auth";
import { verifyPassword } from "./passwords";
import { average, formationMonth, formationYear, sameIdentity } from "./member-stats";
import type { Examen } from "./loyalty";
import { parseQuestions, quizStatus } from "./quiz";

// Rattache entre eux les comptes d'une même personne. L'email n'étant pas vérifié, il ne suffit
// pas : seuls les comptes ouverts par ce mot de passe sont regroupés. Renvoie les ids reconnus.
export async function linkAccounts(email: string, password: string): Promise<string[]> {
  const accounts = await prisma.attestationAccount.findMany({
    where: { email },
    orderBy: { createdAt: "desc" },
    select: { id: true, passwordHash: true, memberId: true },
  });
  const mine: typeof accounts = [];
  for (const account of accounts) {
    if (await verifyPassword(password, account.passwordHash)) mine.push(account);
  }
  if (mine.length) {
    const groups = [...new Set(mine.flatMap((a) => a.memberId ?? []))];
    const memberId = groups[0] ?? randomUUID();
    if (groups.length !== 1 || mine.some((a) => !a.memberId)) {
      await prisma.attestationAccount.updateMany({
        where: { OR: [{ id: { in: mine.map((a) => a.id) } }, { memberId: { in: groups } }] },
        data: { memberId },
      });
    }
  }
  return mine.map((a) => a.id);
}

// Filtre Prisma : tous les comptes de la personne connectée (ou null si non connectée).
async function memberFilter() {
  const id = await getParticipantAccountId();
  if (!id) return null;
  const account = await prisma.attestationAccount.findUnique({ where: { id }, select: { memberId: true } });
  if (!account) return null;
  return account.memberId ? { memberId: account.memberId } : { id };
}

// Compte du membre connecté pour une attestation donnée, quel que soit celui du cookie.
export async function getMemberAccount(attestationId: string) {
  const where = await memberFilter();
  return where && prisma.attestationAccount.findFirst({ where: { ...where, attestationId } });
}

// Quiz joués sur cet appareil avant la création du compte : le cookie du quiz prouve la copie.
async function claimQuizzes(accounts: { id: string; nom: string; prenom: string; sessionId: string }[]) {
  for (const cookie of (await cookies()).getAll()) {
    if (!cookie.name.startsWith("quiz_")) continue;
    const player = await prisma.quizPlayer.findUnique({
      where: { tokenHash: createHash("sha256").update(cookie.value).digest("hex") },
      select: { id: true, name: true, accountId: true, quizId: true, quiz: { select: { sessionId: true } } },
    });
    if (!player || player.accountId) continue;
    const account = accounts.find((a) => a.sessionId === player.quiz.sessionId);
    if (!account || !sameIdentity(player.name, account.prenom, account.nom)) continue;
    if (await prisma.quizPlayer.count({ where: { quizId: player.quizId, accountId: account.id } })) continue;
    await prisma.quizPlayer.updateMany({ where: { id: player.id, accountId: null }, data: { accountId: account.id } });
  }
}

export async function getMember() {
  const where = await memberFilter();
  if (!where) redirect("/connexion");

  const accounts = await prisma.attestationAccount.findMany({
    where,
    orderBy: { createdAt: "desc" },
    select: {
      id: true, nom: true, prenom: true, email: true, telephone: true, createdAt: true, downloadedAt: true, boxNote: true, boxComment: true, examResult: true,
      attestation: {
        select: {
          active: true,
          session: { select: { id: true, slug: true, titre: true, formateur: true, lieu: true, dateDebut: true, createdAt: true, certificationRef: true } },
        },
      },
    },
  });
  await claimQuizzes(accounts.map((a) => ({ ...a, sessionId: a.attestation.session.id })));

  const quizzes = await prisma.quiz.findMany({
    where: { sessionId: { in: accounts.map((a) => a.attestation.session.id) }, status: { not: "DRAFT" } },
    orderBy: { createdAt: "asc" },
    select: {
      id: true, slug: true, title: true, sessionId: true, questions: true, status: true, startedAt: true, durationSeconds: true,
      players: { where: { answers: { not: null } }, select: { accountId: true, score: true, elapsedMs: true } },
    },
  });

  const formations = accounts.map((a) => {
    const s = a.attestation.session;
    const mine = quizzes.filter((q) => q.sessionId === s.id);
    const results = mine.flatMap((q) => {
      // Score et rang restent cachés tant que le quiz n'est pas terminé.
      const me = q.players.find((p) => p.accountId === a.id);
      if (!me || quizStatus(q) !== "CLOSED") return [];
      const time = (p: typeof me) => p.elapsedMs ?? q.durationSeconds * 1000;
      const total = parseQuestions(JSON.parse(q.questions)).length;
      return [{
        id: q.id, title: q.title, score: me.score, total, percent: (me.score / total) * 100,
        rank: 1 + q.players.filter((p) => p.score > me.score || (p.score === me.score && time(p) < time(me))).length,
        players: q.players.length,
      }];
    });
    return {
      id: a.id, slug: s.slug, titre: s.titre, formateur: s.formateur, lieu: s.lieu, dateDebut: s.dateDebut,
      year: formationYear(s.dateDebut, s.createdAt),
      month: formationMonth(s.dateDebut),
      examen: a.examResult as Examen, certificationRef: s.certificationRef,
      note: a.boxNote, comment: a.boxComment,
      available: a.attestation.active, downloadedAt: a.downloadedAt,
      results, success: average(results.map((r) => r.percent)),
      openQuiz: mine.find((q) => quizStatus(q) !== "CLOSED") ?? null,
    };
  }).sort((a, b) => b.year - a.year || (b.month ?? 0) - (a.month ?? 0));

  const latest = accounts[0];
  return {
    id: accounts[accounts.length - 1].id, // premier compte : repère stable de la personne
    prenom: latest.prenom, nom: latest.nom, email: latest.email, telephone: latest.telephone,
    since: accounts[accounts.length - 1].createdAt,
    formations,
    // Moyenne de toutes les copies, et non moyenne des moyennes.
    success: average(formations.flatMap((f) => f.results.map((r) => r.percent))),
    note: average(formations.flatMap((f) => f.note ?? [])),
  };
}

export type Formation = Awaited<ReturnType<typeof getMember>>["formations"][number];
