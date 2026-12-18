"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAuthenticated } from "./auth";
import { prisma } from "./prisma";
import { getMember } from "./member";
import { formationParRef } from "./boxa/formations";
import { claimReward, proposedRewards } from "./rewards";

async function requireAdmin() {
  if (!(await isAuthenticated())) redirect("/admin/login");
}

// ---------- Membre ----------
export async function claimRewardAction(_: string | null, formData: FormData): Promise<string | null> {
  const error = await claimReward(await getMember(), String(formData.get("rewardId") ?? ""));
  if (!error) revalidatePath("/espace", "layout");
  return error;
}

// ---------- Administration : récompenses ----------
const entier = (formData: FormData, name: string, max: number) => {
  const raw = String(formData.get(name) ?? "").trim();
  if (!raw) return null;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 0 && n <= max ? n : undefined; // undefined = saisie invalide
};

export async function addProposedRewardsAction() {
  await requireAdmin();
  if (!(await prisma.reward.count())) await prisma.reward.createMany({ data: proposedRewards() });
  revalidatePath("/admin/recompenses");
}

export async function saveRewardAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const nom = String(formData.get("nom") ?? "").trim().slice(0, 80);
  const points = entier(formData, "points", 1_000_000), rang = entier(formData, "rang", 20), annee = entier(formData, "annee", 2100), stock = entier(formData, "stock", 100_000);
  if (!nom || [points, rang, annee, stock].includes(undefined)) return;
  if (rang === 0 || (rang === null && !points) || (rang !== null && !annee)) return; // jamais de lot gratuit par oubli
  const data = {
    nom, description: String(formData.get("description") ?? "").trim().slice(0, 200), visuel: String(formData.get("visuel") ?? "cadeau"),
    points: rang === null ? points! : 0, rang, annee: rang === null ? null : annee, stock, active: formData.get("active") === "on",
  };
  if (id) await prisma.reward.updateMany({ where: { id }, data });
  else await prisma.reward.create({ data });
  revalidatePath("/admin/recompenses");
}

export async function updateClaimAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? ""), status = String(formData.get("status") ?? "");
  const from: Record<string, string[]> = { ACCEPTEE: ["EN_ATTENTE"], REMISE: ["ACCEPTEE"], REFUSEE: ["EN_ATTENTE", "ACCEPTEE"] };
  if (!from[status]) return;
  await prisma.$transaction(async (tx) => {
    const changed = await tx.rewardClaim.updateMany({ where: { id, status: { in: from[status] } }, data: { status } });
    if (!changed.count || status !== "REFUSEE") return;
    // Refus : le lot retourne en stock.
    const claim = await tx.rewardClaim.findUniqueOrThrow({ where: { id } });
    await tx.reward.updateMany({ where: { id: claim.rewardId, stock: { not: null } }, data: { stock: { increment: 1 } } });
  });
  revalidatePath("/admin/recompenses");
}

// ---------- Administration : certifications ----------
export async function saveCertificationAction(formData: FormData) {
  await requireAdmin();
  const ref = String(formData.get("certificationRef") ?? "");
  if (ref && !formationParRef(ref)?.certification) return;
  await prisma.session.updateMany({ where: { id: String(formData.get("sessionId") ?? "") }, data: { certificationRef: ref || null } });
  revalidatePath("/admin/certifications");
}

export async function saveExamAction(formData: FormData) {
  await requireAdmin();
  const result = String(formData.get("examResult") ?? "");
  if (!["", "REUSSI", "ECHEC"].includes(result)) return;
  await prisma.attestationAccount.updateMany({
    where: { id: String(formData.get("accountId") ?? ""), attestation: { session: { certificationRef: { not: null } } } },
    data: { examResult: result || null, examAt: result ? new Date() : null },
  });
  revalidatePath("/admin/certifications");
}
