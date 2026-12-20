import type { Metadata } from "next";
import { PRACTICE } from "@/content/practice";
import { LESSONS } from "@/content/lessons";
import { PracticeCard, PracticeCount } from "@/components/Cards";

export const metadata: Metadata = { title: "Praticar" };

const GROUPS = [
  { kind: "incident", title: "Resolva o incidente", text: "Algo está pegando fogo. Escolha uma correção e veja o que ela faz com o sistema." },
  { kind: "weak", title: "Ache o ponto fraco", text: "O diagrama é a pergunta: clique nas partes que cedem primeiro." },
  { kind: "quiz", title: "Verificação rápida", text: "Perguntas por módulo, com o motivo de cada resposta." },
] as const;

export default function PracticePage() {
  return (
    <div className="page">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "flex-start" }}>
        <div>
          <h1>Coloque em prática</h1>
          <p className="lede">Exercícios curtos, de poucos minutos, sobre os mesmos diagramas das lições. Seu progresso fica salvo neste navegador.</p>
        </div>
        <PracticeCount total={PRACTICE.length} />
      </div>
      {GROUPS.map((g) => (
        <section className="group" key={g.kind}>
          <h2>{g.title}</h2>
          <p>{g.text}</p>
          <div className="cards">
            {PRACTICE.filter((p) => p.kind === g.kind).map((p) => (
              <PracticeCard key={p.id} kind={p.kind} id={p.id} title={p.title} blurb={p.blurb} level={p.level} minutes={p.minutes} lessonTitle={LESSONS.find((l) => l.slug === p.lesson)?.title ?? ""} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
