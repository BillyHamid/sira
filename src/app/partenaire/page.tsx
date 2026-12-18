import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CONTACT } from "@/lib/contact";
import { TechPartners } from "./TechPartners";
import { h2, HexPhoto, NextStep, primary, PublicPage, secondary, wrap } from "@/components/PublicPage";

export const metadata: Metadata = {
  title: "Partenaire",
  description: "Entreprises, écoles et formateurs : construisez vos IT Masterclass avec BOX AFRICA.",
};

const AUDIENCES = [
  { title: "Entreprises et associations", tone: "bg-[#cfeafc]", text: "Formez vos équipes ensemble, sur un sujet utile à leur travail.", topics: ["Une session réservée à votre groupe", "L’avis des participants dès la fin", "Une attestation pour chacun"] },
  { title: "Écoles et centres de formation", tone: "bg-[#ffe38a]", text: "Complétez vos cours avec une IT Masterclass courte et concrète.", topics: ["Un quiz en direct avec toute la salle", "Un espace personnel pour chaque apprenant", "Des résultats faciles à suivre"] },
  { title: "Formateurs", tone: "bg-[#bdf0df]", text: "Animez votre session, la plateforme s’occupe du reste.", topics: ["Un lien et un QR code à partager", "Les retours réunis au même endroit", "Les attestations remplies automatiquement"] },
];
const ROOMS = [
  { src: "/locaux/salle.webp", name: "La salle de formation", text: "Une grande table, un écran et un paperboard.", big: true },
  { src: "/locaux/cafe-fenetre.webp", name: "L’espace café", text: "Pour souffler entre deux séances." },
  { src: "/locaux/salon.webp", name: "Le salon", text: "Pour un échange au calme." },
];
const STEPS = [["On se parle", "Votre public, votre sujet, vos dates."], ["On prépare", "Le programme, le formateur et le lieu."], ["On forme", "Le groupe participe, joue et donne son avis."], ["On fait le point", "Vous voyez les retours et la suite à donner."]];

export default function PartenairePage() {
  const contact = [
    CONTACT.email && { label: CONTACT.email, href: `mailto:${CONTACT.email}?subject=${encodeURIComponent("Partenariat avec BOX AFRICA")}` },
    ...CONTACT.telephones.map((t) => ({ label: t, href: `tel:${t.replace(/[^+\d]/g, "")}` })),
  ].filter((c) => !!c);
  return (
    <PublicPage
      crumb="Partenaire"
      title="Formons vos équipes ensemble."
      lead="Vous connaissez votre public. Nous apportons la salle, la méthode et les outils pour suivre chaque participant."
      actions={<><a href="#contact" className={primary}>Parler de mon projet</a><a href="#locaux" className={secondary}>Voir les locaux</a></>}
      visual={<HexPhoto src="/locaux/accueil.webp" alt="L’accueil de Box.academy et son enseigne lumineuse" position="42% 50%" />}
    >
      <TechPartners />

      <section className={`${wrap} py-16 sm:py-24`}>
        <h2 className={h2}>À chacun son partenariat</h2>
        <ul className="mt-10 grid gap-5 lg:grid-cols-3">
          {AUDIENCES.map((a) => (
            <li key={a.title} className={`flex flex-col rounded-[2rem] p-8 ${a.tone}`}>
              <h3 className="text-2xl font-extrabold leading-tight tracking-[-.03em]">{a.title}</h3>
              <p className="mt-3 leading-7 text-[#0c2a45]/85">{a.text}</p>
              <ul className="mt-7 space-y-3 border-t border-[#0c2a45]/15 pt-6">{a.topics.map((t) => <li key={t} className="flex gap-3 font-semibold leading-6"><span aria-hidden="true">✓</span>{t}</li>)}</ul>
            </li>
          ))}
        </ul>
      </section>

      <section id="locaux" className="scroll-mt-26 bg-brand-50 md:scroll-mt-16">
        <div className={`${wrap} py-16 sm:py-24`}>
          <h2 className={h2}>Des locaux prêts à recevoir votre groupe</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-[1.7fr_1fr] md:grid-rows-2">
            {ROOMS.map((r) => (
              <figure key={r.src} className={`group relative min-h-64 overflow-hidden rounded-[2rem] ${r.big ? "md:row-span-2 md:min-h-[34rem]" : ""}`}>
                <Image src={r.src} alt={r.name} fill sizes={r.big ? "(min-width: 768px) 44rem, 100vw" : "(min-width: 768px) 26rem, 100vw"} className="object-cover transition duration-700 group-hover:scale-105" />
                <figcaption className="absolute bottom-4 left-4 right-4 w-fit rounded-2xl bg-white px-5 py-3"><span className="block font-bold">{r.name}</span><span className="text-sm text-slate-600">{r.text}</span></figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className={`${wrap} py-16 sm:py-24`}>
        <h2 className={h2}>De l’idée au bilan</h2>
        <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([title, text], i) => <li key={title} className="border-t-4 border-brand-500 pt-5"><h3 className="text-xl font-bold tracking-tight"><span className="text-brand-600">{i + 1}.</span> {title}</h3><p className="mt-2 leading-7 text-slate-600">{text}</p></li>)}
        </ol>
      </section>

      <div id="contact" className="scroll-mt-30 md:scroll-mt-20">
        <NextStep title="Parlons de votre projet" text={CONTACT.adresse || (contact.length ? "Appelez-nous : dites-nous qui vous voulez former et sur quel sujet." : "Passez nous voir à l’accueil, ou parlez-en à votre formateur BOX AFRICA.")}>
          {contact.length ? contact.map((c) => <a key={c.href} href={c.href} className={`${primary} whitespace-nowrap`}>{c.label}</a>) : <Link href="/catalogue" className={primary}>Voir nos IT Masterclass</Link>}
        </NextStep>
      </div>
    </PublicPage>
  );
}
