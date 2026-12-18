import Image, { type StaticImageData } from "next/image";
import { wrap } from "@/components/PublicPage";
import cisco from "../../../public/partenaires/cisco.png";
import fortinet from "../../../public/partenaires/fortinet.png";
import hpe from "../../../public/partenaires/hpe.png";
import huawei from "../../../public/partenaires/huawei.png";
import lenovo from "../../../public/partenaires/lenovo.png";
import microsoft from "../../../public/partenaires/microsoft.png";
import odoo from "../../../public/partenaires/odoo.png";
import pmp from "../../../public/partenaires/pmp.png";

export const PARTNERS: [string, StaticImageData, string][] = [["Cisco", cisco, "h-12"], ["Microsoft", microsoft, "h-9"], ["Huawei", huawei, "h-14"], ["Hewlett Packard Enterprise", hpe, "h-12"], ["Lenovo", lenovo, "h-7"], ["Fortinet", fortinet, "h-8"], ["Odoo", odoo, "h-7"], ["PMP", pmp, "h-14"]];

// Bande de logos sur une ligne (deux sur téléphone), partagée par les propositions K et L.
export function PartnerLogos({ moving = false }: { moving?: boolean }) {
  // `moving` : les logos défilent sans fin (la liste est doublée, la copie est ignorée des lecteurs d'écran).
  if (moving) return (
    <section aria-label="Nos partenaires" className="overflow-hidden bg-white py-9">
      <div className="live-logos">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1} className="flex min-w-[100vw] shrink-0 items-center justify-around gap-16 pr-16 sm:gap-24 sm:pr-24">
            {PARTNERS.map(([name, logo, height]) => <li key={name} className="shrink-0"><Image src={logo} alt={copy ? "" : name} sizes="160px" className={`w-auto max-w-none object-contain ${height}`} /></li>)}
          </ul>
        ))}
      </div>
    </section>
  );
  return (
    <section aria-label="Nos partenaires" className="border-b border-brand-100 bg-white">
      <ul className={`${wrap} grid grid-cols-4 place-items-center gap-x-5 gap-y-7 py-8 lg:grid-cols-8`}>
        {PARTNERS.map(([name, logo, height]) => <li key={name}><Image src={logo} alt={name} sizes="130px" className={`w-auto max-w-full object-contain ${height}`} /></li>)}
      </ul>
    </section>
  );
}
