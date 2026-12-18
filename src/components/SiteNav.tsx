"use client";

import { PortalHeader } from "./proposals/PortailShell";

// Barre du haut des pages publiques : la même que sur l'accueil (numéro, « Se connecter »,
// IT Masterclass, Certifications, Vous êtes, Attestation, Partenaires), pour garder les mêmes
// onglets d'une page à l'autre.
export function SiteNav() {
  return <PortalHeader />;
}
