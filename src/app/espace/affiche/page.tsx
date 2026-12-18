import type { Metadata } from "next";
import { getMember } from "@/lib/member";
import { formationParRef } from "@/lib/boxa/formations";
import { niveau, SEUILS } from "@/lib/loyalty";
import { getShareBaseUrl } from "@/lib/share-url";
import { MemberShell, PageTitle } from "../MemberShell";
import { PosterStudio } from "./PosterStudio";

export const metadata: Metadata = { title: "Mon affiche" };
export const dynamic = "force-dynamic";

export default async function AffichePage() {
  const member = await getMember();
  // Seuls les acquis confirmés s'affichent : examen réussi, ou attestation déjà retirée.
  const items = member.formations.filter((f) => f.examen === "REUSSI" || f.downloadedAt).map((f) => {
    const certified = f.examen === "REUSSI";
    return {
      id: f.id, certified, year: f.year,
      titre: (certified && f.certificationRef && formationParRef(f.certificationRef)?.nom) || f.titre,
      // Un résultat moyen n'a pas sa place sur une affiche.
      success: f.success !== null && f.success >= SEUILS.excellence ? Math.round(f.success) : null,
    };
  }).sort((a, b) => Number(b.certified) - Number(a.certified));
  return (
    <MemberShell tab="parcours" member={member}>
      <PageTitle title="Mon affiche">{items.length ? "Choisissez votre réussite et votre style, puis partagez l’image où vous voulez." : "Votre affiche sera prête dès que vous aurez retiré une attestation ou réussi un examen."}</PageTitle>
      {items.length > 0 && <PosterStudio items={items} name={`${member.prenom} ${member.nom}`} level={niveau(member.formations).actuel.nom} url={`${await getShareBaseUrl()}/catalogue`} />}
    </MemberShell>
  );
}
