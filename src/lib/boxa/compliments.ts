// Compliment d'accueil : logique originale du bot à règles, reprise telle quelle.
// On ne laisse plus le modèle "reformuler" un compliment (il tendait à toujours
// produire des variantes très proches) : on tire au sort une des 5 phrases
// d'origine et on l'affiche telle quelle, avant même d'appeler l'IA.

export const COMPLIMENTS = [
  'Quel joli prénom, {nom} !',
  '{nom}, tu as un sourire qui inspire confiance 😊',
  'J’adore ton énergie, {nom} !',
  '{nom}, tu as l’air de quelqu’un de motivé, ça me plaît !',
  'Tu as très bon goût d’être ici, {nom} 👌',
]

// Majuscule en début de mot, y compris après un trait d'union (ex: "jean-baptiste" → "Jean-Baptiste").
function capitaliser(mot: string): string {
  return mot
    .split('-')
    .map((segment) => (segment ? segment.charAt(0).toUpperCase() + segment.slice(1).toLowerCase() : segment))
    .join('-')
}

// Extrait un prénom plausible du dernier mot tapé par l'utilisateur
// (ex: "je m'appelle Awa" → "Awa"). Heuristique volontairement simple.
export function extraireNom(message: string): string {
  const mots = message
    .replace(/[^a-zA-ZàâäéèêëïîôöùûüçÀÂÄÉÈÊËÏÎÔÖÙÛÜÇ\s-]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  const dernierMot = mots[mots.length - 1] || 'cher visiteur'
  return capitaliser(dernierMot)
}

export function complimentAleatoire(nom: string): string {
  const phrase = COMPLIMENTS[Math.floor(Math.random() * COMPLIMENTS.length)]
  return phrase.replace('{nom}', nom)
}
