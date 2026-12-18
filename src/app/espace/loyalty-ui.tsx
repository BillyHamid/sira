import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getShareBaseUrl } from "@/lib/share-url";
import type { getMember } from "@/lib/member";
import { prochaineSession, villeComplete } from "@/lib/boxa/formations";
import { badges, conseils, demandeId, niveau } from "@/lib/loyalty";
import { demanderFormationAction } from "@/lib/loyalty-actions";
import { getWallet, visibleRewards } from "@/lib/rewards";
import { RewardArt, rewardTone } from "@/components/RewardArt";
import { Celebrate } from "./Celebrate";
import { Tower } from "./Tower";
import css from "./loyalty.module.css";

type Member = Awaited<ReturnType<typeof getMember>>;
const pts = (n: number) => `${n.toLocaleString("fr-FR")} points`;

// Bannière : niveau, progression et tour de cubes.
export function LevelBanner({ member, full = false }: { member: Member; full?: boolean }) {
  const n = niveau(member.formations);
  const won = badges(member.formations).filter((b) => b.obtenu).length;
  return (
    <section aria-label="Mon niveau" className="grid items-center gap-x-8 gap-y-4 overflow-hidden rounded-3xl bg-brand-700 p-6 text-white sm:grid-cols-[1fr_auto] sm:p-8">
      <Celebrate memberId={member.id} level={n.index} levelName={n.actuel.nom} badges={won} />
      <div className="min-w-0">
        <p className="text-4xl font-extrabold tracking-[-.04em] sm:text-5xl">Niveau {n.actuel.nom}</p>
        <p className="mt-2 text-white/90">{pts(n.points)}, {won} badge{won > 1 ? "s" : ""}</p>
        <div aria-hidden="true" className="mt-6 h-3 max-w-md overflow-hidden rounded-full bg-white/20"><div className={`h-full rounded-full bg-[#ffc93c] ${css.barre}`} style={{ width: `${n.progression}%` }} /></div>
        <p className="mt-2.5 text-sm">{n.suivant ? <>Encore <strong>{pts(n.reste)}</strong> avant le niveau {n.suivant.nom}.</> : "Vous avez atteint le plus haut niveau. Merci de votre fidélité !"}</p>
        {n.actuel.avantage && <p className="mt-3 w-fit rounded-xl bg-white/15 px-4 py-2 text-sm">Votre avantage : <strong>{n.actuel.avantage}</strong></p>}
        {!full && <Link href="/espace/parcours" className="mt-5 inline-block rounded-full bg-white px-5 py-2.5 text-sm font-bold text-brand-800 transition-colors hover:bg-brand-50">Voir mon parcours</Link>}
      </div>
      <Tower formations={member.formations} className="mx-auto w-48 sm:w-60" />
    </section>
  );
}

// Formations conseillées selon les domaines suivis et la réussite aux quiz.
export async function NextFormations({ member }: { member: Member }) {
  const list = conseils(member.formations);
  if (!list.length) return null;
  const sent = new Set((await prisma.boxaLead.findMany({
    where: { sessionId: { in: list.map((c) => demandeId(member.id, c.formation.ref)) } }, select: { sessionId: true },
  })).map((l) => l.sessionId));
  return (
    <section aria-label="IT Masterclass conseillées">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4"><h2 className="text-lg font-bold tracking-tight">Votre prochaine étape</h2><Link href="/catalogue" className="text-sm font-semibold text-brand-700 hover:underline">Tout le catalogue</Link></div>
      <ul className="mt-3 grid gap-3 md:grid-cols-3">
        {list.map(({ formation: f, raison }, i) => (
          <li key={f.ref} className={`flex flex-col rounded-2xl p-5 ${["bg-[#ffe38a]", "bg-[#cfeafc]", "bg-[#bdf0df]"][i]}`}>
            <p className="text-sm leading-6">{raison}</p>
            <h3 className="mt-3 font-extrabold leading-snug tracking-tight text-balance wrap-anywhere">{f.nom}</h3>
            <p className="mt-2 text-sm">{[f.duree, villeComplete(f.lieu), prochaineSession(f)].filter(Boolean).join(" · ")}</p>
            <div className="mt-auto pt-5">
              {sent.has(demandeId(member.id, f.ref))
                ? <p className="py-2.5 text-sm font-bold">✓ Demande envoyée à l’équipe BOX</p>
                : <form action={demanderFormationAction}><input type="hidden" name="ref" value={f.ref} /><button type="submit" aria-label={`Être recontacté pour ${f.nom}`} className="cursor-pointer rounded-full bg-[#0c2a45] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-800">Être recontacté</button></form>}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-slate-600">En cliquant, vous transmettez votre nom, votre téléphone et votre email à l’équipe BOX.</p>
    </section>
  );
}

// Prochain lot à portée : le moins cher de ceux qui restent à gagner.
export async function NextReward({ member }: { member: Member }) {
  const [{ available }, rewards] = await Promise.all([getWallet(member), visibleRewards()]);
  const shop = rewards.filter((r) => r.rang === null && (r.stock === null || r.stock > 0));
  const ready = shop.filter((r) => r.points <= available).at(-1);
  const target = shop.find((r) => r.points > available) ?? ready;
  if (!target) return null;
  return (
    <Link href="/espace/recompenses" className="mt-3 flex flex-col items-stretch overflow-hidden rounded-2xl border border-slate-200 transition-shadow hover:shadow-[0_8px_30px_-12px_rgba(12,42,69,.3)] focus-visible:outline-2 focus-visible:outline-brand-600 sm:flex-row">
      <span className={`flex items-center justify-center px-6 py-3 ${rewardTone(target.visuel)}`}><RewardArt visuel={target.visuel} className="h-24 w-32" /></span>
      <span className="flex flex-1 flex-wrap items-center justify-between gap-x-6 gap-y-2 p-5">
        <span>
          <strong className="block text-lg tracking-tight">{target.nom}</strong>
          <span className="text-sm text-slate-700">{target.points > available ? `Encore ${pts(target.points - available)} pour obtenir ce lot.` : "Vous avez assez de points pour ce lot."}{ready && ready !== target ? ` Déjà à votre portée : ${ready.nom}.` : ""}</span>
        </span>
        <span className="font-bold text-brand-700">Voir les récompenses →</span>
      </span>
    </Link>
  );
}

// Le membre devient ambassadeur : affiche de sa réussite, invitation d'un collègue.
export async function Share({ member }: { member: Member }) {
  const url = await getShareBaseUrl();
  const ready = member.formations.some((f) => f.downloadedAt || f.examen === "REUSSI");
  const invite = `Je me forme avec Box.academy, voici leur catalogue : ${url}/catalogue`;
  return (
    <section className="grid gap-3 md:grid-cols-[1.6fr_1fr]">
      <div className="rounded-2xl bg-[#ffc93c] p-6 sm:p-8">
        <h2 className="text-2xl font-extrabold tracking-tight">Montrez votre réussite</h2>
        <p className="mt-2 max-w-md leading-7">{ready ? "Créez une affiche à votre nom, avec votre photo, prête pour LinkedIn, WhatsApp ou Instagram." : "Votre affiche sera prête dès votre première attestation ou certification."}</p>
        {ready && <Link href="/espace/affiche" className="mt-5 inline-block rounded-full bg-[#0c2a45] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-800">Créer mon affiche</Link>}
      </div>
      <div className="rounded-2xl border border-slate-200 p-6">
        <h2 className="text-lg font-bold tracking-tight">Invitez un collègue</h2>
        <p className="mt-1.5 text-sm leading-6 text-slate-700">Envoyez-lui le catalogue, il choisira son IT Masterclass.</p>
        <p className="mt-4"><a href={`https://wa.me/?text=${encodeURIComponent(invite)}`} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full border border-slate-300 px-5 py-2.5 text-sm font-bold transition-colors hover:border-brand-400 hover:bg-brand-50">Inviter par WhatsApp</a></p>
      </div>
    </section>
  );
}
