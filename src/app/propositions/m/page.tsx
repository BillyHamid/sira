import { NOMS } from "@/components/proposals/courseNames";
import { Portail, type Formation } from "@/components/proposals/Portail";
import { ProposalBar } from "@/components/proposals/ProposalBar";
import { FORMATIONS, prochaineSession, villeComplete } from "@/lib/boxa/formations";

export const dynamic = "force-dynamic"; // une date passée disparaît d'elle-même

export default function PropositionM() {
  const formations: Formation[] = FORMATIONS.map((f) => ({
    ref: f.ref, nom: NOMS[f.ref] ?? f.nom, theme: f.domaine, duree: f.duree, ville: villeComplete(f.lieu),
    date: prochaineSession(f), certification: f.certification ?? "", cles: [f.nom, ...f.cles].join(" "),
  }));
  return <><div className="[&>header]:static"><ProposalBar current="m" /></div><Portail formations={formations} /></>;
}
