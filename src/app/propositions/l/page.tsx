import { ProAccueil } from "@/components/proposals/ProAccueil";
import { ProposalBar } from "@/components/proposals/ProposalBar";
import { SiteNav } from "@/components/SiteNav";

export default function PropositionL() {
  return <><ProposalBar current="l" /><div className="[&>header]:static"><SiteNav /></div><ProAccueil /></>;
}
