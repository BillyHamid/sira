// Captation de leads via Prisma (modèle BoxaLead — voir prisma/lead-model.prisma).
// Adapte l'import ci-dessous vers TON client Prisma existant (souvent `lib/prisma.ts`,
// avec un export nommé `prisma`). Ne crée pas un `new PrismaClient()` ici : réutilise
// le client partagé de ton app pour éviter d'épuiser les connexions en dev (hot-reload).
import { prisma } from '@/lib/prisma'
import { formationParRef } from './formations'

export type DonneesLead = {
  nom?: string
  formationRef?: string
  interet?: string
  contact?: string
  formationDemandee?: string // formation hors planning, en texte libre (ex: "ISO 22301 Lead Implementer")
}

export async function upsertLead(sessionId: string | null, data: DonneesLead) {
  if (!sessionId) return null

  const formation = data.formationRef ? formationParRef(data.formationRef) : undefined
  // Référence inconnue du planning : on garde le libellé demandé, pour que l'équipe sache quoi proposer.
  const demandee = data.formationDemandee?.trim().slice(0, 200) || undefined
  const nomFormation = formation?.nom ?? demandee ?? (data.formationRef ? data.formationRef.slice(0, 200) : undefined)

  return prisma.boxaLead.upsert({
    where: { sessionId },
    create: {
      sessionId,
      nom: data.nom ?? null,
      formationRef: formation ? data.formationRef! : null,
      formationNom: nomFormation ?? null,
      interet: data.interet ?? null,
      contact: data.contact ?? null,
    },
    update: {
      ...(data.nom ? { nom: data.nom } : {}),
      ...(nomFormation ? { formationRef: formation ? data.formationRef! : null, formationNom: nomFormation } : {}),
      ...(data.interet ? { interet: data.interet } : {}),
      ...(data.contact ? { contact: data.contact } : {}),
    },
  })
}

export async function listerLeads() {
  return prisma.boxaLead.findMany({ orderBy: { updatedAt: 'desc' } })
}
