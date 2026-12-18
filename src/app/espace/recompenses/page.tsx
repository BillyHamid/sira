import type { Metadata } from "next";
import { getMember } from "@/lib/member";
import { POINTS, SEUILS } from "@/lib/loyalty";
import { CLAIM_STATUS, getRanking, getWallet, visibleRewards } from "@/lib/rewards";
import { RewardArt, rewardTone } from "@/components/RewardArt";
import { MemberShell, PageTitle } from "../MemberShell";
import { ClaimButton } from "./ClaimButton";

export const metadata: Metadata = { title: "Récompenses" };
export const dynamic = "force-dynamic";

const fmt = (n: number) => n.toLocaleString("fr-FR");
const ordinal = (n: number) => (n === 1 ? "1re" : `${n}e`);

export default async function RecompensesPage() {
  const member = await getMember();
  const [{ claims, available }, rewards] = await Promise.all([getWallet(member), visibleRewards()]);
  const shop = rewards.filter((r) => r.rang === null);
  const year = new Date().getFullYear();
  const prizes = rewards.filter((r) => r.rang !== null && r.annee !== null && r.annee >= year);
  const prizeYear = Math.min(...prizes.map((p) => p.annee!));
  const podium = prizes.filter((p) => p.annee === prizeYear);
  const ranking = podium.length && prizeYear === year ? await getRanking(year) : [];
  const me = ranking.find((m) => m.ids.some((id) => member.formations.some((f) => f.id === id)));
  const ahead = me && ranking.filter((m) => m.rang < me.rang).at(-1);

  return (
    <MemberShell tab="recompenses" member={member}>
      <PageTitle title="Récompenses">Formez-vous, réussissez vos quiz et vos examens, puis choisissez votre lot.</PageTitle>
      <div className="space-y-10">
        {podium.length > 0 && (
          <section className="overflow-hidden rounded-3xl bg-[#0c2a45] p-5 text-white sm:p-8">
            <h2 className="text-3xl font-extrabold tracking-[-.04em] sm:text-4xl">Le grand prix {prizeYear}</h2>
            <p className="mt-2 max-w-2xl leading-7 text-white/90">Les membres qui gagnent le plus de points dans l’année remportent ces lots. Le classement s’arrête le 31 décembre {prizeYear}.</p>
            <ul className={`mt-6 grid gap-3 sm:grid-cols-2 ${podium.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
              {podium.map((p) => (
                <li key={p.id} className="overflow-hidden rounded-2xl bg-white text-[#0c2a45]">
                  <div className={`flex justify-center px-4 pt-4 ${rewardTone(p.visuel)}`}><RewardArt visuel={p.visuel} className="h-36 w-full" /></div>
                  <div className="p-4"><p className="text-sm font-bold text-brand-700">{ordinal(p.rang!)} place</p><h3 className="mt-1 text-xl font-extrabold tracking-tight">{p.nom}</h3></div>
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-2xl bg-white/10 px-5 py-4">
              {prizeYear > year ? `Le classement démarre le 1er janvier ${prizeYear}. Votre prochaine IT Masterclass peut vous lancer en tête.`
                : !me ? "Vous n’êtes pas encore classé cette année. Une IT Masterclass suffit pour entrer dans la course."
                : <>Vous êtes à la <strong>{ordinal(me.rang)} place</strong> sur {ranking.length}, avec {fmt(me.points)} points cette année. {ahead ? `Encore ${fmt(ahead.points - me.points + 1)} points pour dépasser la personne devant vous.` : "Gardez votre avance !"}</>}
            </p>
          </section>
        )}

        <section>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-2xl font-bold tracking-tight">La boutique</h2>
            <p className="rounded-full bg-[#ffc93c] px-5 py-2 font-bold">{fmt(available)} points disponibles</p>
          </div>
          {shop.length === 0 ? <p className="mt-4 rounded-2xl border border-slate-200 p-6 text-slate-700">Les récompenses arrivent bientôt. Vos points sont déjà comptés.</p> : (
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {shop.map((r) => {
                const missing = r.points - available, empty = r.stock !== null && r.stock <= 0;
                const waiting = claims.some((c) => c.rewardId === r.id && c.status === "EN_ATTENTE");
                return (
                  <li key={r.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200">
                    <div className={`flex justify-center p-5 ${rewardTone(r.visuel)}`}><RewardArt visuel={r.visuel} className="h-32 w-full" /></div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="text-lg font-bold leading-snug">{r.nom}</h3>
                      <p className="mt-1.5 text-sm leading-6 text-slate-700">{r.description}</p>
                      <p className="mt-3 font-extrabold text-brand-700">{fmt(r.points)} points</p>
                      <div className="mt-auto pt-4">
                        {waiting ? <p className="text-sm font-bold">✓ Demande envoyée</p>
                          : empty ? <p className="text-sm text-slate-600">Épuisé pour le moment</p>
                          : missing > 0 ? (
                            <>
                              <div aria-hidden="true" className="h-2 rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#f0ae00]" style={{ width: `${Math.max(0, available / r.points) * 100}%` }} /></div>
                              <p className="mt-2 text-sm text-slate-700">Encore {fmt(missing)} points</p>
                            </>
                          ) : <ClaimButton id={r.id} nom={r.nom} points={r.points} />}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {claims.length > 0 && (
          <section>
            <h2 className="text-xl font-bold tracking-tight">Mes demandes</h2>
            <ul className="mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-200 px-5">
              {claims.map((c) => <li key={c.id} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-3.5 text-sm"><span className="font-semibold">{c.reward.nom}</span><span className="text-slate-700">{CLAIM_STATUS[c.status]}</span></li>)}
            </ul>
          </section>
        )}

        <section>
          <h2 className="text-xl font-bold tracking-tight">Comment gagner des points</h2>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[[POINTS.certification, "Examen de certification réussi"], [POINTS.formation, "IT Masterclass suivie"], [POINTS.excellence, `Quiz réussi à ${SEUILS.excellence} % ou plus`], [POINTS.reussite, `Quiz réussi entre ${SEUILS.reussite} et ${SEUILS.excellence} %`]].map(([p, label]) => (
              <div key={label} className="flex flex-col-reverse justify-end rounded-2xl bg-brand-50 p-5"><dt className="mt-1 text-sm">{label}</dt><dd className="text-3xl font-extrabold tracking-tight text-brand-700">+{p}</dd></div>
            ))}
          </dl>
        </section>
      </div>
    </MemberShell>
  );
}
