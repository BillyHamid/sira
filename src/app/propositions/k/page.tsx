import { NOMS } from "@/components/proposals/courseNames";
import { ProHome, type Certification } from "@/components/proposals/ProHome";
import { ProposalBar } from "@/components/proposals/ProposalBar";
import { SiteNav } from "@/components/SiteNav";
import { FORMATIONS, villeComplete } from "@/lib/boxa/formations";

export default function PropositionK() {
  const certifications: Certification[] = FORMATIONS.filter((f) => f.certification).map((f) => ({
    ref: f.ref, code: /\d/.test(f.ref) && f.ref !== "P2F" ? f.ref.replace(/ L[IA]$/, "") : "", nom: NOMS[f.ref] ?? f.nom,
    theme: f.domaine, marque: f.certification!, duree: f.duree, lieu: villeComplete(f.lieu), cles: [f.nom, ...f.cles].join(" "),
  }));
  return <><ProposalBar current="k" /><div className="[&>header]:static"><SiteNav /></div><ProHome certifications={certifications} /></>;
}
