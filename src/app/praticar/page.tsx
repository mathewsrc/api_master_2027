import type { Metadata } from "next";
import { PRACTICE } from "@/content/practice";
import { LESSONS } from "@/content/lessons";
import GamePanel from "@/components/GamePanel";
import { PracticeCount } from "@/components/Cards";
import PracticeTabs, { type PracticeGroup } from "@/components/PracticeTabs";

export const metadata: Metadata = { title: "Praticar" };

const GROUPS: PracticeGroup[] = [
  { kind: "incident", label: "Incidentes", icon: "monitor", title: "Resolva o incidente", text: "Algo está pegando fogo. Escolha uma correção e veja o que ela faz com o sistema." },
  { kind: "weak", label: "Ponto fraco", icon: "shield", title: "Ache o ponto fraco", text: "O diagrama é a pergunta: clique nas partes que cedem primeiro." },
  { kind: "story", label: "Aventura", icon: "user", title: "Aventuras", text: "Histórias em que cada decisão tem consequência. Há finais bons, medianos e ruins." },
  { kind: "contract", label: "Monte o contrato", icon: "doc", title: "Monte o contrato", text: "Receba um contexto de negócio e escreva o OpenAPI certo. A cada etapa chegam requisitos novos e o contrato evolui." },
  { kind: "patch", label: "Conserte o código", icon: "bot", title: "Conserte o código", text: "Para cada linha problemática, escolha a correção certa e veja o código melhorar." },
  { kind: "detective", label: "Detetive", icon: "monitor", title: "Detetive de incidentes", text: "Você tem poucas pistas. Escolha bem o que abrir e aponte a causa." },
  { kind: "term", label: "Decifre o termo", icon: "key", title: "Decifre o termo", text: "Adivinhe a palavra em seis tentativas, com dicas que aparecem a cada erro." },
  { kind: "memory", label: "Memória", icon: "cache", title: "Jogo da memória", text: "Vire as cartas e junte cada termo à sua definição." },
  { kind: "bug", label: "Caça ao bug", icon: "bot", title: "Caça ao bug", text: "Leia o trecho de código ou de spec e clique nas linhas vulneráveis." },
  { kind: "duel", label: "Atacante x defensor", icon: "attacker", title: "Atacante x defensor", text: "Um ataque por rodada. Escolha a defesa que segura, ou a API perde integridade." },
  { kind: "request", label: "Requisição", icon: "client", title: "Monte a requisição", text: "Escolha método, headers e token e veja o que a API responde." },
  { kind: "cloze", label: "Lacunas", icon: "doc", title: "Complete a lacuna", text: "Preencha os buracos de um comando, header ou spec com as peças certas." },
  { kind: "arch", label: "Arquitetura", icon: "gateway", title: "Monte a arquitetura", text: "Ligue componentes e acompanhe as métricas até bater as metas." },
  { kind: "log", label: "Debug de log", icon: "monitor", title: "Debug de log", text: "Ache a linha culpada no log e diga qual é a causa." },
  { kind: "speed", label: "Relâmpago", icon: "cache", title: "Rodada relâmpago", text: "Perguntas com cronômetro. Rapidez e combos rendem pontos extras." },
  { kind: "order", label: "Ordenar", icon: "queue", title: "Coloque na ordem", text: "Monte fluxos e procedimentos na sequência correta." },
  { kind: "sort", label: "Triagem", icon: "lb", title: "Triagem", text: "Uma carta por vez: decida em qual categoria ela entra." },
  { kind: "match", label: "Pareamento", icon: "key", title: "Pareamento", text: "Ligue cada conceito ao seu par." },
  { kind: "cards", label: "Cartas", icon: "doc", title: "Cartas de memorização", text: "Vire, lembre e marque o que já sabe. O baralho volta com o que faltou." },
  { kind: "quiz", label: "Questionários", icon: "auth", title: "Verificação rápida", text: "Perguntas por módulo, com o motivo de cada resposta." },
];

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
      <GamePanel />
      <PracticeTabs
        groups={GROUPS}
        items={PRACTICE.map((p) => ({ id: p.id, kind: p.kind, title: p.title, blurb: p.blurb, level: p.level, minutes: p.minutes, lessonTitle: LESSONS.find((l) => l.slug === p.lesson)?.title ?? "" }))}
      />
    </div>
  );
}
