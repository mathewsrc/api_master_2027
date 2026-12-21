import type { Metadata } from "next";
import GlossaryList from "@/components/GlossaryList";

export const metadata: Metadata = { title: "Glossário", description: "O que significa cada termo técnico do curso, em palavras simples." };

export default function GlossaryPage() {
  return (
    <div className="page">
      <h1>Glossário</h1>
      <p className="lede">O que significa cada termo técnico do curso, em palavras simples. Nas lições, toque em um termo sublinhado para ver a definição na hora.</p>
      <GlossaryList />
    </div>
  );
}
