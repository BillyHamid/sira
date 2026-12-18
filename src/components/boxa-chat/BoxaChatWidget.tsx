'use client'

import { useEffect, useRef, useState } from 'react'
import styles from './boxa-chat.module.css'
import { envoyerMessage, type ApiChatMessage } from './chatApi'
import { getSessionId } from './session'

const MESSAGE_ACCUEIL =
  "Bienvenue sur votre inégalable et unique service de conseils en Masterclass 💙\n" +
  "Je suis Box'A, votre conseillère chez Box.academy. Posez-moi toutes vos questions sur nos " +
  "Masterclass et certifications, les tarifs ou les inscriptions, sans stress et à votre rythme.\n" +
  "Alors, on y va ? Pour commencer, comment vous appelez-vous ?"

const SUGGESTIONS = ['Le planning ?', 'ISO 27001', 'Les tarifs', "Comment s'inscrire ?"]

type Message = { id: string; author: 'user' | 'bot'; text: string; time: string }

function now() {
  return new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}

let idCounter = 1
const nextId = () => `m${idCounter++}`

function versHistoriqueApi(messages: Message[]): ApiChatMessage[] {
  return messages.map((m) => ({ role: m.author === 'user' ? 'user' : 'assistant', content: m.text }))
}

export type BoxaChatWidgetProps = {
  /** Chemin vers l'avatar (place le fichier dans /public, ex: "/box-a-avatar.png"). */
  avatarSrc?: string
  /** Thème par défaut à l'ouverture. */
  defaultTheme?: 'light' | 'dark'
  /** Remonte la bulle sur mobile/tablette quand la page a une barre d'onglets fixée en bas. */
  lifted?: boolean
}

export default function BoxaChatWidget({ avatarSrc, defaultTheme = 'light', lifted = false }: BoxaChatWidgetProps) {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    { id: 'm0', author: 'bot', text: MESSAGE_ACCUEIL, time: now() },
  ])
  const [isBusy, setIsBusy] = useState(false)
  const [showDots, setShowDots] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>(defaultTheme)
  const [value, setValue] = useState('')
  const listRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const taRef = useRef<HTMLTextAreaElement>(null)
  const sessionId = useRef<string | undefined>(undefined)

  useEffect(() => {
    sessionId.current = getSessionId()
  }, [])

  // Téléphone : le chat passe en plein écran. On bloque le défilement de la page derrière
  // et on suit la zone visible (le clavier la réduit) pour garder la saisie à l'écran.
  useEffect(() => {
    if (!open) return
    const mq = window.matchMedia('(max-width: 480px), (max-height: 560px)')
    if (!mq.matches) return
    const panel = panelRef.current
    const html = document.documentElement
    const ancienOverflow = html.style.overflow
    html.style.overflow = 'hidden'
    const vv = window.visualViewport
    const ajuster = () => {
      if (!panel || !vv) return
      panel.style.setProperty('--boxa-h', `${vv.height}px`)
      panel.style.setProperty('--boxa-top', `${vv.offsetTop}px`)
      if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight
    }
    ajuster()
    vv?.addEventListener('resize', ajuster)
    vv?.addEventListener('scroll', ajuster)
    const surEchap = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', surEchap)
    return () => {
      html.style.overflow = ancienOverflow
      vv?.removeEventListener('resize', ajuster)
      vv?.removeEventListener('scroll', ajuster)
      window.removeEventListener('keydown', surEchap)
    }
  }, [open])

  useEffect(() => {
    // Défile la liste seule : scrollIntoView ferait aussi bouger la page derrière.
    if (open && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages, showDots, open])

  async function handleSend(text: string) {
    const trimmed = text.trim()
    if (!trimmed) return

    const userMsg: Message = { id: nextId(), author: 'user', text: trimmed, time: now() }
    const historique = versHistoriqueApi([...messages, userMsg])
    setMessages((prev) => [...prev, userMsg])
    setValue('')
    if (taRef.current) taRef.current.style.height = 'auto'
    setIsBusy(true)
    setShowDots(true)

    const botId = nextId()
    let premierFragmentRecu = false

    try {
      const texteComplet = await envoyerMessage(historique, {
        sessionId: sessionId.current,
        onDelta: (morceau) => {
          if (!premierFragmentRecu) {
            premierFragmentRecu = true
            setShowDots(false)
            setMessages((prev) => [...prev, { id: botId, author: 'bot', text: morceau, time: now() }])
          } else {
            setMessages((prev) => prev.map((m) => (m.id === botId ? { ...m, text: m.text + morceau } : m)))
          }
        },
      })

      if (!texteComplet.trim() && !premierFragmentRecu) {
        setMessages((prev) => [
          ...prev,
          { id: botId, author: 'bot', text: "Désolée, je n'ai pas de réponse claire à vous donner là. Pouvez-vous reformuler ?", time: now() },
        ])
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          author: 'bot',
          text: err instanceof Error && !(err instanceof TypeError) && err.message ? `Oups, ${err.message.toLowerCase()}` : 'Oups, une erreur est survenue. Réessayez dans un instant 🙏',
          time: now(),
        },
      ])
    } finally {
      setIsBusy(false)
      setShowDots(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend(value)
    }
  }

  function handleInput(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setValue(e.target.value)
    const el = e.target
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 120) + 'px'
  }

  return (
    <div className={lifted ? styles.lifted : undefined}>
      <button
        type="button"
        className={`${styles.launcher} ${open ? styles.launcherOpen : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Fermer le chat Box\'A' : 'Ouvrir le chat Box\'A'}
      >
        {open ? (
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        ) : avatarSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarSrc} alt="Box'A" />
        ) : (
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
          </svg>
        )}
      </button>

      {open && (
        <div ref={panelRef} className={styles.panelWrap}>
          <div className={`${styles.chatWindow} ${styles[theme]}`}>
            <header className={styles.chatHeader}>
              <div className={styles.chatHeaderLeft}>
                <div className={`${styles.avatar} ${styles.avatarBot}`}>
                  {avatarSrc ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className={styles.avatarImg} src={avatarSrc} alt="Box'A" />
                  ) : (
                    <span className={styles.avatarFallback}>B</span>
                  )}
                  <span className={styles.statusDot} />
                </div>
                <div className={styles.chatHeaderMeta}>
                  <h2>Box&apos;A</h2>
                  <p>{isBusy ? 'écrit…' : 'Conseillère formation · en ligne'}</p>
                </div>
              </div>
              <div className={styles.headerActions}>
                <button
                  type="button"
                  className={styles.iconBtn}
                  onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                  aria-label="Changer de thème"
                  title="Changer de thème"
                >
                  {theme === 'dark' ? '☀️' : '🌙'}
                </button>
                <button
                  type="button"
                  className={styles.iconBtn}
                  onClick={() => setOpen(false)}
                  aria-label="Fermer"
                  title="Fermer"
                >
                  ✕
                </button>
              </div>
            </header>

            <div ref={listRef} className={styles.messageList}>
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`${styles.messageRow} ${m.author === 'user' ? styles.messageRowUser : styles.messageRowBot}`}
                >
                  {m.author === 'bot' && (
                    <div className={`${styles.avatar} ${styles.avatarSm}`}>
                      {avatarSrc ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img className={styles.avatarImg} src={avatarSrc} alt="Box'A" />
                      ) : (
                        <span className={styles.avatarFallback}>B</span>
                      )}
                    </div>
                  )}
                  <div className={styles.bubbleGroup}>
                    <div className={`${styles.bubble} ${m.author === 'user' ? styles.bubbleUser : styles.bubbleBot}`}>
                      {m.text}
                    </div>
                    <span className={styles.bubbleTime}>{m.time}</span>
                  </div>
                </div>
              ))}

              {showDots && (
                <div className={`${styles.messageRow} ${styles.messageRowBot}`}>
                  <div className={`${styles.avatar} ${styles.avatarSm}`}>
                    <span className={styles.avatarFallback}>B</span>
                  </div>
                  <div className={`${styles.bubble} ${styles.bubbleBot} ${styles.bubbleTyping}`}>
                    <span className={styles.dot} />
                    <span className={styles.dot} />
                    <span className={styles.dot} />
                  </div>
                </div>
              )}
            </div>

            <div className={styles.composer}>
              <div className={styles.suggestions}>
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" className={styles.chip} onClick={() => handleSend(s)} disabled={isBusy}>
                    {s}
                  </button>
                ))}
              </div>
              <div className={styles.composerBar}>
                <textarea
                  ref={taRef}
                  className={styles.composerInput}
                  placeholder="Écrivez votre message…"
                  rows={1}
                  enterKeyHint="send"
                  value={value}
                  onChange={handleInput}
                  onKeyDown={handleKeyDown}
                />
                <button
                  type="button"
                  className={styles.sendBtn}
                  onClick={() => handleSend(value)}
                  disabled={!value.trim() || isBusy}
                  aria-label="Envoyer"
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
                    <path d="M3.4 20.4 21 12 3.4 3.6 3 10l12 2-12 2z" fill="currentColor" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
