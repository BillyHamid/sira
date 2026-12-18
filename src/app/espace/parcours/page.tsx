import type { Metadata } from "next";
import { getMember } from "@/lib/member";
import { badges, NIVEAUX, niveau, POINTS, SEUILS } from "@/lib/loyalty";
import { Icon } from "../../attestation/[slug]/ui-base";
import { MemberShell, PageTitle } from "../MemberShell";
import { LevelBanner, NextFormations, Share } from "../loyalty-ui";

export const metadata: Metadata = { title: "Mon parcours" };
export const dynamic = "force-dynamic";

export default async function ParcoursPage() {
  const member = await getMember();
  const { index } = niveau(member.formations);
  return (
    <MemberShell tab="parcours" member={member}>
      <PageTitle title="Mon parcours">Chaque IT Masterclass ajoute un cube à votre tour. Il est doré quand vous réussissez le quiz à {SEUILS.excellence}&nbsp;% ou plus.</PageTitle>
      <div className="space-y-8">
        <LevelBanner member={member} full />
        <section>
          <h2 className="text-lg font-bold tracking-tight">Mes badges</h2>
          <ul className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
            {badges(member.formations).map((b) => (
              <li key={b.id} className={`rounded-2xl p-4 sm:p-5 ${b.obtenu ? "bg-[#fff1c9]" : "border border-dashed border-slate-300"}`}>
                <span aria-hidden="true" className={`flex h-14 w-12 items-center justify-center [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)] ${b.obtenu ? "bg-[#ffc93c]" : "bg-slate-200 text-slate-500"}`}><Icon name={b.obtenu ? "award" : "lock"} className="h-6 w-6" /></span>
                <h3 className="mt-4 font-bold">{b.nom}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-700">{b.regle}</p>
                <p className="mt-2 text-sm font-bold">{b.obtenu ? "Obtenu" : b.etat}</p>
              </li>
            ))}
          </ul>
        </section>
        <NextFormations member={member} />
        <section className="rounded-2xl border border-slate-200 p-5 sm:p-6">
          <h2 className="text-lg font-bold tracking-tight">Les niveaux</h2>
          <ol className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {NIVEAUX.map((n, i) => (
              <li key={n.nom} aria-current={i === index || undefined} className={`rounded-xl p-4 ${i === index ? "bg-brand-700 text-white" : i < index ? "bg-brand-50" : "bg-slate-50"}`}>
                <p className="font-bold">{n.nom}</p>
                <p className="mt-0.5 text-sm">{n.points ? `dès ${n.points} points` : "au départ"}</p>
                {n.avantage && <p className="mt-2 text-sm font-semibold">{n.avantage}</p>}
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm leading-6 text-slate-700">Une formation suivie rapporte {POINTS.formation} points. La réussite aux quiz ajoute {POINTS.reussite} points dès {SEUILS.reussite} %, ou {POINTS.excellence} points dès {SEUILS.excellence} %. Un examen de certification réussi en rapporte {POINTS.certification}.</p>
        </section>
        <Share member={member} />
      </div>
    </MemberShell>
  );
}
