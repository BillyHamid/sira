"use client";

import { useActionState, useState } from "react";
import { claimRewardAction } from "@/lib/reward-actions";

// Échange en deux temps : les points sont réservés dès la confirmation.
export function ClaimButton({ id, nom, points }: { id: string; nom: string; points: number }) {
  const [confirm, setConfirm] = useState(false);
  const [error, action, pending] = useActionState(claimRewardAction, null);
  const primary = "cursor-pointer rounded-full bg-[#0c2a45] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-800 disabled:opacity-60";
  if (!confirm) return <button type="button" onClick={() => setConfirm(true)} aria-label={`Échanger mes points contre ${nom}`} className={primary}>Échanger mes points</button>;
  return (
    <form action={action}>
      <input type="hidden" name="rewardId" value={id} />
      <p className="mb-3 text-sm">Utiliser {points.toLocaleString("fr-FR")} points ? L’équipe BOX recevra votre nom, votre téléphone et votre email.</p>
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={pending} className={primary}>{pending ? "Envoi…" : "Confirmer"}</button>
        <button type="button" disabled={pending} onClick={() => setConfirm(false)} className="cursor-pointer rounded-full px-4 py-2.5 text-sm font-bold hover:bg-slate-100">Annuler</button>
      </div>
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{error}</p>}
    </form>
  );
}
