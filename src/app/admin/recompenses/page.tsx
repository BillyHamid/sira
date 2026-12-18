import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CLAIM_STATUS, getRanking } from "@/lib/rewards";
import { addProposedRewardsAction, saveRewardAction, updateClaimAction } from "@/lib/reward-actions";
import { ARTS, RewardArt, rewardTone } from "@/components/RewardArt";
import type { Reward } from "@/generated/prisma/client";
import AdminHeader from "../AdminHeader";

export const dynamic = "force-dynamic";

const field = "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal";
const save = "cursor-pointer rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700";
const empty = "mt-3 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600";

export default async function AdminRecompensesPage() {
  if (!(await isAuthenticated())) redirect("/admin/login");
  const year = new Date().getFullYear();
  const [rewards, claims, ranking] = await Promise.all([
    prisma.reward.findMany({ orderBy: [{ rang: "asc" }, { points: "asc" }] }),
    prisma.rewardClaim.findMany({ orderBy: { createdAt: "desc" }, include: { reward: { select: { nom: true } } } }),
    getRanking(year),
  ]);
  const prizes = rewards.filter((r) => r.rang !== null), shop = rewards.filter((r) => r.rang === null);

  return (
    <>
      <AdminHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 text-slate-900">
        <h1 className="text-2xl font-bold tracking-tight">Récompenses</h1>
        <p className="mt-1 text-sm text-slate-600">Les membres ne voient que les lots publiés. Vérifiez le budget et le stock avant de publier.</p>

        <h2 className="mt-8 text-lg font-bold">Demandes des membres</h2>
        {claims.length === 0 ? <p className={empty}>Aucune demande pour le moment.</p> : (
          <ul className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white px-5">
            {claims.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm">
                <span><strong>{c.reward.nom}</strong>, {c.points.toLocaleString("fr-FR")} points<span className="block text-slate-600">{c.nom}, {c.contact}, le {c.createdAt.toLocaleDateString("fr-FR")}</span></span>
                <span className="flex flex-wrap items-center gap-2">
                  <span className="mr-2 font-medium">{CLAIM_STATUS[c.status]}</span>
                  {c.status === "EN_ATTENTE" && <Step id={c.id} status="ACCEPTEE" label="Accepter" />}
                  {c.status === "ACCEPTEE" && <Step id={c.id} status="REMISE" label="Lot remis" />}
                  {["EN_ATTENTE", "ACCEPTEE"].includes(c.status) && <Step id={c.id} status="REFUSEE" label="Refuser" quiet />}
                </span>
              </li>
            ))}
          </ul>
        )}

        <h2 className="mt-10 text-lg font-bold">Classement {year}</h2>
        {ranking.length === 0 ? <p className={empty}>Aucun point gagné cette année.</p> : (
          <ol className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white px-5 text-sm">
            {ranking.slice(0, 10).map((m) => <li key={m.key} className="flex flex-wrap items-baseline gap-x-4 py-3"><strong className="w-6">{m.rang}</strong><span className="flex-1"><strong>{m.nom}</strong> <span className="text-slate-600">{m.contact}</span></span><span className="font-semibold">{m.points.toLocaleString("fr-FR")} points</span></li>)}
          </ol>
        )}

        {rewards.length === 0 && (
          <div className="mt-10 rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold">Commencer avec nos propositions</h2>
            <p className="mt-1 text-sm text-slate-600">Dix lots, du kit Box.academy au voyage à Dubaï. Ils restent masqués tant que vous ne les publiez pas.</p>
            <form action={addProposedRewardsAction} className="mt-4"><button type="submit" className={save}>Ajouter les propositions</button></form>
          </div>
        )}
        {prizes.length > 0 && <><h2 className="mt-10 text-lg font-bold">Grand prix de l’année</h2><div className="mt-3 grid gap-3 lg:grid-cols-2">{prizes.map((r) => <RewardForm key={r.id} reward={r} />)}</div></>}
        {shop.length > 0 && <><h2 className="mt-10 text-lg font-bold">Lots à échanger contre des points</h2><div className="mt-3 grid gap-3 lg:grid-cols-2">{shop.map((r) => <RewardForm key={r.id} reward={r} />)}</div></>}
        <h2 className="mt-10 text-lg font-bold">Nouveau lot</h2>
        <div className="mt-3 lg:w-1/2"><RewardForm key={rewards.length} /></div>
      </main>
    </>
  );
}

function Step({ id, status, label, quiet }: { id: string; status: string; label: string; quiet?: boolean }) {
  return <form action={updateClaimAction}><input type="hidden" name="id" value={id} /><input type="hidden" name="status" value={status} /><button type="submit" className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold ${quiet ? "border border-slate-300 hover:bg-slate-100" : "bg-slate-900 text-white hover:bg-slate-700"}`}>{label}</button></form>;
}

function RewardForm({ reward: r }: { reward?: Reward }) {
  const label = "text-sm font-medium";
  return (
    <form action={saveRewardAction} className="rounded-xl border border-slate-200 bg-white p-5">
      <input type="hidden" name="id" value={r?.id ?? ""} />
      <div className="flex gap-4">
        <div className={`flex h-20 w-28 shrink-0 items-center justify-center rounded-lg p-2 ${rewardTone(r?.visuel ?? "cadeau")}`}><RewardArt visuel={r?.visuel ?? "cadeau"} className="h-full" /></div>
        <label className={`flex-1 ${label}`}>Nom<input name="nom" required maxLength={80} defaultValue={r?.nom} className={field} /></label>
      </div>
      <label className={`mt-3 block ${label}`}>Description<input name="description" maxLength={200} defaultValue={r?.description} className={field} /></label>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {r && r.rang !== null ? <>
          <label className={label}>Place<input name="rang" type="number" min={1} max={20} required defaultValue={r.rang} className={field} /></label>
          <label className={label}>Année<input name="annee" type="number" min={2026} max={2100} required defaultValue={r.annee ?? ""} className={field} /></label>
        </> : <label className={label}>Points<input name="points" type="number" min={1} required defaultValue={r?.points} className={field} /></label>}
        <label className={label}>Stock<input name="stock" type="number" min={0} defaultValue={r?.stock ?? ""} placeholder="Illimité" className={field} /></label>
        <label className={label}>Image<select key={r?.visuel} name="visuel" defaultValue={r?.visuel ?? "cadeau"} className={field}>{Object.entries(ARTS).map(([k, a]) => <option key={k} value={k}>{a.label}</option>)}</select></label>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm font-medium"><input key={String(r?.active)} type="checkbox" name="active" defaultChecked={r?.active} className="h-4 w-4" />Publié</label>
        <button type="submit" className={save}>{r ? "Enregistrer" : "Ajouter"}</button>
      </div>
    </form>
  );
}
