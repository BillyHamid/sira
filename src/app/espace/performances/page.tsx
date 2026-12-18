import type { Metadata } from "next";
import { getMember } from "@/lib/member";
import { mention, noteLabel } from "@/lib/member-stats";
import { MemberShell, PageTitle } from "../MemberShell";
import { PerformanceBars, percent } from "../charts";

export const metadata: Metadata = { title: "Mes performances" };
export const dynamic = "force-dynamic";

export default async function PerformancesPage() {
  const member = await getMember();
  const results = member.formations.flatMap((f) => f.results.map((r) => ({ ...r, formation: f.titre, year: f.year })));
  const summary = [
    member.success !== null && `${percent(member.success)} de réussite aux quiz`,
    member.note !== null && `${noteLabel(member.note)} de moyenne BOX (${mention(member.note).toLowerCase()})`,
  ].filter(Boolean).join(" et ");

  return (
    <MemberShell tab="performances" member={member}>
      <PageTitle title="Mes performances">
        {summary ? `${summary}.` : "Vos résultats apparaîtront ici après votre premier quiz ou votre première note."}
      </PageTitle>
      <div className="space-y-4">
        <section className="rounded-2xl border border-slate-200 p-5">
          <h2 className="mb-3 text-xl font-bold tracking-tight">Par IT Masterclass</h2>
          <PerformanceBars formations={member.formations} />
        </section>
        {results.length > 0 && (
          <section className="rounded-2xl border border-slate-200 p-5">
            <h2 className="text-xl font-bold tracking-tight">Mes quiz</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-md text-left text-sm">
                <thead className="text-slate-600">
                  <tr>
                    <th className="pb-3 pr-4 font-medium">Quiz</th>
                    <th className="pb-3 pr-4 text-right font-medium">Bonnes réponses</th>
                    <th className="pb-3 pr-4 text-right font-medium">Réussite</th>
                    <th className="pb-3 text-right font-medium">Classement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {results.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 pr-4"><span className="block font-semibold">{r.title}</span><span className="text-slate-600">{r.formation}, {r.year}</span></td>
                      <td className="py-3 pr-4 text-right">{r.score}/{r.total}</td>
                      <td className="py-3 pr-4 text-right font-semibold">{percent(r.percent)}</td>
                      <td className="whitespace-nowrap py-3 text-right">{r.rank}<sup>{r.rank === 1 ? "er" : "e"}</sup> sur {r.players}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </MemberShell>
  );
}
