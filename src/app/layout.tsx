import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import SiteChat from "@/components/boxa-chat/SiteChat";
import { SiteLoader } from "@/components/SiteLoader";
import { INTRO_SCRIPT } from "@/lib/intro";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Box.academy est le nom de la plateforme, BOX AFRICA celui de l'entreprise.
// L'image de partage (WhatsApp, Facebook, LinkedIn) est src/app/opengraph-image.jpg ; elle a besoin
// de l'adresse publique du site : NEXT_PUBLIC_BASE_URL (Vercel fournit la sienne par défaut).
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL?.trim();

export const metadata: Metadata = {
  ...(baseUrl ? { metadataBase: new URL(baseUrl) } : {}),
  title: { default: "Box.academy — Les IT Masterclass de BOX AFRICA", template: "%s — Box.academy" },
  description: "Trouvez votre IT Masterclass BOX AFRICA, donnez votre avis et téléchargez votre attestation.",
  openGraph: { siteName: "Box.academy", locale: "fr_FR", type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning : le script du loader pose data-intro sur <html> avant React.
    <html lang="fr" data-scroll-behavior="smooth" suppressHydrationWarning className={`${geistSans.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <SiteLoader />
        {children}
        <SiteChat />
      </body>
    </html>
  );
}
