import type { Metadata } from "next";
import Link from "next/link";
import { getMember } from "@/lib/member";
import { CubeIcon } from "@/components/Logo";
import { Icon, type IconName } from "../attestation/[slug]/ui-base";
import { MemberShell } from "./MemberShell";
import { Explorer } from "./Explorer";
import { LiveRefresh } from "./LiveRefresh";
import { LevelBanner, NextFormations, NextReward } from "./loyalty-ui";

export const metadata: Metadata = { title: "Mon tableau de bord" };
export const dynamic = "force-dynamic";

export default async function EspacePage() {
  const member = await getMember();
  const { formations } = member;
  const now = new Date();

  // Ce qui attend le membre, du plus urgent au moins urgent.
  const todo: Action[] = [
    ...formations.flatMap((f) => f.openQuiz ? [{ id: `quiz-${f.id}`, icon: "chart" as const, title: "Votre quiz est ouvert", text: f.titre, href: `/quiz/${f.openQuiz.slug}`, button: "Rejoindre le quiz" }] : []),
    ...formations.filter((f) => f.available && !f.downloadedAt).map((f) => ({ id: f.id, icon: "download" as const, title: "Votre attestation est prête", text: f.titre, href: `/attestation/${f.slug}/espace`, button: "Télécharger" })),
  ];

  return (
    <MemberShell tab="accueil" member={member}>
      <LiveRefresh />
      <p className="text-sm text-slate-600">Bienvenue, {member.prenom}</p>
      <h1 className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[clamp(1.6rem,3.2vw,2.1rem)] font-bold tracking-tight">
        Apprendre
        <span aria-hidden="true" className="flex gap-1.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100"><CubeIcon className="h-5 w-5" /></span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ffc93c]"><Icon name="chart" className="h-[18px] w-[18px]" /></span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white"><Icon name="award" className="h-[18px] w-[18px]" /></span>
        </span>
        <span className="text-slate-500">toujours plus</span>
      </h1>

      <div className="mt-5 grid gap-4 xl:grid-cols-[1fr_1.7fr]">
        <Todo actions={todo} />
        <LevelBanner member={member} />
      </div>

      <Explorer
        today={{ year: now.getFullYear(), month: now.getMonth() + 1 }}
        items={formations.map((f) => ({
          id: f.id, slug: f.slug, titre: f.titre, formateur: f.formateur, lieu: f.lieu, when: f.dateDebut ?? String(f.year),
          year: f.year, month: f.month, success: f.success, note: f.note, comment: f.comment,
          available: f.available, downloaded: !!f.downloadedAt, certification: f.certificationRef, examen: f.examen,
          rank: f.results.length === 1 ? { rank: f.results[0].rank, players: f.results[0].players } : null,
        }))}
      />

      <div className="mt-8"><NextFormations member={member} /></div>
      <div className="mt-4"><NextReward member={member} /></div>
    </MemberShell>
  );
}

type Action = { id: string; icon: IconName; title: string; text: string; href: string; button: string };

// La première action a un vrai bouton, les suivantes restent à portée.
function Todo({ actions }: { actions: Action[] }) {
  const [first, ...others] = actions;
  if (!first) {
    return (
      <section aria-label="À faire" className="flex flex-col items-start rounded-3xl bg-[#bdf0df] p-6">
        <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full bg-white"><Icon name="check" className="h-5 w-5" /></span>
        <h2 className="mt-4 text-2xl font-extrabold tracking-tight">Vous êtes à jour</h2>
        <p className="mt-1.5 leading-6">Rien ne vous attend. Pourquoi ne pas choisir votre prochaine IT Masterclass ?</p>
        <div className="mt-auto pt-5"><Link href="/catalogue" className="inline-flex min-h-11 items-center rounded-full bg-[#0c2a45] px-5 text-sm font-bold text-white transition-colors hover:bg-brand-800">Voir le catalogue</Link></div>
      </section>
    );
  }
  return (
    <section aria-label="À faire" className="flex min-w-0 flex-col items-start rounded-3xl bg-[#ffc93c] p-6">
      <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full bg-white"><Icon name={first.icon} className="h-5 w-5" /></span>
      <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-balance">{first.title}</h2>
      <p className="mt-1.5 leading-6 wrap-anywhere">{first.text}</p>
      <div className="mt-auto pt-5"><Link href={first.href} className="inline-flex min-h-11 items-center rounded-full bg-[#0c2a45] px-5 text-sm font-bold text-white transition-colors hover:bg-brand-800">{first.button}</Link></div>
      {others.length > 0 && (
        <ul className="mt-5 w-full border-t border-[#0c2a45]/20 pt-2">
          {others.slice(0, 2).map((a) => (
            <li key={a.id}><Link href={a.href} className="flex min-h-11 items-center justify-between gap-3 text-sm hover:underline"><span className="min-w-0"><strong className="block">{a.title}</strong><span className="block truncate">{a.text}</span></span><span aria-hidden="true">→</span></Link></li>
          ))}
          {others.length > 2 && <li><Link href="/espace/attestations" className="flex min-h-11 items-center text-sm font-bold hover:underline">Voir les {others.length - 2} autres</Link></li>}
        </ul>
      )}
    </section>
  );
}
