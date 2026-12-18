// Identifiant de conversation, stable pour l'onglet (sessionStorage).
// Sert uniquement de clé technique pour relier les messages d'une même
// conversation à une fiche lead côté serveur — aucune donnée personnelle dedans.
const KEY = 'boxa_session_id'

export function getSessionId(): string {
  try {
    let id = sessionStorage.getItem(KEY)
    if (!id) {
      id = crypto.randomUUID()
      sessionStorage.setItem(KEY, id)
    }
    return id
  } catch {
    return crypto.randomUUID()
  }
}
