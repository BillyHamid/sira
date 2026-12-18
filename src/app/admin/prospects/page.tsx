import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { listerLeads } from "@/lib/boxa/leads";
import { DEMANDE_PREFIXE } from "@/lib/loyalty";
import AdminHeader from "../AdminHeader";

export const dynamic = "force-dynamic";

const INTERETS: Record<string, string> = { renseignement: "Renseignement", tarifs: "Tarifs", inscription: "Inscription" };

// Personnes à recontacter : demandes de l'espace membre et visiteurs de Box'A.
export default async function ProspectsPage() {
  if (!(await isAuthenticated())) redirect("/admin/login");
  const leads = await listerLeads();
  return (
    <>
      <AdminHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Prospects</h1>
        <p className="mt-1 text-sm text-slate-600">Les personnes intéressées par une IT Masterclass, de la plus récente à la plus ancienne.</p>
        {leads.length === 0 ? <p className="mt-6 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">Aucune demande pour le moment.</p> : (
          <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600"><tr>{["Nom", "Contact", "Formation", "Demande", "Origine", "Date"].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-3 font-semibold text-slate-900">{l.nom ?? "–"}</td>
                    <td className="px-4 py-3">{l.contact ?? "Non donné"}</td>
                    <td className="px-4 py-3">{l.formationNom ?? l.formationRef ?? "–"}</td>
                    <td className="px-4 py-3">{INTERETS[l.interet ?? ""] ?? "–"}</td>
                    <td className="whitespace-nowrap px-4 py-3">{l.sessionId.startsWith(DEMANDE_PREFIXE) ? "Espace membre" : "Box’A"}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">{l.updatedAt.toLocaleDateString("fr-FR")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
