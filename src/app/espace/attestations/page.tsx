import { redirect } from "next/navigation";
import { getMember } from "@/lib/member";
import { MemberShell, PageTitle } from "../MemberShell";

export const dynamic = "force-dynamic";

// L'onglet ouvre d'abord une attestation encore à télécharger, sinon la plus récente.
export default async function AttestationsPage() {
  const member = await getMember();
  const available = member.formations.filter((f) => f.available);
  const target = available.find((f) => !f.downloadedAt) ?? available[0];
  if (target) redirect(`/attestation/${target.slug}/espace`);
  return (
    <MemberShell tab="attestations" member={member}>
      <PageTitle title="Mes attestations">
        Aucune attestation n’est disponible pour le moment. Rapprochez-vous de l’organisateur de votre IT Masterclass.
      </PageTitle>
    </MemberShell>
  );
}
