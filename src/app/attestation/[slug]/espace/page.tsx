import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getMember, getMemberAccount } from "@/lib/member";
import { MemberShell } from "@/app/espace/MemberShell";
import { formatParticipantName } from "@/lib/attestation-pdf";
import { quizStatus } from "@/lib/quiz";
import { CubeIcon } from "@/components/Logo";
import { DownloadButton } from "./DownloadButton";
import { ProgressCube, type Step } from "./ProgressCube";
import { AttestationSheet } from "./AttestationSheet";
import { Icon } from "../ui-base";

export const dynamic = "force-dynamic";

const day = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

export default async function EspacePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const session = await prisma.session.findUnique({
    where: { slug },
    include: {
      attestation: { select: { id: true, active: true } },
      quizzes: {
        where: { status: { in: ["LOBBY", "RUNNING"] } },
        orderBy: { createdAt: "desc" },
        select: { slug: true, title: true, status: true, startedAt: true, durationSeconds: true },
      },
    },
  });
  if (!session) notFound();
  const att = session.attestation;

  const account = att?.active ? await getMemberAccount(att.id) : null;
  if (!account) redirect(`/attestation/${slug}`);
  const member = await getMember();
  const others = member.formations.filter((f) => f.available);

  const fullName = formatParticipantName(account);
  const quiz = session.quizzes.find((q) => quizStatus(q) !== "CLOSED");
  const steps: Step[] = [
    { title: "Compte créé", detail: day(account.createdAt), done: true },
    { title: "Attestation prête", detail: "À votre nom", done: true },
    {
      title: "Téléchargement",
      detail: account.downloadedAt ? day(account.downloadedAt) : "Dernière étape",
      done: account.downloadedAt != null,
    },
  ];

  return (
    <MemberShell tab="attestations" member={member}>
      {others.length > 1 && (
        <nav aria-label="Choisir une attestation" className="mb-4 flex gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none] md:flex-wrap">
          {others.map((f) => (
            <Link key={f.id} href={`/attestation/${f.slug}/espace`} aria-current={f.slug === slug ? "page" : undefined} className="shrink-0 rounded-full border border-slate-200 px-4 py-2 text-sm font-medium transition-colors hover:bg-brand-50 aria-[current=page]:bg-[#0c2a45] aria-[current=page]:text-white">
              {f.titre}
            </Link>
          ))}
        </nav>
      )}
      <div className="grid gap-3 sm:gap-4 xl:grid-cols-12">
        {/* Parcours : le cube, un étage par étape */}
        <section id="parcours" className="scroll-mt-4 overflow-hidden rounded-2xl bg-[linear-gradient(160deg,#cfeafc,#a9dafa_60%,#d9f0ff)] p-4 sm:p-6 xl:col-span-7 xl:row-span-2 xl:flex xl:flex-col">
          <div className="px-2 pt-2">
            <h1 className="text-[clamp(2.25rem,4.5vw,3.75rem)] font-extrabold leading-[.95] tracking-[-.045em] text-balance wrap-anywhere">
              Mon attestation
            </h1>
            <p className="mt-4 max-w-md text-[17px] leading-7 text-[#0c2a45]/80">
              {account.downloadedAt
                ? "Votre cube est complet : votre parcours est terminé."
                : "Plus qu’un étage à poser : téléchargez votre attestation pour compléter votre cube."}
            </p>
            {!account.downloadedAt && (
              <a href="#attestation" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0c2a45] px-5 py-3 text-[15px] font-semibold text-white xl:hidden">
                Voir mon attestation <span aria-hidden="true">↓</span>
              </a>
            )}
          </div>
          <div className="xl:flex-1"><ProgressCube steps={steps} /></div>
        </section>

        {/* Attestation */}
        <section id="attestation" className="flex scroll-mt-4 flex-col rounded-2xl bg-[#0c2a45] p-5 text-white sm:p-7 xl:col-span-5">
          <h2 className="text-2xl font-bold tracking-tight">Le document</h2>
          <div className="my-7 flex flex-1 items-center px-2"><AttestationSheet slug={slug} /></div>
          {account.downloadedAt ? (
            <p className="text-sm leading-6 text-white/80">
              Téléchargement demandé le {account.downloadedAt.toLocaleString("fr-FR")}. Vous pouvez
              toujours ouvrir et enregistrer le PDF ci-dessous.
            </p>
          ) : (
            <>
              <DownloadButton slug={slug} fileName={`attestation_${fullName.replace(/[^a-z0-9]+/gi, "_").toLowerCase()}.pdf`} />
              <p className="mt-3 text-sm leading-6 text-white/75">
                Ce bouton ne fonctionne qu’une seule fois. Enregistrez bien le fichier.
              </p>
            </>
          )}
          <a href={`/api/attestation/${slug}/preview`} target="_blank" rel="noreferrer" className="mt-4 inline-flex w-fit items-center gap-2 text-sm font-semibold underline decoration-white/40 underline-offset-4 hover:decoration-white">
            <Icon name="eye" className="h-4 w-4" />
            Ouvrir mon PDF et l’enregistrer
          </a>
          <details className="mt-4 text-sm text-white/80">
            <summary className="cursor-pointer font-medium text-white">Sur iPhone, comment faire ?</summary>
            <p className="mt-2 leading-6">
              Ouvrez le PDF avec le lien ci-dessus, puis touchez Partager → Enregistrer dans Fichiers.
              Depuis WhatsApp ou un autre navigateur intégré, ouvrez d’abord cette page dans Safari.
              Un souci ? L’organisateur peut vous envoyer une copie.
            </p>
          </details>
        </section>

        {/* Badge membre */}
        <section id="badge" aria-label="Mon badge membre" className="flex scroll-mt-4 flex-col justify-between gap-5 rounded-2xl bg-[#ffc93c] p-5 sm:p-7 xl:col-span-5">
          {/* Fente du tour de cou */}
          <span aria-hidden="true" className="mx-auto h-3 w-16 rounded-full bg-white shadow-[inset_0_2px_3px_rgba(12,42,69,.35)]" />
          <div className="flex items-center justify-between gap-4">
            <p className="text-2xl font-bold leading-tight tracking-tight wrap-anywhere">{fullName}</p>
            <CubeIcon className="h-11 w-11 shrink-0" />
          </div>
          <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <Fact label="Email" value={account.email} />
            <Fact label="Téléphone" value={account.telephone} />
          </dl>
        </section>

        {/* Formation */}
        <section className={`rounded-2xl border border-slate-200 p-5 sm:p-7 ${quiz ? "xl:col-span-8" : "xl:col-span-12"}`}>
          <h2 className="text-2xl font-bold tracking-tight text-balance">{session.titre}</h2>
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4">
            <Fact label="Formateur" value={session.formateur} />
            <Fact label="Organisme" value={session.organisme} />
            {session.dateDebut && <Fact label="Dates" value={session.dateDebut} />}
            {session.lieu && <Fact label="Lieu" value={session.lieu} />}
          </dl>
        </section>

        {/* Quiz : seulement quand il y en a un à rejoindre */}
        {quiz && (
          <Link href={`/quiz/${quiz.slug}`} className="group flex flex-col justify-between gap-6 rounded-2xl bg-brand-700 p-5 text-white transition hover:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-700 sm:p-7 xl:col-span-4">
            <span className="text-sm font-medium text-white/85">{quizStatus(quiz) === "RUNNING" ? "Quiz en cours" : "Quiz ouvert, en attente du départ"}</span>
            <span className="flex items-end justify-between gap-4">
              <span className="text-2xl font-bold leading-tight tracking-tight">{quiz.title}</span>
              <span aria-hidden="true" className="text-4xl leading-none transition group-hover:translate-x-1">→</span>
            </span>
          </Link>
        )}
      </div>
    </MemberShell>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm opacity-75">{label}</dt>
      <dd className="mt-0.5 font-semibold wrap-anywhere">{value}</dd>
    </div>
  );
}
