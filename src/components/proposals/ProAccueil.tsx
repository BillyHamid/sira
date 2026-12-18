import Image from "next/image";
import Link from "next/link";
import { CubeIcon } from "@/components/Logo";
import { ParticipantFooter } from "@/components/ParticipantHeader";
import { h2, primary, wrap } from "@/components/PublicPage";
import { FORMATIONS } from "@/lib/boxa/formations";
import { CONTACT } from "@/lib/contact";
import { AudienceCube, type Audience } from "./AudienceCube";
import { NOMS } from "./courseNames";
import { PartnerLogos } from "./PartnerLogos";
import { Certificate, Ranking, Rating } from "./PlatformArt";

// Proposition L — « L'accueil pro » : trois entrées (se former, former une équipe, retrouver sa formation)
// portées par un cube de photos, puis les domaines, les outils de la plateforme et l'équipe.

const AUDIENCES: Audience[] = [
  { tab: "Je me forme", title: "Trouvez la formation qu’il vous faut.", text: "Cybersécurité, données, projets, gouvernance : comparez les contenus, les durées et les lieux.", photo: "/locaux/salle.webp", alt: "La salle de formation de Box.academy", position: "50% 45%", main: { label: "Voir le catalogue", href: "/catalogue" }, other: { label: "Les certifications", href: "/certification" } },
  { tab: "Je forme une équipe", title: "Une session rien que pour votre groupe.", text: "Entreprise, école ou association : on choisit ensemble le sujet, les dates et le lieu.", photo: "/locaux/accueil.webp", alt: "L’accueil de Box.academy et son enseigne lumineuse", position: "60% 38%", main: { label: "Devenir partenaire", href: "/partenaire" }, other: { label: "Nous appeler", href: `tel:${CONTACT.telephones[0].replace(/[^+\d]/g, "")}` } },
  { tab: "J’ai suivi une formation", title: "Retrouvez vos résultats et votre attestation.", text: "Vos formations, vos quiz et vos documents sont réunis dans votre espace.", photo: "/locaux/salon.webp", alt: "Le salon de Box.academy", position: "60% 70%", main: { label: "Ouvrir mon espace", href: "/connexion" }, other: { label: "Obtenir mon attestation", href: "/attestation" } },
];
const TONES = ["bg-[#cfeafc]", "bg-[#ffe38a]", "bg-[#bdf0df]", "bg-[#ffd0c6]", "bg-[#dcd9fb]"];

export function ProAccueil() {
  const domains = [...new Set(FORMATIONS.map((f) => f.domaine))]
    .map((name) => ({ name, courses: FORMATIONS.filter((f) => f.domaine === name) }))
    .sort((a, b) => b.courses.length - a.courses.length);
  return (
    <main className="flex-1 bg-white text-[#0c2a45]">
      <section className="overflow-x-clip pb-14 sm:pb-20">
        <div className={`${wrap} hero-rise pt-9 sm:pt-11`}>
          <h1 className="text-[clamp(2.4rem,4.9vw,4.4rem)] font-extrabold leading-none tracking-[-.05em]">Formez-vous, du premier cours <span className="sm:block">à l’attestation.</span></h1>
          <p className="mt-5 text-lg leading-8 text-[#0c2a45]/80">Box.academy est le centre de formation de BOX AFRICA, à Ouagadougou, Koudougou et Abidjan.</p>
          <AudienceCube audiences={AUDIENCES} />
        </div>
      </section>

      <PartnerLogos />

      <section className={`${wrap} py-16 sm:py-24`}>
        <div className="flex flex-wrap items-end justify-between gap-5"><h2 className={`${h2} max-w-[15ch]`}>Que voulez‑vous apprendre ?</h2><Link href="/catalogue" className="font-bold text-brand-700 underline-offset-4 hover:underline">Voir les {FORMATIONS.length} formations →</Link></div>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {domains.map((d, i) => (
            <li key={d.name} className={i === 0 ? "sm:col-span-2 lg:col-span-4" : "lg:col-span-2"}>
              <Link href="/catalogue" className={`group relative flex h-full min-h-60 flex-col justify-between gap-10 overflow-hidden rounded-[2rem] p-7 transition duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600 ${TONES[i % TONES.length]}`}>
                {i === 0 && <CubeIcon className="absolute -right-5 -top-7 hidden h-44 w-44 opacity-20 transition duration-700 group-hover:rotate-[30deg] sm:block" />}
                <h3 className={`relative font-extrabold leading-none tracking-[-.04em] ${i === 0 ? "text-[clamp(2.2rem,5vw,4rem)]" : "text-3xl"}`}>{d.name}</h3>
                <ul className={`relative font-semibold leading-6 ${i === 0 ? "grid gap-x-8 gap-y-2 sm:grid-cols-2" : "space-y-2"}`}>{d.courses.map((c) => <li key={c.ref}>{NOMS[c.ref] ?? c.nom}</li>)}</ul>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-brand-50">
        <div className={`${wrap} grid gap-12 py-16 sm:py-24 lg:grid-cols-[1fr_1.5fr] lg:gap-16`}>
          <div className="lg:sticky lg:top-28 lg:self-start"><h2 className={h2}>Une formation qui ne s’arrête pas à la porte.</h2><p className="mt-5 max-w-[40ch] text-lg leading-8 text-[#0c2a45]/80">En salle puis sur votre téléphone, chaque étape se fait sur Box.academy.</p></div>
          <ol className="space-y-4">
            <Moment title="Jouez avec la salle" text="Le quiz se fait en direct, et le classement bouge à chaque question."><Ranking /></Moment>
            <Moment title="Donnez votre avis" text="Quelques critères à noter, de façon anonyme. L’équipe s’en sert pour progresser."><Rating /></Moment>
            <Moment title="Recevez votre attestation" text="Elle est à votre nom. Vous la vérifiez, puis vous l’enregistrez en PDF."><Certificate /></Moment>
          </ol>
        </div>
      </section>

      <section className="grid bg-[#ffd23f] lg:grid-cols-2">
        <div className="relative min-h-72 sm:min-h-96 lg:min-h-[30rem]"><Image src="/locaux/equipe.webp" alt="L’équipe à l’accueil de Box.academy" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-[45%_45%]" /></div>
        <div className="flex flex-col justify-center px-5 py-14 sm:px-12 lg:px-16">
          <h2 className={h2}>Une équipe vous répond.</h2>
          <p className="mt-4 max-w-[40ch] text-lg leading-8">Dates, tarifs, niveau conseillé : appelez-nous, nous vous orientons.</p>
          <div className="mt-8 flex flex-wrap gap-3">{CONTACT.telephones.map((n) => <a key={n} href={`tel:${n.replace(/[^+\d]/g, "")}`} className={`${primary} whitespace-nowrap`}>{n}</a>)}</div>
        </div>
      </section>
      <ParticipantFooter />
    </main>
  );
}

function Moment({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <li className="grid items-center gap-6 rounded-[2rem] bg-white p-6 sm:grid-cols-[13rem_1fr] sm:gap-9 sm:p-8">
      <div aria-hidden="true" className="flex h-40 items-center justify-center">{children}</div>
      <div><h3 className="text-2xl font-extrabold tracking-[-.03em]">{title}</h3><p className="mt-2 max-w-[42ch] leading-7 text-slate-600">{text}</p></div>
    </li>
  );
}
