import type { Metadata } from "next";
import "./proposals.css";

// Pages de comparaison visuelle : non indexées, faciles à supprimer (dossier src/app/propositions
// et src/components/proposals), SAUF le portail M (Portail, PortailShell, PortailMotion, CityMap, PartnerLogos,
// PlatformArt, courseNames) et CubeMorph, chapters, threeKit et voxels : l'accueil les utilise.
export const metadata: Metadata = {
  title: "Propositions visuelles",
  robots: { index: false, follow: false },
};

export default function PropositionsLayout({ children }: { children: React.ReactNode }) {
  return <div className="prop-page flex min-h-screen flex-1 flex-col">{children}</div>;
}
