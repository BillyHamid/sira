import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { FORMATIONS, prochaineSession, villeComplete } from "@/lib/boxa/formations";
import { CubeIcon } from "@/components/Logo";
import { h2, HexPhoto, NextStep, primary, PublicPage, wrap } from "@/components/PublicPage";
import { FormationCatalog } from "./FormationCatalog";

export const metadata: Metadata = {
  title: "Catalogue IT Masterclass",
  description: "Toutes les IT Masterclass de Box.academy, en cinq pôles : Microsoft, Cyberdéfense, IT Management, HCI et Systèmes, IA & Développement.",
};
export const dynamic = "force-dynamic";

export default async function CataloguePage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  // ?pole=Microsoft (lien du menu « IT Masterclass ») : le catalogue s'ouvre déjà filtré sur ce pôle.
  const demande = (await searchParams).pole;
  const pole = typeof demande === "string" && FORMATIONS.some((f) => f.domaine === demande) ? demande : "";
  const sessions = await prisma.session.findMany({
    where: { active: true }, orderBy: { createdAt: "desc" },
    select: { slug: true, titre: true, formateur: true, dateDebut: true, lieu: true },
  });
  const formations = FORMATIONS.map((f) => ({
    ref: f.ref, nom: f.nom, domaine: f.domaine, duree: f.duree, ville: villeComplete(f.lieu),
    date: prochaineSession(f), certifiante: !!f.certification, cles: f.cles.join(" "),
  }));
  return (
    <PublicPage
      crumb="Catalogue IT Masterclass"
      title="Toutes nos IT Masterclass."
      lead="Parcourez les IT Masterclass de Box.academy par pôle, par sujet ou par référence."
      visual={<HexPhoto src="/locaux/salle.webp" alt="La salle de formation de Box.academy" position="52% 50%" />}
    >
      <FormationCatalog key={pole} formations={formations} initialPole={pole} />
      {sessions.length > 0 && (
        <section className="mb-16 bg-brand-50 sm:mb-24">
          <div className={`${wrap} py-16 sm:py-20`}>
            <h2 className={h2}>Sessions ouvertes en ce moment</h2>
            <p className="mt-4 text-lg text-slate-600">Vous y participez ? Ouvrez votre session pour donner votre avis et jouer au quiz.</p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sessions.map((s) => (
                <li key={s.slug}>
                  <Link href={`/formations/${s.slug}`} className="group flex h-full items-start gap-4 rounded-3xl bg-white p-6 transition hover:-translate-y-1 hover:shadow-[0_24px_50px_-28px_rgba(12,42,69,.5)] focus-visible:outline-2 focus-visible:outline-brand-600">
                    <CubeIcon className="h-9 w-9 shrink-0" />
                    <span className="min-w-0 flex-1"><span className="block text-lg font-bold leading-snug wrap-anywhere">{s.titre}</span><span className="mt-1 block text-sm leading-6 text-slate-600">{[s.formateur, s.dateDebut, s.lieu].filter(Boolean).join(" · ")}</span></span>
                    <span aria-hidden="true" className="text-xl text-brand-600 transition group-hover:translate-x-1">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <NextStep title="Une IT Masterclass pour toute une équipe ?" text="Entreprise, école ou association : voyons ensemble ce dont votre groupe a besoin."><Link href="/partenaire" className={primary}>Devenir partenaire</Link></NextStep>
    </PublicPage>
  );
}
