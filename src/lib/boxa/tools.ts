import { avecStatut, chercherFormations, catalogueComplet } from './formations'
import { upsertLead, type DonneesLead } from './leads'
import type Anthropic from '@anthropic-ai/sdk'

// ============================================================
//  Outils (tool use) exposés à Claude.
//  Claude décide QUAND les appeler ; nous décidons CE QU'ILS RENVOIENT.
//  Les faits (dates, prix, liens) viennent toujours d'ici, jamais du modèle.
// ============================================================

export const TOOLS: Anthropic.Tool[] = [
  {
    name: 'chercher_formation',
    description:
      "Recherche dans le PLANNING des sessions déjà programmées par BOX AFRICA, par mot-clé, " +
      "référence ou thème (ex: \"power bi\", \"27001\", \"cybersécurité\", \"fortigate\"). " +
      "Ce planning n'est qu'une petite partie des +2000 IT Masterclass : un résultat vide veut dire " +
      "« pas encore de date programmée », jamais « formation inexistante ». " +
      "Toujours utiliser cet outil avant de donner une date, un lieu, une durée ou un lien de formation : " +
      "ne jamais inventer ces informations.",
    input_schema: {
      type: 'object',
      properties: {
        requete: {
          type: 'string',
          description: 'Mot-clé, thème ou référence de formation recherché par l’utilisateur.',
        },
      },
      required: ['requete'],
    },
  },
  {
    name: 'lister_planning',
    description:
      'Retourne le planning complet (toutes les formations avec dates/lieux) quand l’utilisateur ' +
      'demande à voir l’ensemble des formations disponibles plutôt qu’un thème précis.',
    input_schema: { type: 'object', properties: {} },
  },
  {
    name: 'enregistrer_lead',
    description:
      "Enregistre ou met à jour la fiche du prospect actuellement en conversation. " +
      "À appeler dès que tu connais son prénom ET qu'il montre un signal d'intérêt concret " +
      "(il demande un tarif, comment s'inscrire, ou nomme une formation précise qui l'intéresse). " +
      "Rappelle-le si une nouvelle information apparaît plus tard dans la conversation (ex: il donne enfin " +
      "son numéro, ou change de formation visée). Ne JAMAIS l'appeler juste pour un bonjour sans signal d'intérêt.",
    input_schema: {
      type: 'object',
      properties: {
        nom: { type: 'string', description: 'Prénom de la personne.' },
        formationRef: {
          type: 'string',
          description:
            "Référence EXACTE renvoyée par chercher_formation (ex: PL-300, ISO/IEC 27001 LA), si la formation est au planning.",
        },
        formationDemandee: {
          type: 'string',
          description:
            "Formation souhaitée qui n'est pas au planning, telle que la personne la décrit " +
            "(ex: \"ISO 22301 Lead Implementer\", \"CCNA\"). À remplir à la place de formationRef dans ce cas.",
        },
        interet: {
          type: 'string',
          enum: ['renseignement', 'tarifs', 'inscription'],
          description:
            "Niveau d'intérêt exprimé : simple renseignement, demande de tarifs, ou volonté de s'inscrire.",
        },
        contact: {
          type: 'string',
          description:
            'Téléphone ou email si la personne les a donnés spontanément (ne jamais les lui demander explicitement).',
        },
      },
      required: ['nom'],
    },
  },
]

type ContexteOutil = { sessionId: string | null }

export async function executerOutil(nom: string, input: unknown, context: ContexteOutil) {
  switch (nom) {
    case 'chercher_formation':
      return { resultats: chercherFormations((input as { requete?: string })?.requete ?? '').map((f) => avecStatut(f)) }
    case 'lister_planning':
      return { resultats: catalogueComplet() }
    case 'enregistrer_lead':
      await upsertLead(context.sessionId, input as DonneesLead)
      return { ok: true }
    default:
      return { erreur: `Outil inconnu: ${nom}` }
  }
}
