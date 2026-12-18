// Client HTTP vers /api/chat (même origine que la plateforme : pas de CORS, pas de proxy).
// Ne contient aucune clé API. La réponse arrive en flux (texte brut, chunked) : on la
// relaie au fur et à mesure via onDelta pour un affichage mot-à-mot.

export type ApiChatMessage = { role: 'user' | 'assistant'; content: string }

export async function envoyerMessage(
  messages: ApiChatMessage[],
  options: { sessionId?: string; onDelta?: (chunk: string) => void } = {}
): Promise<string> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, sessionId: options.sessionId }),
  })

  if (!res.ok) {
    const data = await res.json().catch(() => null)
    throw new Error(data?.error || `Erreur serveur (${res.status})`)
  }

  if (!res.body) {
    return res.text()
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let texteComplet = ''

  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    const morceau = decoder.decode(value, { stream: true })
    if (morceau) {
      texteComplet += morceau
      options.onDelta?.(morceau)
    }
  }

  return texteComplet
}
