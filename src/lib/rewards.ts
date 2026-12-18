// Récompenses : solde de points, échanges et classement annuel.
import { prisma } from "./prisma";
import { classer, pointsFormation, type Examen } from "./loyalty";
import { average, formationYear } from "./member-stats";
import { parseQuestions, quizStatus } from "./quiz";

export const CLAIM_STATUS: Record<string, string> = { EN_ATTENTE: "En attente de validation", ACCEPTEE: "Acceptée, à retirer", REMISE: "Remise", REFUSEE: "Refusée, points rendus" };

type Member = { id: string; prenom: string; nom: string; email: string; telephone: string; formations: { id: string; success: number | null; examen: Examen }[] };

const earned = (member: Member) => member.formations.reduce((n, f) => n + pointsFormation(f), 0);

export async function getWallet(member: Member) {
  const claims = await prisma.rewardClaim.findMany({
    where: { accountId: { in: member.formations.map((f) => f.id) } },
    orderBy: { createdAt: "desc" },
    include: { reward: { select: { nom: true } } },
  });
  const spent = claims.reduce((n, c) => n + (c.status === "REFUSEE" ? 0 : c.points), 0);
  return { claims, available: earned(member) - spent };
}

export const visibleRewards = () => prisma.reward.findMany({ where: { active: true }, orderBy: [{ rang: "asc" }, { points: "asc" }] });

// Échange des points contre une récompense. Renvoie un message d'erreur, ou null si la demande est enregistrée.
export async function claimReward(member: Member, rewardId: string): Promise<string | null> {
  const accountIds = member.formations.map((f) => f.id);
  try {
    return await prisma.$transaction(async (tx) => {
      const reward = await tx.reward.findUnique({ where: { id: rewardId } });
      if (!reward || !reward.active || reward.rang !== null) return "Cette récompense n’est plus disponible.";
      const claims = await tx.rewardClaim.findMany({ where: { accountId: { in: accountIds }, status: { not: "REFUSEE" } } });
      if (claims.some((c) => c.rewardId === rewardId && c.status === "EN_ATTENTE")) return "Vous avez déjà une demande en attente pour cette récompense.";
      if (earned(member) - claims.reduce((n, c) => n + c.points, 0) < reward.points) return "Vous n’avez pas encore assez de points.";
      if (reward.stock !== null) {
        const taken = await tx.reward.updateMany({ where: { id: rewardId, stock: { gt: 0 } }, data: { stock: { decrement: 1 } } });
        if (!taken.count) return "Cette récompense est épuisée.";
      }
      await tx.rewardClaim.create({ data: { rewardId, accountId: member.id, nom: `${member.prenom} ${member.nom}`, contact: [member.telephone, member.email].filter(Boolean).join(" · "), points: reward.points } });
      return null;
    }, { isolationLevel: "Serializable" });
  } catch (error) {
    console.error("Échange de points :", error);
    return "La demande n’a pas pu être enregistrée. Réessayez.";
  }
}

// Classement de l'année : points gagnés par chaque membre sur les formations de cette année-là.
export async function getRanking(year: number) {
  const accounts = await prisma.attestationAccount.findMany({
    select: {
      id: true, memberId: true, nom: true, prenom: true, telephone: true, email: true, examResult: true,
      attestation: { select: { session: { select: { dateDebut: true, createdAt: true } } } },
      quizPlayers: { where: { answers: { not: null } }, select: { score: true, quizId: true } },
    },
  });
  const current = accounts.filter((a) => formationYear(a.attestation.session.dateDebut, a.attestation.session.createdAt) === year);
  const quizzes = await prisma.quiz.findMany({
    where: { id: { in: [...new Set(current.flatMap((a) => a.quizPlayers.map((p) => p.quizId)))] } },
    select: { id: true, questions: true, status: true, startedAt: true, durationSeconds: true },
  });
  const totals = new Map(quizzes.filter((q) => quizStatus(q) === "CLOSED").map((q) => [q.id, parseQuestions(JSON.parse(q.questions)).length]));
  const members = new Map<string, { key: string; ids: string[]; nom: string; contact: string; points: number }>();
  for (const a of current) {
    const key = a.memberId ?? a.id;
    const m = members.get(key) ?? { key, ids: [], nom: `${a.prenom} ${a.nom}`, contact: [a.telephone, a.email].filter(Boolean).join(" · "), points: 0 };
    const success = average(a.quizPlayers.flatMap((p) => { const total = totals.get(p.quizId); return total ? [(p.score / total) * 100] : []; }));
    m.ids.push(a.id);
    m.points += pointsFormation({ success, examen: a.examResult as Examen });
    members.set(key, m);
  }
  return classer([...members.values()]);
}

// Propositions de départ : créées masquées depuis l'administration, à ajuster puis à publier.
export function proposedRewards(now = new Date()) {
  // En fin d'année, le grand prix porte sur l'année suivante pour laisser sa chance à chacun.
  const annee = now.getFullYear() + (now.getMonth() >= 9 ? 1 : 0);
  return [
    { nom: "Voyage à Dubaï", description: "Pour la première place du classement de l’année.", visuel: "dubai", rang: 1, annee, stock: 1 },
    { nom: "Voyage au Maroc", description: "Pour la deuxième place du classement de l’année.", visuel: "maroc", rang: 2, annee, stock: 1 },
    { nom: "Ordinateur portable", description: "Pour la troisième place du classement de l’année.", visuel: "ordinateur", rang: 3, annee, stock: 1 },
    { nom: "Kit Box.academy", description: "T-shirt, gourde et carnet aux couleurs de Box.academy.", visuel: "cadeau", points: 300, stock: 30 },
    { nom: "Écouteurs sans fil", description: "Pour réviser partout, au calme.", visuel: "ecouteurs", points: 700, stock: 10 },
    { nom: "Dîner pour deux à l’Azalaï", description: "Une belle table pour fêter votre réussite.", visuel: "diner", points: 1000, stock: 6 },
    { nom: "Examen de certification offert", description: "Nous prenons en charge votre prochain passage d’examen.", visuel: "examen", points: 1500, stock: 5 },
    { nom: "Week-end détente pour deux", description: "Une nuit d’hôtel avec petit-déjeuner.", visuel: "weekend", points: 2000, stock: 3 },
    { nom: "Tablette", description: "Vos cours et vos supports toujours avec vous.", visuel: "tablette", points: 2800, stock: 3 },
    { nom: "Nouveau téléphone", description: "Un smartphone récent.", visuel: "telephone", points: 3500, stock: 2 },
  ];
}
