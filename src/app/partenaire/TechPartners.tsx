import Image, { type StaticImageData } from "next/image";
import { h2, wrap } from "@/components/PublicPage";
import cisco from "../../../public/partenaires/cisco.png";
import fortinet from "../../../public/partenaires/fortinet.png";
import hpe from "../../../public/partenaires/hpe.png";
import huawei from "../../../public/partenaires/huawei.png";
import lenovo from "../../../public/partenaires/lenovo.png";
import microsoft from "../../../public/partenaires/microsoft.png";
import odoo from "../../../public/partenaires/odoo.png";
import pmp from "../../../public/partenaires/pmp.png";

// Logos repris du modèle d'attestation BOX AFRICA (PMP : d'une photo de l'attestation imprimée).
// Pour un fichier officiel plus net, remplacer l'image du même nom dans public/partenaires.
type Partner = { name: string; field: string; logo: StaticImageData; size: string };
const PARTNERS: Partner[] = [
  { name: "Cisco Partner, Premier Certified", field: "Réseaux", logo: cisco, size: "w-[46%]" },
  { name: "Microsoft", field: "Logiciels et cloud", logo: microsoft, size: "w-[38%]" },
  { name: "Huawei Enterprise Partner", field: "Télécoms et réseaux", logo: huawei, size: "w-[54%]" },
  { name: "Hewlett Packard Enterprise Business Partner", field: "Serveurs et stockage", logo: hpe, size: "w-[46%]" },
  { name: "Lenovo", field: "Ordinateurs", logo: lenovo, size: "w-[64%]" },
  { name: "Fortinet Authorized Partner", field: "Cybersécurité", logo: fortinet, size: "w-[74%]" },
  { name: "Odoo", field: "Gestion d’entreprise", logo: odoo, size: "w-[64%]" },
  { name: "PMP, certification du Project Management Institute", field: "Gestion de projet", logo: pmp, size: "w-[50%]" },
];

export function TechPartners() {
  return (
    <section id="partenaires" className="scroll-mt-26 bg-brand-500 md:scroll-mt-16">
      <div className={`${wrap} py-16 sm:py-24`}>
        <h2 className={h2}>Les marques qui nous accompagnent</h2>
        <p className="mt-4 max-w-[52ch] text-lg leading-8">Réseaux, cloud, sécurité, gestion de projet : vos IT Masterclass s’appuient sur les outils utilisés en entreprise.</p>
        {/* Nid d'abeilles : deux rangées de 4 décalées d'un demi-hexagone sur grand écran, deux colonnes sur téléphone. */}
        <ul className="mx-auto mt-12 flex max-w-[24rem] flex-wrap justify-center gap-2 sm:max-w-[38rem] sm:gap-3 lg:max-w-none lg:justify-start lg:gap-x-4 lg:gap-y-0 lg:[--w:calc((100%-3.5rem)/4.52)]">
          {PARTNERS.map((p, i) => (
            <li key={p.name} className={`group relative aspect-[.866] w-[calc(50%-.25rem)] sm:w-[calc(33.333%-.5rem)] lg:w-(--w) ${i > 3 ? "lg:-mt-12" : ""} ${i === 4 ? "lg:ml-[calc(var(--w)/2+.5rem)]" : ""}`}>
              <div className="flex h-full flex-col items-center justify-center bg-white px-2 text-center transition duration-300 [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)] group-hover:-translate-y-1.5">
                <span className="flex h-[48%] w-full items-center justify-center"><Image src={p.logo} alt={p.name} sizes="(min-width: 1024px) 180px, 140px" className={`h-auto ${p.size}`} /></span>
                <p className="mt-2 max-w-28 text-sm font-bold sm:max-w-none leading-tight sm:text-base">{p.field}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
