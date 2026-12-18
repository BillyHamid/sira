import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CubeIcon } from "@/components/Logo";
import { h2, NextStep, primary, PublicPage, secondary, wrap } from "@/components/PublicPage";

export const metadata: Metadata = {
  title: "Mon attestation",
  description: "Comment obtenir votre attestation de formation BOX AFRICA : les étapes, le document et les IT Masterclass concernées.",
};
export const dynamic = "force-dynamic";

const STEPS = [
  { title: "Suivez l’IT Masterclass", text: "Choisissez une session ouverte et participez avec le groupe." },
  { title: "Donnez votre avis", text: "Remplissez l’évaluation en fin de formation, depuis votre téléphone." },
  { title: "Créez votre compte", text: "L’organisateur vous donne le lien et un mot de passe temporaire." },
  { title: "Téléchargez", text: "Vérifiez votre nom dans l’aperçu, puis enregistrez le PDF." },
];
const QUESTIONS = [
  { q: "Combien de fois puis-je télécharger mon attestation ?", a: "Une seule fois. Enregistrez le fichier dans un endroit sûr. Si le téléchargement a été interrompu, l’organisateur peut le débloquer." },
  { q: "Mon attestation n’est pas disponible. Pourquoi ?", a: "L’organisateur l’ouvre quand le document de l’IT Masterclass est prêt. Rapprochez-vous de lui si elle tarde." },
  { q: "J’ai déjà un compte. Où retrouver mes attestations ?", a: "Dans votre espace membre. Connectez-vous avec l’email et le mot de passe choisis à la création du compte." },
  { q: "Dois-je remplir l’évaluation ?", a: "Oui, elle est demandée avant la création du compte qui donne accès à l’attestation." },
];

// Attestation remise par BOX AFRICA (à ne pas confondre avec les certifications) : page ouverte depuis la connexion.
export default async function AttestationGuidePage() {
  const sessions = await prisma.session.findMany({
    where: { active: true, attestation: { is: { active: true } } }, orderBy: { createdAt: "desc" }, take: 6,
    select: { id: true, slug: true, titre: true, formateur: true, dateDebut: true },
  });
  return (
    <PublicPage
      crumb="Mon attestation"
      title="Vos acquis, noir sur blanc."
      lead="À la fin de votre IT Masterclass, vous recevez une attestation à votre nom. Voici comment l’obtenir, étape par étape."
      actions={<><Link href="/catalogue" className={primary}>Choisir une IT Masterclass</Link><Link href="/connexion" className={secondary}>Retrouver mon attestation</Link></>}
      visual={<Sheet />}
    >
      <section className={`${wrap} py-16 sm:py-24`}>
        <h2 className={h2}>Quatre étapes, un document.</h2>
        <ol className="mt-10 grid gap-px overflow-hidden rounded-[2rem] bg-brand-100 ring-1 ring-brand-100 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="bg-white p-7">
              <span className="flex h-12 w-11 items-center justify-center bg-brand-600 text-lg font-extrabold text-white [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]">{i + 1}</span>
              <h3 className="mt-6 text-xl font-bold tracking-tight">{s.title}</h3>
              <p className="mt-2 leading-7 text-slate-600">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-brand-50">
        <div className={`${wrap} py-16 sm:py-24`}>
          <div className="flex flex-wrap items-end justify-between gap-4"><h2 className={h2}>Les IT Masterclass avec attestation</h2><Link href="/catalogue" className="font-bold text-brand-700 underline-offset-4 hover:underline">Voir le catalogue →</Link></div>
          {sessions.length ? (
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sessions.map((s) => (
                <li key={s.id}>
                  <Link href={`/formations/${s.slug}`} className="group flex h-full items-start gap-4 rounded-3xl bg-white p-6 transition hover:-translate-y-1 hover:shadow-[0_24px_50px_-28px_rgba(12,42,69,.5)] focus-visible:outline-2 focus-visible:outline-brand-600">
                    <CubeIcon className="h-9 w-9 shrink-0" />
                    <span className="min-w-0 flex-1"><span className="block text-lg font-bold leading-snug wrap-anywhere">{s.titre}</span><span className="mt-1 block text-sm leading-6 text-slate-600">{[s.formateur, s.dateDebut].filter(Boolean).join(" · ")}</span></span>
                    <span aria-hidden="true" className="text-xl text-brand-600 transition group-hover:translate-x-1">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="mt-8 rounded-3xl bg-white p-8 text-slate-600">Aucune attestation n’est ouverte en ce moment. Les prochaines apparaîtront ici.</p>}
        </div>
      </section>

      <section className={`${wrap} grid gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_1.6fr]`}>
        <h2 className={h2}>Vos questions</h2>
        <div className="divide-y divide-brand-100 border-y border-brand-100">
          {QUESTIONS.map((x) => (
            <details key={x.q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-bold focus-visible:outline-2 focus-visible:outline-brand-600 [&::-webkit-details-marker]:hidden">{x.q}<span aria-hidden="true" className="text-2xl font-normal text-brand-600 transition group-open:rotate-45">+</span></summary>
              <p className="max-w-[60ch] pb-6 leading-7 text-slate-600">{x.a}</p>
            </details>
          ))}
        </div>
      </section>

      <NextStep title="Prêt à commencer ?" text="Choisissez votre IT Masterclass. L’attestation vous attend à l’arrivée."><Link href="/catalogue" className={primary}>Voir le catalogue</Link></NextStep>
    </PublicPage>
  );
}

// Illustration : une attestation dont le nom s'écrit tout seul.
function Sheet() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-[24rem] py-6">
      <div className="absolute inset-x-8 inset-y-0 bg-brand-500 [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]" />
      <div className="anim-cert relative aspect-[1.42] rounded-2xl bg-white p-6 shadow-[0_40px_70px_-30px_rgba(12,42,69,.65)]">
        <div className="flex h-full flex-col items-center justify-between rounded-xl border-2 border-brand-200 px-5 py-4 text-center">
          <CubeIcon className="h-8 w-8" />
          <p className="text-lg font-extrabold tracking-tight">Attestation de formation</p>
          <span className="anim-cert-line block h-2.5 w-3/5 rounded-full bg-brand-500" />
          <span className="block h-1.5 w-4/5 rounded-full bg-slate-200" />
          <div className="flex w-full items-end justify-between"><span className="h-1.5 w-16 rounded-full bg-slate-200" /><span className="anim-cert-seal flex h-10 w-9 items-center justify-center bg-[#ffd23f] font-extrabold [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]">✓</span></div>
        </div>
      </div>
    </div>
  );
}
