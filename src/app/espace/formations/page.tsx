import type { Metadata } from "next";
import Link from "next/link";
import { getMember } from "@/lib/member";
import { MemberShell, PageTitle } from "../MemberShell";
import { NoteBadge, percent } from "../charts";

export const metadata: Metadata = { title: "Mes IT Masterclass" };
export const dynamic = "force-dynamic";

export default async function FormationsPage({ searchParams }: { searchParams: Promise<{ annee?: string; q?: string }> }) {
  const [member, { annee, q }] = await Promise.all([getMember(), searchParams]);
  const years = [...new Set(member.formations.map((f) => f.year))];
  const selected = annee && /^\d{4}$/.test(annee) ? Number(annee) : null;
  const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const search = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const list = member.formations.filter((f) =>
    (selected === null || f.year === selected) && plain(`${f.titre} ${f.formateur}`).includes(plain(search)));
  const pill = "rounded-full border border-slate-200 px-4 py-2 text-sm font-medium transition-colors hover:bg-brand-50 aria-[current=true]:bg-[#0c2a45] aria-[current=true]:text-white";

  return (
    <MemberShell tab="formations" member={member}>
      <PageTitle title="Mes IT Masterclass">{search && `${list.length} résultat${list.length > 1 ? "s" : ""} pour « ${search} »`}</PageTitle>
      <nav aria-label="Filtrer par année" className="mb-4 flex flex-wrap gap-2">
        <Link href="/espace/formations" aria-current={selected === null && !search} className={pill}>Toutes</Link>
        {years.map((y) => <Link key={y} href={`/espace/formations?annee=${y}`} aria-current={selected === y} className={pill}>{y}</Link>)}
      </nav>

      {list.length === 0 && <p className="rounded-2xl border border-slate-200 p-5 text-slate-700">{search ? "Aucune IT Masterclass ne correspond à votre recherche." : `Aucune IT Masterclass suivie en ${selected}.`}</p>}
      <ul className="space-y-3">
        {list.map((f) => (
          <li key={f.id} className="rounded-2xl border border-slate-200 p-5">
            <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-center">
              <div className="min-w-0">
                <h2 className="text-xl font-bold tracking-tight text-balance">{f.titre}</h2>
                <p className="mt-1.5 text-sm text-slate-600">{[f.dateDebut ?? f.year, f.lieu, `avec ${f.formateur}`].filter(Boolean).join(", ")}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {f.success !== null && <span className="rounded-full bg-brand-50 px-3 py-1 text-sm"><strong>{percent(f.success)}</strong> aux quiz</span>}
                  {f.note !== null && <NoteBadge note={f.note} />}
                </div>
                {f.comment && <p className="mt-4 max-w-2xl text-[15px] leading-7 text-slate-700 wrap-anywhere">« {f.comment} »</p>}
              </div>
              {f.available
                ? <Link href={`/attestation/${f.slug}/espace`} className="w-fit rounded-full bg-[#0c2a45] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-800">Voir l’attestation</Link>
                : <span className="text-sm text-slate-600">Attestation indisponible</span>}
            </div>
          </li>
        ))}
      </ul>
    </MemberShell>
  );
}
