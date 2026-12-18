// Compliment d'accueil : logique originale du bot à règles, reprise telle quelle.
// On ne laisse plus le modèle "reformuler" un compliment (il tendait à toujours
// produire des variantes très proches) : on tire au sort une des 5 phrases
// d'origine et on l'affiche telle quelle, avant même d'appeler l'IA.

export const COMPLIMENTS = [
  'Enchantée, {nom}, c’est un très joli nom !',
  '{nom}, vous avez un sourire qui inspire confiance 😊',
  'J’adore votre énergie, {nom} !',
  '{nom}, vous avez l’air de quelqu’un de motivé, ça me plaît !',
  'Vous avez très bon goût d’être ici, {nom} 👌',
]

// Majuscule en début de mot, y compris après un trait d'union (ex: "jean-baptiste" → "Jean-Baptiste").
function capitaliser(mot: string): string {
  return mot
    .split('-')
    .map((segment) => (segment ? segment.charAt(0).toUpperCase() + segment.slice(1).toLowerCase() : segment))
    .join('-')
}

// "je m'appelle X", "moi c'est X", "mon nom est X"... n'importe où dans le message.
const PRESENTATION =
  /(?:je\s+m['’]\s*appelle|je\s+suis|moi\s+c['’]\s*est|mon\s+nom\s+(?:complet\s+)?(?:est|c['’]\s*est)|mon\s+pr[ée]nom\s+(?:est|c['’]\s*est))\s+([^,.;:!?\n]+)/i
const SALUT = /^(bonjour|bonsoir|salut|hello|coucou|hi)[\s,!.]*/i
const LETTRES = /[^a-zA-ZàâäéèêëïîôöùûüçÀÂÄÉÈÊËÏÎÔÖÙÛÜÇ\s'’-]/g
// Mots qui trahissent une demande ou un métier plutôt qu'un nom ("Tarif Power BI", "je suis développeur").
const PAS_UN_NOM = new Set(
  ('tarif tarifs prix cout coût formation formations certification certifications inscription info infos aide ' +
    'question cours planning session sessions power bi cyber cybersecurite cybersécurité data excel microsoft ' +
    'je tu il vous nous veux voudrais cherche besoin quel quelle quels comment combien pourquoi oui non ok merci ' +
    'un une le la les des du de en au aux dans pour sur avec très tres ' +
    'etudiant étudiant etudiante étudiante developpeur développeur developpeuse développeuse ingenieur ingénieur ' +
    'technicien technicienne comptable manager informaticien informaticienne interesse intéressé intéressée')
    .split(' ')
)

// Extrait le nom tel que la personne l'a donné, prénom ET nom, dans son ordre
// (ex: "je m'appelle billy ouattara" → "Billy Ouattara", "Ouattara Billy, je cherche..." → "Ouattara Billy").
// Renvoie null si le message ne ressemble pas à un nom : pas de compliment plutôt qu'un compliment absurde.
export function extraireNom(message: string): string | null {
  const presentation = message.match(PRESENTATION)
  if (!presentation && message.includes('?')) return null
  const segment = presentation ? presentation[1] : message.trim().replace(SALUT, '')
  const debut = segment.split(/[,.;:!\n]|\s+et\s+/i)[0] ?? ''
  const mots = debut.replace(LETTRES, '').trim().split(/\s+/).filter(Boolean)
  if (!mots.length || mots.length > 4 || mots.some((m) => PAS_UN_NOM.has(m.toLowerCase()))) return null
  return mots.slice(0, 3).map(capitaliser).join(' ')
}

export function complimentAleatoire(nom: string): string {
  const phrase = COMPLIMENTS[Math.floor(Math.random() * COMPLIMENTS.length)]
  return phrase.replace('{nom}', nom)
}
