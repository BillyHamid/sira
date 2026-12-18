import Link from "next/link";
import { logoutParticipantAction } from "@/lib/attestation-actions";
import type { getMember } from "@/lib/member";
import { mention } from "@/lib/member-stats";
import { Logo } from "@/components/Logo";
import { Icon, type IconName } from "../attestation/[slug]/ui-base";
import { DOTS } from "./colors";

const TABS = [
  { id: "accueil", href: "/espace", label: "Tableau de bord", short: "Accueil", icon: "home" },
  { id: "parcours", href: "/espace/parcours", label: "Mon parcours", short: "Parcours", icon: "star" },
  { id: "recompenses", href: "/espace/recompenses", label: "Récompenses", short: "Lots", icon: "gift" },
  { id: "formations", href: "/espace/formations", label: "Mes IT Masterclass", short: "Masterclass", icon: "book" },
  { id: "performances", href: "/espace/performances", label: "Performances", short: "Résultats", icon: "chart" },
  { id: "attestations", href: "/espace/attestations", label: "Attestations", short: "Attestations", icon: "award" },
] as const satisfies readonly { id: string; href: string; label: string; short: string; icon: IconName }[];

export type MemberTab = (typeof TABS)[number]["id"];

// Cadre commun de l'espace membre : barre latérale sur ordinateur, onglets en bas sur mobile.
export function MemberShell({
  tab,
  member,
  children,
}: {
  tab: MemberTab;
  member: Awaited<ReturnType<typeof getMember>>;
  children: React.ReactNode;
}) {
  const initials = `${member.prenom[0] ?? ""}${member.nom[0] ?? ""}`.toUpperCase();
  const year = new Date().getFullYear();
  const thisYear = member.formations.filter((f) => f.year === year).length;
  const recent = member.formations.slice(0, 3);

  return (
    <div className="flex-1 bg-white text-[#0c2a45] lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="flex items-center justify-between gap-4 border-slate-200 bg-slate-50 px-4 py-3 lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:justify-start lg:gap-5 lg:overflow-y-auto lg:border-r lg:p-5">
        <Link href="/" aria-label="Box.academy — Accueil du site"><Logo /></Link>

        <div className="hidden rounded-2xl bg-white p-4 shadow-[0_8px_24px_-12px_rgba(12,42,69,.18)] lg:block">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-lg font-bold text-brand-800">{initials}</span>
            {member.note !== null && <span className="rounded-md bg-[#ffc93c] px-2 py-0.5 text-xs font-bold">{mention(member.note)}</span>}
          </div>
          <p className="mt-3 font-bold leading-tight wrap-anywhere">{member.prenom} {member.nom}</p>
          <p className="mt-0.5 text-xs text-slate-600">Membre depuis {member.since.getFullYear()}</p>
          <Link href="/espace/performances" className="mt-3 flex items-center justify-center gap-2 rounded-full border border-slate-200 py-2 text-sm font-semibold transition-colors hover:border-brand-300 hover:bg-brand-50">
            Voir mes résultats <span aria-hidden="true">↗</span>
          </Link>
          {thisYear > 0 && (
            <p className="mt-3 flex items-center gap-2 text-xs font-medium">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-[#f0ae00]"><path d="M12 2l3 6.600 7 .8-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.8z" /></svg>
              {thisYear} IT Masterclass en {year}
            </p>
          )}
        </div>

        <nav aria-label="Espace membre" className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] lg:static lg:border-0 lg:bg-transparent lg:pb-0">
          {/* Cinq onglets sur mobile : les résultats s'ouvrent depuis le tableau de bord. */}
          <ul className="grid grid-cols-5 lg:flex lg:flex-col lg:gap-1">
            {TABS.map((t) => (
              <li key={t.id} className={t.id === "performances" ? "hidden lg:block" : undefined}>
                <Link
                  href={t.href}
                  aria-current={t.id === tab ? "page" : undefined}
                  className="group flex flex-col items-center gap-1 px-1 py-2.5 text-[11px] font-medium text-slate-600 transition-colors aria-[current=page]:font-semibold aria-[current=page]:text-brand-700 lg:flex-row lg:gap-3 lg:rounded-full lg:p-1 lg:text-sm lg:hover:bg-slate-200/50 lg:aria-[current=page]:bg-slate-200/80 lg:aria-[current=page]:text-[#0c2a45]"
                >
                  <span className="flex items-center justify-center lg:h-9 lg:w-9 lg:rounded-full lg:bg-slate-200/60 lg:group-aria-[current=page]:bg-brand-600 lg:group-aria-[current=page]:text-white">
                    <Icon name={t.icon} className="h-5 w-5 lg:h-[18px] lg:w-[18px]" />
                  </span>
                  <span className="lg:hidden">{t.short}</span>
                  <span className="hidden lg:inline">{t.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden border-t border-slate-200 pt-4 lg:block">
          <p className="text-xs text-slate-600">Dernières IT Masterclass</p>
          <ul className="mt-3 space-y-2.5">
            {recent.map((f, i) => (
              <li key={f.id}>
                <Link href={`/espace/formations?annee=${f.year}`} className="flex items-center gap-2.5 text-[13px] text-slate-700 hover:text-brand-700">
                  <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: DOTS[i] }} />
                  <span className="truncate">{f.titre}</span>
                </Link>
              </li>
            ))}
          </ul>
          {member.formations.length > 3 && (
            <Link href="/espace/formations" className="mt-3 inline-block text-xs font-bold hover:text-brand-700">+{member.formations.length - 3} autre{member.formations.length > 4 ? "s" : ""}</Link>
          )}
        </div>

        <form action={logoutParticipantAction} className="lg:mt-auto">
          <button type="submit" className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors hover:text-brand-700 lg:bg-white">
            <Icon name="logout" className="h-[18px] w-[18px]" />
            Déconnexion
          </button>
        </form>
      </aside>

      <main className="min-w-0 px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-10 lg:pt-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="pb-6">
      <h1 className="text-3xl font-bold tracking-tight text-balance wrap-anywhere">{title}</h1>
      {children && <p className="mt-2 max-w-2xl leading-7 text-slate-700">{children}</p>}
    </header>
  );
}
