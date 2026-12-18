"use client";

import { useActionState } from "react";
import { loginMemberAction, type MemberLoginState } from "@/lib/attestation-actions";
import { Field } from "../attestation/[slug]/ui";
import { Alert, buttonClass } from "../attestation/[slug]/ui-base";

export function MemberLoginForm() {
  const [state, formAction, pending] = useActionState<MemberLoginState, FormData>(loginMemberAction, {});

  return (
    <form action={formAction} className="mt-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      {state.error && <Alert tone="error">{state.error}</Alert>}
      <Field id="email" name="email" label="Email" type="email" icon="mail" autoComplete="email" maxLength={254} />
      <Field id="password" name="password" label="Mot de passe" type="password" icon="lock" autoComplete="current-password" maxLength={256} />
      <button type="submit" disabled={pending} className={buttonClass("primary")}>
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
