import { HomeCubes } from "@/components/HomeCubes";
import { ProposalBar } from "@/components/proposals/ProposalBar";

// Proposition A — « Ciel de cubes », retenue et installée sur la page d'accueil.
export default function PropositionA() {
  return <><ProposalBar current="a" /><HomeCubes /></>;
}
