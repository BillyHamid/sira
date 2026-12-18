import { NOMS } from "@/components/proposals/courseNames";
import { Portail, type Formation } from "@/components/proposals/Portail";
import { FORMATIONS, prochaineSession, villeComplete } from "@/lib/boxa/formations";

// Accueil : le portail de la proposition M, retenu comme page principale.
export const dynamic = "force-dynamic"; // une date passée disparaît d'elle-même

export default function Home() {
  const formations: Formation[] = FORMATIONS.map((f) => ({
    ref: f.ref, nom: NOMS[f.ref] ?? f.nom, theme: f.domaine, duree: f.duree, ville: villeComplete(f.lieu),
    date: prochaineSession(f), certification: f.certification ?? "", cles: [f.nom, ...f.cles].join(" "),
  }));
  // Box'A est ajouté par le layout racine (SiteChat), sur tout le site public.
  return <div className="flex flex-1 flex-col bg-linear-to-b from-[#f2faff] from-0% to-white to-40% text-[#0c2a45]"><Portail formations={formations} /></div>;
}
