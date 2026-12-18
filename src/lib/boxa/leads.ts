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
}

export async function upsertLead(sessionId: string | null, data: DonneesLead) {
  if (!sessionId) return null

  const formation = data.formationRef ? formationParRef(data.formationRef) : undefined

  return prisma.boxaLead.upsert({
    where: { sessionId },
    create: {
      sessionId,
      nom: data.nom ?? null,
      formationRef: data.formationRef ?? null,
      formationNom: formation?.nom ?? null,
      interet: data.interet ?? null,
      contact: data.contact ?? null,
    },
    update: {
      ...(data.nom ? { nom: data.nom } : {}),
      ...(data.formationRef ? { formationRef: data.formationRef, formationNom: formation?.nom } : {}),
      ...(data.interet ? { interet: data.interet } : {}),
      ...(data.contact ? { contact: data.contact } : {}),
    },
  })
}

export async function listerLeads() {
  return prisma.boxaLead.findMany({ orderBy: { updatedAt: 'desc' } })
}
