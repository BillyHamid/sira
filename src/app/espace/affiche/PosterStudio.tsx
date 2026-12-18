"use client";

import { QRCodeCanvas } from "qrcode.react";
import { useEffect, useRef, useState } from "react";
import { drawPoster, THEMES, type PosterItem, type ThemeId } from "./drawPoster";

const FORMATS = { publication: { label: "Publication", w: 1080, h: 1350 }, story: { label: "Story", w: 1080, h: 1920 } } as const;
type Format = keyof typeof FORMATS;

export function PosterStudio({ items, name, level, url }: { items: PosterItem[]; name: string; level: string; url: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), qr = useRef<HTMLDivElement>(null);
  const [id, setId] = useState(items[0].id), [theme, setTheme] = useState<ThemeId>("bleu"), [format, setFormat] = useState<Format>("publication");
  const [photo, setPhoto] = useState<ImageBitmap | null>(null), [message, setMessage] = useState("");
  const item = items.find((i) => i.id === id) ?? items[0];
  const { w, h } = FORMATS[format];
  const text = `${item.certified ? `J’ai obtenu ma certification « ${item.titre} »` : `J’ai terminé l’IT Masterclass « ${item.titre} »`} avec Box.academy ! ${url}`;

  useEffect(() => {
    let stale = false;
    const family = getComputedStyle(document.body).fontFamily;
    // La police doit être chargée avant de dessiner, sinon le canvas prend celle du système.
    Promise.all([600, 800].map((weight) => document.fonts.load(`${weight} 40px ${family}`))).catch(() => {}).then(() => {
      const ctx = canvas.current?.getContext("2d");
      if (!stale && ctx) drawPoster(ctx, { w, h, item, name, level, theme, photo, family, qr: qr.current?.querySelector("canvas") ?? null });
    });
    return () => { stale = true; };
  }, [w, h, item, name, level, theme, photo]);

  const file = () => new Promise<File>((resolve, reject) => canvas.current!.toBlob((b) => (b ? resolve(new File([b], `box-academy-${format}.png`, { type: "image/png" })) : reject(new Error("Image vide"))), "image/png"));
  const save = (f: File) => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(f);
    link.download = f.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  };

  async function download() {
    try { save(await file()); setMessage("Affiche enregistrée. Ajoutez-la à votre publication."); }
    catch { setMessage("L’affiche n’a pas pu être créée. Réessayez."); }
  }
  async function share() {
    try {
      const f = await file(), data = { files: [f], text };
      if (navigator.canShare?.(data)) await navigator.share(data);
      else { save(f); setMessage("Votre navigateur ne partage pas d’image directement. L’affiche est enregistrée : ajoutez-la à votre publication."); }
    } catch (error) {
      if ((error as Error).name !== "AbortError") setMessage("Le partage n’a pas abouti. Téléchargez l’affiche, puis publiez-la.");
    }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(text); setMessage("Texte copié."); } catch { setMessage("La copie est bloquée par votre navigateur."); }
  }
  async function choosePhoto(f: File | undefined) {
    if (!f) return;
    try { setPhoto(await createImageBitmap(f)); setMessage(""); } catch { setMessage("Cette photo ne peut pas être lue. Choisissez une image JPG ou PNG."); }
  }

  const choice = "cursor-pointer rounded-full border border-slate-300 px-4 py-2.5 text-sm font-semibold has-checked:border-[#0c2a45] has-checked:bg-[#0c2a45] has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-600";
  const secondary = "cursor-pointer rounded-full border border-slate-300 px-5 py-3 text-sm font-bold transition-colors hover:border-brand-400 hover:bg-brand-50";
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
      <canvas ref={canvas} width={w} height={h} role="img" aria-label={`Affiche : ${name}, ${item.titre}`} className="mx-auto h-auto max-h-[78vh] w-auto max-w-full rounded-2xl shadow-[0_30px_70px_-30px_rgba(12,42,69,.6)]" />
      <div ref={qr} hidden><QRCodeCanvas value={url} size={380} marginSize={1} level="M" fgColor="#0c2a45" /></div>
      <div className="space-y-6">
        <div>
          <label htmlFor="reussite" className="font-bold">Ma réussite</label>
          <select id="reussite" value={item.id} onChange={(e) => setId(e.target.value)} className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3">
            {items.map((i) => <option key={i.id} value={i.id}>{i.certified ? "Certification : " : ""}{i.titre}</option>)}
          </select>
        </div>
        <fieldset><legend className="font-bold">Couleur</legend><div className="mt-2 flex flex-wrap gap-2">
          {(Object.keys(THEMES) as ThemeId[]).map((t) => <label key={t} className={`relative flex items-center gap-2 ${choice}`}><input type="radio" name="theme" className="sr-only" checked={theme === t} onChange={() => setTheme(t)} /><span aria-hidden="true" className="h-4 w-4 rounded-full ring-1 ring-white" style={{ background: THEMES[t].bg }} />{THEMES[t].label}</label>)}
        </div></fieldset>
        <fieldset><legend className="font-bold">Format</legend><div className="mt-2 flex flex-wrap gap-2">
          {(Object.keys(FORMATS) as Format[]).map((f) => <label key={f} className={`relative ${choice}`}><input type="radio" name="format" className="sr-only" checked={format === f} onChange={() => setFormat(f)} />{FORMATS[f].label}</label>)}
        </div></fieldset>
        <div>
          <p className="font-bold">Ma photo</p>
          <p className="mt-1 text-sm text-slate-600">Facultatif. Elle reste sur votre appareil, nous ne la recevons pas.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <label className={`relative has-focus-visible:outline-2 has-focus-visible:outline-brand-600 ${secondary}`}>{photo ? "Changer de photo" : "Ajouter ma photo"}<input type="file" accept="image/*" className="sr-only" onChange={(e) => { choosePhoto(e.target.files?.[0]); e.target.value = ""; }} /></label>
            {photo && <button type="button" onClick={() => setPhoto(null)} className={secondary}>Retirer</button>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-6">
          <button type="button" onClick={share} className="cursor-pointer rounded-full bg-brand-600 px-7 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-700">Partager</button>
          <button type="button" onClick={download} className={secondary}>Télécharger l’image</button>
          <button type="button" onClick={copy} className={secondary}>Copier le texte</button>
        </div>
        <p role="status" className="min-h-6 text-sm font-semibold text-brand-800">{message}</p>
      </div>
    </div>
  );
}
