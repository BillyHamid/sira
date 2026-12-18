"use client";

import { useRouter } from "next/navigation";
import { Icon } from "../ui-base";

// Navigation native : Safari reçoit directement le PDF, sans URL blob éphémère.
// La page est relue peu après, pour que la dernière étape se valide sous les yeux du membre.
export function DownloadButton({ slug, fileName }: { slug: string; fileName: string }) {
  const router = useRouter();
  const refresh = () => [2000, 6000].forEach((delay) => setTimeout(() => router.refresh(), delay));
  return <a href={`/api/attestation/${slug}/download`} onClick={refresh} target="_blank" rel="noreferrer" download={fileName} className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#ffc93c] px-6 py-3.5 text-[15px] font-bold text-[#0c2a45] transition hover:bg-[#ffd970] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffc93c] active:translate-y-px sm:w-auto">
    <Icon name="download" className="h-5 w-5" />
    Télécharger mon attestation
  </a>;
}
