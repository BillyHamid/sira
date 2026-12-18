"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Au retour sur l'onglet, recharge les données : un quiz ouvert ou une note publiée apparaît sans actualiser.
export function LiveRefresh() {
  const router = useRouter();
  useEffect(() => {
    let last = Date.now();
    const refresh = () => {
      if (document.visibilityState !== "visible" || Date.now() - last < 15_000) return;
      last = Date.now();
      router.refresh();
    };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, [router]);
  return null;
}
