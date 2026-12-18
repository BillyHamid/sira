import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { FORMATIONS, formationParRef } from "@/lib/boxa/formations";
import { POINTS } from "@/lib/loyalty";
import { saveCertificationAction, saveExamAction } from "@/lib/reward-actions";
import AdminHeader from "../AdminHeader";

export const dynamic = "force-dynamic";

const CHOIX = [["", "En attente"], ["REUSSI", "Réussi"], ["ECHEC", "À repasser"]];
const save = "cursor-pointer rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700";
const field = "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";

export default async function CertificationsPage() {
  if (!(await isAuthenticated())) redirect("/admin/login");
  const sessions = await prisma.session.findMany({
    where: { attestation: { isNot: null } }, orderBy: { createdAt: "desc" },
    select: { id: true, titre: true, dateDebut: true, certificationRef: true, attestation: { select: { accounts: { orderBy: { nom: "asc" }, select: { id: true, nom: true, prenom: true, email: true, examResult: true, examAt: true } } } } },
  });
  const certifiantes = FORMATIONS.filter((f) => f.certification);
  const rates = certifiantes.map((f) => {
    const results = sessions.filter((s) => s.certificationRef === f.ref).flatMap((s) => s.attestation!.accounts.map((a) => a.examResult));
    const passed = results.filter((r) => r === "REUSSI").length, failed = results.filter((r) => r === "ECHEC").length;
    return { ref: f.ref, nom: f.nom, total: results.length, passed, failed, waiting: results.length - passed - failed, rate: passed + failed ? Math.round((passed / (passed + failed)) * 100) : null };
  }).filter((r) => r.total);

  return (
    <>
      <AdminHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 text-slate-900">
        <h1 className="text-2xl font-bold tracking-tight">Certifications</h1>
        <p className="mt-1 text-sm text-slate-600">Indiquez la certification préparée par chaque session, puis le résultat de chaque candidat. Un examen réussi lui donne {POINTS.certification} points.</p>

        <h2 className="mt-8 text-lg font-bold">Taux de réussite</h2>
        {rates.length === 0 ? <p className="mt-3 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">Le taux apparaîtra dès qu’une session sera reliée à une certification.</p> : (
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {rates.map((r) => (
              <li key={r.ref} className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-semibold">{r.nom}</p>
                <p className="mt-3 text-3xl font-bold">{r.rate === null ? "–" : `${r.rate} %`}</p>
                {r.rate !== null && <div aria-hidden="true" className="mt-2 h-2 rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand-600" style={{ width: `${r.rate}%` }} /></div>}
                <p className="mt-2 text-sm text-slate-600">{r.passed} réussi{r.passed > 1 ? "s" : ""}, {r.failed} à repasser, {r.waiting} en attente</p>
              </li>
            ))}
          </ul>
        )}

        <h2 className="mt-10 text-lg font-bold">Résultats par session</h2>
        {sessions.length === 0 && <p className="mt-3 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">Ajoutez d’abord une attestation à une session : ses participants apparaîtront ici.</p>}
        <div className="mt-3 space-y-3">
          {sessions.map((s) => (
            <details key={s.id} className="rounded-xl border border-slate-200 bg-white" open={!!s.certificationRef}>
              <summary className="cursor-pointer px-5 py-4 text-sm"><strong>{s.titre}</strong> <span className="text-slate-600">{[s.dateDebut, s.certificationRef && formationParRef(s.certificationRef)?.nom].filter(Boolean).join(", ")}</span></summary>
              <div className="border-t border-slate-100 p-5">
                <form action={saveCertificationAction} className="flex flex-wrap items-end gap-3">
                  <input type="hidden" name="sessionId" value={s.id} />
                  <label className="min-w-0 text-sm font-medium">Certification préparée
                    <select key={s.certificationRef} name="certificationRef" defaultValue={s.certificationRef ?? ""} className={`mt-1 block w-full max-w-md ${field}`}>
                      <option value="">Aucune (formation non certifiante)</option>
                      {certifiantes.map((f) => <option key={f.ref} value={f.ref}>{f.nom}</option>)}
                    </select>
                  </label>
                  <button type="submit" className={save}>Enregistrer</button>
                </form>
                {s.certificationRef && (s.attestation!.accounts.length === 0 ? <p className="mt-5 text-sm text-slate-600">Aucun participant inscrit pour le moment.</p> : (
                  <ul className="mt-5 divide-y divide-slate-100">
                    {s.attestation!.accounts.map((a) => (
                      <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                        <span><strong>{a.prenom} {a.nom}</strong><span className="block text-slate-600">{a.email}{a.examAt && `, saisi le ${a.examAt.toLocaleDateString("fr-FR")}`}</span></span>
                        <form action={saveExamAction} className="flex items-center gap-2">
                          <input type="hidden" name="accountId" value={a.id} />
                          <select key={a.examResult} name="examResult" defaultValue={a.examResult ?? ""} aria-label={`Résultat de ${a.prenom} ${a.nom}`} className={field}>{CHOIX.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                          <button type="submit" className={save}>Enregistrer</button>
                        </form>
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </details>
          ))}
        </div>
      </main>
    </>
  );
}
