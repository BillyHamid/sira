import Anthropic from '@anthropic-ai/sdk'
import { TOOLS, executerOutil } from '@/lib/boxa/tools'
import { SYSTEM_PROMPT } from '@/lib/boxa/systemPrompt'
import { CONTACT } from '@/lib/boxa/formations'
import { extraireNom, complimentAleatoire } from '@/lib/boxa/compliments'

export const runtime = 'nodejs' // le SDK Anthropic a besoin du runtime Node (pas edge)

// On passe par OpenRouter (facturation indépendante de la Console Anthropic) : même API
// Messages, seules l'URL de base et l'authentification (jeton Bearer) changent.
const MODEL = 'anthropic/claude-haiku-5.5'
const MAX_TOOL_ROUNDS = 4
const MAX_HISTORY_MESSAGES = 24 // on ne renvoie pas une conversation infinie au modèle
const MAX_TOKENS = 4000 // inclut la réflexion du modèle : trop bas, les longues réponses étaient coupées

type ChatMessage = { role: 'user' | 'assistant'; content: string }

function validerMessages(messages: unknown): ChatMessage[] | null {
  if (!Array.isArray(messages) || messages.length === 0) return null
  const propres = messages.filter(
    (m): m is ChatMessage =>
      !!m &&
      typeof m === 'object' &&
      (m.role === 'user' || m.role === 'assistant') &&
      typeof m.content === 'string' &&
      m.content.trim().length > 0 &&
      m.content.length < 4000
  ) as ChatMessage[]
  // L'API exige un premier message du visiteur : on retire l'accueil affiché par le widget.
  const bornes = propres.slice(-MAX_HISTORY_MESSAGES)
  const debut = bornes.findIndex((m) => m.role === 'user')
  return debut >= 0 ? bornes.slice(debut) : null
}

function validerSessionId(sessionId: unknown): string | null {
  if (typeof sessionId !== 'string') return null
  const propre = sessionId.trim().slice(0, 100)
  return propre.length > 0 ? propre : null
}

// --- Garde-fou anti-abus très simple (mémoire du process, par IP) ---
// Suffisant pour démarrer. Si ton app tourne sur plusieurs instances/régions
// (Vercel multi-région, plusieurs pods...), passe sur un store partagé (Upstash Redis).
const buckets = new Map<string, { count: number; resetAt: number }>()
const LIMIT = 20
const WINDOW_MS = 10 * 60 * 1000

function estLimite(cle: string) {
  const now = Date.now()
  const entry = buckets.get(cle) ?? { count: 0, resetAt: now + WINDOW_MS }
  if (now > entry.resetAt) {
    entry.count = 0
    entry.resetAt = now + WINDOW_MS
  }
  entry.count += 1
  buckets.set(cle, entry)
  return entry.count > LIMIT
}

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for') ?? req.headers.get('x-real-ip') ?? 'local'
  if (estLimite(ip)) {
    return Response.json({ error: 'Trop de messages, réessayez dans quelques minutes.' }, { status: 429 })
  }

  const body = await req.json().catch(() => null)
  const messages = validerMessages(body?.messages)
  const sessionId = validerSessionId(body?.sessionId)

  if (!messages) {
    return Response.json(
      { error: 'Requête invalide : "messages" manquant ou mal formé.' },
      { status: 400 }
    )
  }

  const encoder = new TextEncoder()

  // Premier message du visiteur = réponse à « comment vous appelez-vous ? » (accueil du widget).
  // On tire alors un des compliments fixes au hasard et on l'affiche nous-mêmes avant l'IA :
  // vraie variété (le modèle seul retombait toujours sur des tournures proches).
  const estPremierTour = messages.filter((m) => m.role === 'user').length === 1
  let systemEffectif = SYSTEM_PROMPT
  let complimentTexte: string | null = null
  const nom = estPremierTour ? extraireNom(messages[messages.length - 1].content) : null
  if (nom) {
    complimentTexte = complimentAleatoire(nom)
    systemEffectif =
      SYSTEM_PROMPT +
      `\n\nNOTE POUR CE TOUR UNIQUEMENT : la personne s'appelle « ${nom} » (nom donné en entier, ne le découpe ` +
      `pas et ne commente pas séparément prénom et nom). Le compliment d'accueil a déjà été affiché tel quel, ` +
      `juste avant ta réponse : « ${complimentTexte} ». Ne le répète pas, n'en fais pas d'autre et ne salue ` +
      `pas une deuxième fois : enchaîne directement en l'invitant à te parler de son parcours et de ses objectifs.`
  }

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let aEcritQuelqueChose = false
      try {
        if (!process.env.OPENROUTER_API_KEY) throw new Error('OPENROUTER_API_KEY manquante')
        const anthropic = new Anthropic({
          // BOXA_API_BASE_URL : uniquement pour les tests (faux serveur local).
          baseURL: process.env.BOXA_API_BASE_URL || 'https://openrouter.ai/api',
          apiKey: null,
          authToken: process.env.OPENROUTER_API_KEY,
        })
        let conversation: Anthropic.MessageParam[] = messages

        if (complimentTexte) {
          controller.enqueue(encoder.encode(complimentTexte + ' '))
        }

        for (let tour = 0; tour < MAX_TOOL_ROUNDS; tour++) {
          const claudeStream = anthropic.messages.stream({
            model: MODEL,
            max_tokens: MAX_TOKENS,
            system: systemEffectif,
            tools: TOOLS,
            messages: conversation,
          })

          // Streame chaque fragment de texte dès qu'il est généré, y compris le texte
          // émis avant/après un appel d'outil éventuel.
          for await (const event of claudeStream) {
            if (event.type === 'content_block_delta' && event.delta?.type === 'text_delta') {
              aEcritQuelqueChose = true
              controller.enqueue(encoder.encode(event.delta.text))
            }
          }

          const messageFinal = await claudeStream.finalMessage()
          const blocsOutils = messageFinal.content.filter((b) => b.type === 'tool_use')

          if (messageFinal.stop_reason !== 'tool_use' || blocsOutils.length === 0) {
            break // plus rien à faire : la réponse a déjà été streamée au client
          }

          const resultatsOutils = await Promise.all(
            blocsOutils.map(async (bloc) => ({
              type: 'tool_result' as const,
              tool_use_id: bloc.id,
              content: JSON.stringify(await executerOutil(bloc.name, bloc.input, { sessionId })),
            }))
          )

          conversation = [
            ...conversation,
            { role: 'assistant', content: messageFinal.content },
            { role: 'user', content: resultatsOutils },
          ]
        }

        if (!aEcritQuelqueChose) {
          controller.enqueue(
            encoder.encode(
              "Désolée, je n'arrive pas à formuler une réponse claire pour l'instant. " +
                `Pouvez-vous reformuler, ou appeler l'équipe BOX AFRICA au ${CONTACT.tels[0]} ?`
            )
          )
        }
      } catch (err) {
        console.error('[api/chat] erreur Anthropic:', err)
        // Le flux est déjà ouvert en 200 à ce stade (limite du streaming HTTP : impossible
        // de changer le statut après coup) → on termine par un message lisible dans la bulle.
        controller.enqueue(
          encoder.encode(
            (aEcritQuelqueChose || complimentTexte ? '\n\n' : '') +
              `Oups, je suis momentanément indisponible. Réessayez dans un instant 🙏 ou appelez l'équipe BOX AFRICA au ${CONTACT.tels[0]}.`
          )
        )
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache' },
  })
}
