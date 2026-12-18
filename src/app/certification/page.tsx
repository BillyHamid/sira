import type { Metadata } from "next";
import Link from "next/link";
import { FORMATIONS, prochaineSession, villeComplete } from "@/lib/boxa/formations";
import { CONTACT } from "@/lib/contact";
import { h2, NextStep, primary, PublicPage, secondary, wrap } from "@/components/PublicPage";

export const metadata: Metadata = {
  title: "Certification",
  description: "Les IT Masterclass certifiantes de Box.academy : Microsoft, Fortinet, ISO, TOGAF et PRINCE2.",
};
// Les dates à venir dépendent du jour de la visite.
export const dynamic = "force-dynamic";

const hex = "[clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]";
const FAMILIES: Record<string, { title: string; text: string; tone: string }> = {
  Microsoft: { title: "Microsoft", text: "Données, applications métier et opérations de sécurité.", tone: "bg-[#cfeafc]" },
  ISO: { title: "Normes ISO", text: "Sécurité de l’information, intelligence artificielle et gouvernance.", tone: "bg-[#ffe38a]" },
  TOGAF: { title: "TOGAF", text: "Architecture d’entreprise, du niveau Foundation au niveau Practitioner.", tone: "bg-[#bdf0df]" },
  Fortinet: { title: "Fortinet", text: "Administration des pare-feu FortiGate.", tone: "bg-[#ffd0c6]" },
  PRINCE2: { title: "PRINCE2", text: "Gestion de projet structurée.", tone: "bg-[#cfeafc]" },
};

export default function CertificationPage() {
  const certifiantes = FORMATIONS.filter((f) => f.certification);
  const families = [...new Set(certifiantes.map((f) => f.certification!))]
    .map((key) => ({ ...(FAMILIES[key] ?? { title: key, text: "", tone: "bg-brand-50" }), key, items: certifiantes.filter((f) => f.certification === key) }))
    .sort((a, b) => b.items.length - a.items.length);

  return (
    <PublicPage
      crumb="Certification"
      title="Faites reconnaître vos compétences."
      lead="Nos IT Masterclass certifiantes vous préparent aux certifications demandées par les entreprises, en quatre ou cinq jours."
      actions={<><a href="#certifications" className={primary}>Voir les certifications</a><Link href="/catalogue" className={secondary}>Tout le catalogue</Link></>}
      visual={<Badges />}
    >
      <section id="certifications" className={`${wrap} scroll-mt-26 py-16 sm:py-24 md:scroll-mt-16`}>
        <h2 className={h2}>{certifiantes.length} IT Masterclass certifiantes</h2>
        <div className="mt-10 space-y-5">
          {families.map((f) => (
            <section key={f.key} aria-label={f.title} className={`grid gap-6 rounded-[2rem] p-6 sm:p-8 lg:grid-cols-[1fr_2fr] lg:gap-10 ${f.tone}`}>
              <div><h3 className="text-3xl font-extrabold tracking-[-.04em]">{f.title}</h3><p className="mt-3 leading-7 text-[#0c2a45]/85">{f.text}</p></div>
              <ul className="space-y-3">
                {f.items.map((x) => {
                  const date = prochaineSession(x);
                  return (
                    <li key={x.ref} className="rounded-3xl bg-white p-5 sm:p-6">
                      <p className="text-sm font-bold text-brand-700">{x.ref}</p>
                      <h4 className="mt-1 text-lg font-bold leading-snug wrap-anywhere">{x.nom}</h4>
                      <p className="mt-2 text-slate-600">{x.duree} · {villeComplete(x.lieu)} · {date ?? "prochaine date à confirmer"}</p>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </section>

      <section className="bg-brand-50">
        <div className={`${wrap} py-16 sm:py-24`}>
          <h2 className={h2}>Certification ou attestation ?</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <div className="rounded-[2rem] bg-brand-700 p-8 text-white"><h3 className="text-2xl font-extrabold tracking-[-.03em]">La certification</h3><p className="mt-3 leading-7">Elle est délivrée par l’organisme certificateur, après la réussite de son examen. Nos IT Masterclass certifiantes vous y préparent.</p></div>
            <div className="rounded-[2rem] bg-white p-8"><h3 className="text-2xl font-extrabold tracking-[-.03em]">L’attestation</h3><p className="mt-3 leading-7 text-slate-600">Elle est remise par BOX AFRICA à la fin de l’IT Masterclass et confirme votre participation.</p><Link href="/attestation" className="mt-5 inline-block font-bold text-brand-700 underline-offset-4 hover:underline">Obtenir mon attestation →</Link></div>
          </div>
        </div>
      </section>

      <div className="pt-16 sm:pt-24">
        <NextStep title="Quelle certification viser ?" text="Parlez-nous de votre métier et de votre niveau : nous vous orientons et vous donnons les dates et les tarifs.">
          {CONTACT.telephones.map((t) => <a key={t} href={`tel:${t.replace(/[^+\d]/g, "")}`} className={`${primary} whitespace-nowrap`}>{t}</a>)}
        </NextStep>
      </div>
    </PublicPage>
  );
}

// Illustration : nid d'abeilles des certifications proposées.
function Badges() {
  const rows = [["PL-300", "SC-200"], ["TOGAF", "ISO 27001", "PRINCE2"], ["ISO 42001", "FortiGate"]];
  const tones = ["bg-white", "bg-brand-500 text-white", "bg-[#ffd23f]", "bg-[#0c2a45] text-white", "bg-[#bdf0df]", "bg-[#ffd0c6]", "bg-white"];
  return (
    <div aria-hidden="true" className="mx-auto w-full max-w-[24rem]">
      {rows.map((row, r) => (
        <div key={r} className={`flex justify-center gap-2 ${r ? "-mt-[6.5%]" : ""}`}>
          {row.map((label, i) => <span key={label} className={`flex aspect-[.866] w-[31.5%] items-center justify-center px-2 text-center text-sm font-extrabold leading-tight sm:text-base ${hex} ${tones[[0, 2, 5][r] + i]}`}>{label}</span>)}
        </div>
      ))}
    </div>
  );
}
