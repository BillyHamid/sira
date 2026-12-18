import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getParticipantAccountId } from "@/lib/participant-auth";
import { SiteNav } from "@/components/SiteNav";
import { ParticipantFooter } from "@/components/ParticipantHeader";
import { MemberLoginForm } from "./MemberLoginForm";

export const metadata: Metadata = { title: "Connexion" };
export const dynamic = "force-dynamic";

export default async function ConnexionPage() {
  // Déjà connecté → directement dans son espace.
  const id = await getParticipantAccountId();
  if (id && (await prisma.attestationAccount.count({ where: { id } }))) redirect("/espace");

  return (
    <>
      <SiteNav />
      <main className="flex flex-1 items-center justify-center px-5 py-12 sm:py-16">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Espace membre</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Connectez-vous avec l’email et le mot de passe choisis à la création de votre compte.
          </p>
          <MemberLoginForm />
          <p className="mt-6 text-sm leading-relaxed text-slate-600">
            Pas encore de compte ? Il se crée depuis le lien d’attestation transmis par
            l’organisateur de votre IT Masterclass.{" "}
            <Link href="/attestation" className="font-semibold text-brand-700 underline-offset-4 hover:underline">Comment obtenir mon attestation ?</Link>
          </p>
        </div>
      </main>
      <ParticipantFooter />
    </>
  );
}
