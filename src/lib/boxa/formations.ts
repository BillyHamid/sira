// ============================================================
//  Catalogue des formations BOX AFRICA — source de vérité.
//  Utilisé par les pages Certification et Catalogue, et par la route /api/chat pour répondre aux appels d'outil de Claude
//  (jamais inventé par le modèle : les faits viennent toujours d'ici).
//  👉 Si ta plateforme a déjà les formations en base (Prisma), remplace
//  `chercherFormations` / `catalogueComplet` par des requêtes Prisma : le reste
//  (outils, prompt, route) ne change pas.
// ============================================================

import { CONTACT as COORDONNEES } from '@/lib/contact'

// Les pôles IT Masterclass, dans l'ordre de l'affiche BOX AFRICA, avec leur couleur.
export const POLES = [
  { nom: 'Microsoft', couleur: '#6b6db5' },
  { nom: 'Cyberdéfense', couleur: '#c62828' },
  { nom: 'IT Management', couleur: '#2a2226' },
  { nom: 'HCI et Systèmes', couleur: '#1d5fd1' },
  { nom: 'IA & Développement', couleur: '#2b7a46' },
] as const
export type Pole = (typeof POLES)[number]['nom']

export type Formation = {
  ref: string
  cles: string[]
  nom: string
  date: string
  duree: string
  lieu: string
  lien: string
  domaine: Pole // pôle IT Masterclass : filtre de la page Catalogue
  // Éditeur ou référentiel de la certification préparée (page Certification).
  // Laisser vide pour une formation non certifiante : elle n'apparaît alors que dans le catalogue.
  certification?: string
}

export const FORMATIONS: Formation[] = [
  {
    ref: 'PL-400',
    cles: ['pl-400', 'pl400', 'power platform', 'power apps', 'developer associate'],
    nom: 'Microsoft Certified : Power Platform Developer Associate',
    date: '22 Juin',
    duree: '5 jours',
    lieu: 'Ouaga',
    lien: 'https://boxafrica0-my.sharepoint.com/:b:/g/personal/fkoriko_box_africa/IQBb7BsopE1STLTmkF4AKEndAfa70ES2p4VLuEGynpUvR3E?e=VGftp8',
    domaine: 'Microsoft',
    certification: 'Microsoft',
  },
  {
    ref: 'P2F',
    cles: ['p2f', 'prince2', 'prince 2', 'foundation', 'gestion de projet', 'chef de projet', 'projet'],
    nom: 'Prince2 v7 Foundation',
    date: '22 Juin',
    duree: '5 jours',
    lieu: 'Koudougou',
    lien: 'https://boxafrica0-my.sharepoint.com/:b:/g/personal/fkoriko_box_africa/IQCVP_0bBwAmTKqBJCDwTTyPAcxxJM_ZM-qxT-pwZLiky_c?e=APoxB9',
    domaine: 'IT Management',
    certification: 'PRINCE2',
  },
  {
    ref: 'PL-300',
    cles: ['pl-300', 'pl300', 'power bi', 'powerbi', 'données', 'donnees'],
    nom: 'Analyse des données avec Microsoft Power BI',
    date: '06 Juil.',
    duree: '5 jours',
    lieu: 'Ouaga',
    lien: 'https://boxafrica0-my.sharepoint.com/:b:/g/personal/fkoriko_box_africa/IQDrxVRQo49uR4RUOt37QjRgAZB4DzZ7jZb1HteNP0GQM_s?e=0gV6ua',
    domaine: 'Microsoft',
    certification: 'Microsoft',
  },
  {
    ref: 'FGT',
    cles: ['fgt', 'fortigate', 'fortinet', 'firewall', 'pare-feu', 'réseau', 'reseau', 'sécurité réseau'],
    nom: 'FortiGate Administrator',
    date: '20 Juil.',
    duree: '5 jours',
    lieu: 'Ouaga',
    lien: 'https://boxafrica0-my.sharepoint.com/:b:/g/personal/fkoriko_box_africa/IQCgBKAWJGoPQr4JCxI0CXi4AQSzYuKQIAe9HX4KzrcpwnE?e=vWVLLl',
    domaine: 'Cyberdéfense',
    certification: 'Fortinet',
  },
  {
    ref: 'FTOE',
    cles: ['ftoe', 'togaf foundation', 'architecture d’entreprise foundation'],
    nom: 'TOGAF : Architecture d’entreprise Foundation',
    date: '20 Juil.',
    duree: '5 jours',
    lieu: 'Abidjan',
    lien: 'https://boxafrica0-my.sharepoint.com/:b:/g/personal/fkoriko_box_africa/IQAyUcdAkrIxS65R6K_9U65wARqi7ldeZzNqm3jcR6BrnNI?e=UUOWuc',
    domaine: 'IT Management',
    certification: 'TOGAF',
  },
  {
    ref: 'FTOP',
    cles: ['ftop', 'togaf practitioner', 'architecture d’entreprise practitioner'],
    nom: 'TOGAF : Architecture d’entreprise Practitioner',
    date: '27 Juil.',
    duree: '5 jours',
    lieu: 'Abidjan',
    lien: 'https://boxafrica0-my.sharepoint.com/:b:/g/personal/fkoriko_box_africa/IQB8PVCH7XRqSoj5R3if4RdVASGwfqTOxfJEPgWFD1bxWJM?e=sKoWQ1',
    domaine: 'IT Management',
    certification: 'TOGAF',
  },
  {
    ref: 'ISO/IEC 42001',
    cles: ['42001', 'intelligence artificielle', 'ia', 'management de l’ia'],
    nom: 'ISO/IEC 42001 : Management de l’intelligence artificielle',
    date: '10 Août',
    duree: '5 jours',
    lieu: 'Ouaga',
    lien: 'https://boxafrica0-my.sharepoint.com/:b:/g/personal/fkoriko_box_africa/IQAzNyp-CfhhSp3I6HitjL02AUkr9HHS2A8S9A3VsSzhJi8?e=noEvAE',
    domaine: 'IA & Développement',
    certification: 'ISO',
  },
  {
    ref: 'ISO/IEC 27001 LI',
    cles: ['27001 lead implementor', 'lead implementor', 'sécurité des s.i. lead implementor'],
    nom: 'ISO/IEC 27001 : Sécurité des S.I. — Lead Implementor',
    date: '24 Août',
    duree: '5 jours',
    lieu: 'Ouaga',
    lien: 'https://boxafrica0-my.sharepoint.com/:b:/g/personal/fkoriko_box_africa/IQCNlHOaZL4QS4zLFyqamyJiAVv9DKo-A3PIvVlUe00yeaU?e=ccjUjw',
    domaine: 'Cyberdéfense',
    certification: 'ISO',
  },
  {
    ref: 'ISO/IEC 27001 LA',
    cles: ['27001 lead auditor', 'lead auditor', 'sécurité des s.i. lead auditor'],
    nom: 'ISO/IEC 27001 : Sécurité des S.I. — Lead Auditor',
    date: '21 Sept.',
    duree: '5 jours',
    lieu: 'Ouaga',
    lien: 'https://boxafrica0-my.sharepoint.com/:b:/g/personal/fkoriko_box_africa/IQDUMD216If-Qq_vZDp__nL9AcCcc-M62fp6hVF1553KcbM?e=dMc4Fi',
    domaine: 'Cyberdéfense',
    certification: 'ISO',
  },
  {
    ref: 'SC-200',
    cles: ['sc-200', 'sc200', 'opérations de sécurité', 'operations de securite', 'security operations', 'cybersécurité', 'cyber', 'soc', 'siem'],
    nom: 'Certifié Microsoft : Analyste des opérations de sécurité Associé',
    date: '12 Oct.',
    duree: '5 jours',
    lieu: 'Ouaga',
    lien: 'https://boxafrica0-my.sharepoint.com/:b:/g/personal/fkoriko_box_africa/IQBwakZCWZ-xS50HDXbRHjI6ASFoJTmk_rN56Ah8oxYnUP8?e=hIGxfp',
    domaine: 'Microsoft',
    certification: 'Microsoft',
  },
  {
    ref: 'ISO 37000',
    cles: ['37000', 'gouvernance', 'gouvernance corporate'],
    nom: 'ISO 37000 : Manager Gouvernance Corporate',
    date: '09 Nov.',
    duree: '4 jours',
    lieu: 'Abidjan',
    lien: 'https://boxafrica0-my.sharepoint.com/:b:/g/personal/fkoriko_box_africa/IQCEtTxbDOG4ToX4hwo-vu4UAUTRCGIivYSGAyTOcAq0Xfs?e=9M9jPH',
    domaine: 'IT Management',
    certification: 'ISO',
  },
]

// Année du planning ci-dessus : à changer en même temps que les dates.
const ANNEE_PLANNING = 2027
const MOIS = ['janv', 'févr', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc']

// Date complète + statut, pour que Box'A ne propose jamais une session déjà passée.
export function avecStatut<T extends { date: string }>(f: T, aujourdhui = new Date()) {
  const [jour, mois] = f.date.toLowerCase().replace('.', '').split(' ')
  const debut = new Date(ANNEE_PLANNING, MOIS.indexOf(mois), Number(jour))
  return { ...f, date: `${f.date} ${ANNEE_PLANNING}`, statut: debut < aujourdhui ? 'session passée' : 'à venir' }
}

// Pages publiques : date à afficher si la session est à venir, sinon null.
export function prochaineSession(f: Formation): string | null {
  const { date, statut } = avecStatut(f)
  return statut === 'à venir' ? date : null
}

export const villeComplete = (lieu: string) => (lieu === 'Ouaga' ? 'Ouagadougou' : lieu)

export const CONTACT = {
  tels: COORDONNEES.telephones,
  site: 'www.box.africa',
}

// Minuscules sans accents : « Cyberdéfense » et « cyberdefense » se valent.
const normaliser = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ' ').toLowerCase()
const MOTS_VIDES = new Set(
  'de des du la le les un une en et ou pour sur avec au aux formation formations masterclass it vous avez faites quoi comme quel quelle quels quelles est ce cette'.split(' ')
)

// Recherche par mots : ref, intitulé, pôle, certification et mots-clés. Les mots de 2 lettres (« ia », « bi »)
// ne comptent qu'en mot entier, pour qu'« ia » ne trouve pas toutes les requêtes qui contiennent ces lettres.
// Les formations qui correspondent au plus de mots sortent en premier.
export function chercherFormations(requete = ''): Formation[] {
  const q = normaliser(requete).trim()
  if (!q) return FORMATIONS
  const mots = q.split(/[^a-z0-9-]+/).filter((m) => m && !MOTS_VIDES.has(m))
  const scores = FORMATIONS.map((f) => {
    const texte = normaliser([f.ref, f.nom, f.domaine, f.certification ?? '', ...f.cles].join(' '))
    const motsTexte = new Set(texte.split(/[^a-z0-9-]+/))
    let score = f.cles.some((c) => c.length > 2 && q.includes(normaliser(c))) || q === normaliser(f.ref) ? 2 : 0
    // Mot long : même racine de 5 lettres acceptée (« cybersécurité » trouve le pôle « Cyberdéfense »).
    const racine = (m: string) => m.length >= 6 && [...motsTexte].some((w) => w.length >= 5 && w.slice(0, 5) === m.slice(0, 5))
    for (const m of mots) if (m.length > 2 ? texte.includes(m) || racine(m) : motsTexte.has(m)) score++
    return { f, score }
  })
  return scores.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).map((s) => s.f)
}

export function catalogueComplet() {
  return FORMATIONS.map(({ ref, nom, date, duree, lieu }) => avecStatut({ ref, nom, date, duree, lieu }))
}

export function formationParRef(ref: string): Formation | undefined {
  return FORMATIONS.find((f) => f.ref.toLowerCase() === ref.toLowerCase())
}
