"use client";

import { useEffect, useRef, useState } from "react";

// L'attestation dessinée comme une vraie feuille (pdfjs), sans l'interface du lecteur PDF.
// Elle s'ouvre en grand au clic ; si le rendu échoue, le lien reste utilisable.
export function AttestationSheet({ slug }: { slug: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const href = `/api/attestation/${slug}/preview`;

  useEffect(() => {
    let cancelled = false;
    // Différé : le montage éphémère de StrictMode ne lance pas de requête.
    const timer = setTimeout(async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        // Worker servi en module ES depuis /public (voir AttestationCard).
        if (!pdfjs.GlobalWorkerOptions.workerPort) {
          pdfjs.GlobalWorkerOptions.workerPort = new Worker("/pdf.worker.min.mjs", { type: "module" });
        }
        const res = await fetch(href);
        if (!res.ok) throw new Error(`preview ${res.status}`);
        const doc = await pdfjs.getDocument({ data: new Uint8Array(await res.arrayBuffer()) }).promise;
        const page = await doc.getPage(1);
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (cancelled || !canvas || !ctx) return;
        const viewport = page.getViewport({ scale: 1400 / page.getViewport({ scale: 1 }).width });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvas, canvasContext: ctx, viewport }).promise;
        if (!cancelled) setState("ready");
      } catch (error) {
        if (cancelled) return;
        console.error("[attestation sheet]", error);
        setState("error");
      }
    }, 0);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [href]);

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Ouvrir mon attestation en grand"
      className="group relative mx-auto block w-full max-w-xl rounded-md outline-none focus-visible:ring-4 focus-visible:ring-white"
    >
      <canvas
        ref={canvasRef}
        className={`block h-auto max-h-[26rem] w-full rounded-md bg-white object-contain shadow-[0_30px_60px_-20px_rgba(0,0,0,.6)] transition duration-500 ease-out motion-safe:-rotate-2 motion-safe:group-hover:rotate-0 motion-safe:group-hover:scale-[1.02] ${state === "ready" ? "" : "aspect-[1.414]"}`}
      />
      {state !== "ready" && (
        <span className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm font-medium text-slate-600">
          {state === "loading" ? "Préparation de votre attestation…" : "L’aperçu ne s’affiche pas ici. Touchez pour ouvrir le PDF."}
        </span>
      )}
    </a>
  );
}
