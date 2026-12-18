'use client'

import { usePathname } from 'next/navigation'
import BoxaChatWidget from './BoxaChatWidget'

// Box'A suit le visiteur sur tout le site public. Placé dans le layout racine, il n'est pas
// recréé à chaque changement de page : la conversation en cours continue d'une page à l'autre.
// On le cache là où il gênerait : administration, questionnaire d'évaluation, quiz en cours
// et téléchargement d'attestation (la bulle pourrait masquer un bouton important).
const PAGES_SANS_CHAT = ['/admin', '/eval/', '/quiz/', '/attestation/']

export default function SiteChat() {
  const chemin = usePathname() ?? '/'
  if (PAGES_SANS_CHAT.some((p) => chemin.startsWith(p))) return null
  // L'espace membre a une barre d'onglets en bas de l'écran sur mobile : la bulle passe au-dessus.
  return <BoxaChatWidget avatarSrc="/box-a-avatar.webp" lifted={chemin.startsWith('/espace')} />
}
