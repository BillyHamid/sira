"use server";

import { revalidatePath } from "next/cache";
import { getMember } from "./member";
import { formationParRef } from "./boxa/formations";
import { upsertLead } from "./boxa/leads";
import { demandeId } from "./loyalty";

// « Ça m'intéresse » : crée une fiche prospect pour l'équipe, une seule par membre et par formation.
export async function demanderFormationAction(formData: FormData) {
  const member = await getMember();
  const formation = formationParRef(String(formData.get("ref") ?? ""));
  if (!formation) return;
  await upsertLead(demandeId(member.id, formation.ref), {
    nom: `${member.prenom} ${member.nom}`,
    formationRef: formation.ref,
    interet: "inscription",
    contact: [member.telephone, member.email].filter(Boolean).join(" · "),
  });
  revalidatePath("/espace", "layout");
}
