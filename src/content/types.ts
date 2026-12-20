// Modelo de dados das lições. Uma lição é uma sequência de passos; cada passo
// descreve um texto e uma "cena" (nós, fluxos animados e métricas).

export type NodeKind =
  | "user"
  | "client"
  | "browser"
  | "server"
  | "service"
  | "db"
  | "cache"
  | "lb"
  | "gateway"
  | "queue"
  | "auth"
  | "cdn"
  | "attacker"
  | "monitor"
  | "doc"
  | "shield"
  | "key"
  | "bot";

export type Tone = "ok" | "warn" | "bad" | "dim" | "info";

export interface SceneNode {
  id: string;
  kind: NodeKind;
  label: string;
  /** Coordenadas no viewBox 800 x 440. */
  x: number;
  y: number;
  /** Texto curto abaixo do rótulo (ex.: "99%"). */
  badge?: string;
  tone?: Tone;
  /** Barra de carga de 0 a 100. */
  load?: number;
}

export type FlowTone = "req" | "res" | "ok" | "bad" | "low";

export interface Flow {
  from: string;
  to: string;
  label?: string;
  tone?: FlowTone;
  /** Quantidade de pacotes animados (1 a 4). */
  count?: number;
  /** Mostra apenas a linha, sem pacotes. */
  still?: boolean;
  /** Posição do rótulo ao longo do fluxo, de 0 a 1 (padrão 0,5). */
  at?: number;
}

export interface Metric {
  label: string;
  value: string;
  tone?: Tone;
}

export interface ScenePatch {
  /** Atualiza (objeto parcial) ou esconde (null) nós da cena base. */
  nodes?: Record<string, Partial<Omit<SceneNode, "id">> | null>;
  /** Nós novos só neste passo. */
  add?: SceneNode[];
  flows?: Flow[];
  metrics?: Metric[];
}

export type StepTag = "problema" | "ideia" | "solução" | "caso" | "resumo";

export interface Step {
  title: string;
  /** Nome curto na linha do tempo (até ~14 caracteres). */
  short: string;
  tag: StepTag;
  body: string[];
  idea?: string;
  watch?: string;
  scene: ScenePatch;
}

export interface Lesson {
  slug: string;
  module: string;
  title: string;
  summary: string;
  level: "Iniciante" | "Intermediário" | "Avançado";
  minutes: number;
  learn: string[];
  baseNodes: SceneNode[];
  steps: Step[];
  keywords: string[];
}

export interface Module {
  id: string;
  /** Ícone animado usado na trilha e nos cartões. */
  icon: NodeKind;
  number: string;
  title: string;
  color: string;
}

/* ---------- Praticar ---------- */

export interface Option {
  label: string;
  verdict: "good" | "ok" | "bad";
  outcome: string;
  metrics?: Metric[];
}

export interface Incident {
  kind: "incident";
  id: string;
  title: string;
  blurb: string;
  lesson: string;
  level: Lesson["level"];
  minutes: number;
  situation: string;
  baseNodes: SceneNode[];
  flows: Flow[];
  metrics: Metric[];
  options: Option[];
}

export interface WeakPoint {
  kind: "weak";
  id: string;
  title: string;
  blurb: string;
  lesson: string;
  level: Lesson["level"];
  minutes: number;
  situation: string;
  nodes: SceneNode[];
  flows: Flow[];
  /** ids dos nós que são a resposta certa. */
  answers: string[];
  explain: Record<string, string>;
}

export interface Question {
  q: string;
  options: string[];
  answer: number;
  why: string;
}

export interface Quiz {
  kind: "quiz";
  id: string;
  title: string;
  blurb: string;
  lesson: string;
  level: Lesson["level"];
  minutes: number;
  questions: Question[];
}

/** Cartas de memorização: vire, diga se sabia, repita as que faltam. */
export interface Flashcards {
  kind: "cards";
  id: string;
  title: string;
  blurb: string;
  lesson: string;
  level: Lesson["level"];
  minutes: number;
  cards: { front: string; back: string }[];
}

/** Pareamento: ligue cada termo à sua definição. */
export interface Match {
  kind: "match";
  id: string;
  title: string;
  blurb: string;
  lesson: string;
  level: Lesson["level"];
  minutes: number;
  pairs: { left: string; right: string }[];
}

/** Ordenar: monte a sequência correta (o array `steps` já está na ordem certa). */
export interface Order {
  kind: "order";
  id: string;
  title: string;
  blurb: string;
  lesson: string;
  level: Lesson["level"];
  minutes: number;
  situation: string;
  steps: { text: string; why: string }[];
}

/** Triagem: uma carta por vez, escolha a caixa certa. */
export interface Sort {
  kind: "sort";
  id: string;
  title: string;
  blurb: string;
  lesson: string;
  level: Lesson["level"];
  minutes: number;
  situation: string;
  buckets: string[];
  items: { text: string; bucket: number; why: string }[];
}

/** Rodada relâmpago: perguntas com tempo, combo e pontos por rapidez. */
export interface Speed {
  kind: "speed";
  id: string;
  title: string;
  blurb: string;
  lesson: string;
  level: Lesson["level"];
  minutes: number;
  secondsPerQuestion: number;
  questions: Question[];
}

interface GameBase {
  id: string;
  title: string;
  blurb: string;
  lesson: string;
  level: Lesson["level"];
  minutes: number;
}

/** Caça ao bug: clique nas linhas vulneráveis de um trecho de código ou de spec. */
export interface Bug extends GameBase {
  kind: "bug";
  situation: string;
  language: string;
  code: string[];
  /** Índices (base 0) das linhas com problema. */
  bugs: number[];
  explain: Record<number, string>;
}

/** Complete a lacuna: preencha os espaços [[0]], [[1]]... com as peças do banco. */
export interface Cloze extends GameBase {
  kind: "cloze";
  situation: string;
  language: string;
  template: string[];
  answers: string[];
  /** Peças erradas extras. */
  distractors: string[];
  why: string[];
}

/** Monte a requisição: escolha cada campo e veja o que a API responde. */
export interface RequestSim extends GameBase {
  kind: "request";
  situation: string;
  goal: string;
  fields: { label: string; options: string[] }[];
  correct: number[];
  /** A primeira regra cujas condições [campo, opção] todas coincidirem define a resposta. */
  replies: { when: [number, number][]; status: number; text: string }[];
  fallback: { status: number; text: string };
  success: { status: number; text: string };
}

/** Atacante x defensor: em cada rodada, escolha uma defesa que segure o ataque. */
export interface Duel extends GameBase {
  kind: "duel";
  situation: string;
  hp: number;
  rounds: { attack: string; options: { label: string; holds: boolean; why: string }[] }[];
}

/** Monte a arquitetura: ligue componentes e acompanhe as métricas até atingir as metas. */
export interface Arch extends GameBase {
  kind: "arch";
  situation: string;
  /** "max": o valor deve ficar no máximo na meta. "min": no mínimo na meta. */
  metrics: { label: string; unit: string; base: number; target: number; dir: "max" | "min" }[];
  parts: { label: string; hint: string; icon: NodeKind; effects: number[] }[];
}

/** Debug de log: ache a linha culpada e diga qual é a causa. */
export interface LogHunt extends GameBase {
  kind: "log";
  situation: string;
  lines: string[];
  culprit: number;
  question: string;
  options: string[];
  answer: number;
  why: string;
}

/** Aventura: história ramificada. Cada decisão leva a uma consequência e há finais bons, medianos e ruins. */
export interface Story extends GameBase {
  kind: "story";
  intro: string;
  start: string;
  nodes: Record<string, { text: string; choices?: { label: string; next: string }[]; end?: "good" | "ok" | "bad"; lesson?: string }>;
}

/** Conserte o código: para cada linha problemática, escolha a correção certa. */
export interface Patch extends GameBase {
  kind: "patch";
  situation: string;
  language: string;
  code: string[];
  fixes: { line: number; question: string; options: string[]; answer: number; fixed: string; why: string }[];
}

/** Decifre o termo: adivinhe a palavra com dicas, no estilo Wordle. */
export interface Term extends GameBase {
  kind: "term";
  situation: string;
  /** Só letras de A a Z, sem acento. */
  answer: string;
  /** Como mostrar a resposta com acento, se precisar. */
  display?: string;
  clues: string[];
  why: string;
}

/** Investigação: abra um número limitado de pistas e aponte a causa. */
export interface Detective extends GameBase {
  kind: "detective";
  situation: string;
  budget: number;
  clues: { label: string; text: string; relevant: boolean }[];
  question: string;
  options: string[];
  answer: number;
  why: string;
}

/** Jogo da memória: encontre os pares escondidos. */
export interface Memory extends GameBase {
  kind: "memory";
  pairs: { a: string; b: string }[];
}

/** Onde cada trecho entra no documento OpenAPI. */
export type ContractWhere = "top" | "paths" | "schemas" | "parameters" | "responses" | "securitySchemes";

export interface ContractDecision {
  id: string;
  where: ContractWhere;
  /** Id de uma decisão anterior cujo trecho este substitui (o contrato evolui). */
  replaces?: string;
  question: string;
  /** A primeira opção é a correta (a tela embaralha). */
  options: { yaml: string; why: string }[];
}

/** Contrato evolutivo: a cada etapa chegam requisitos novos e o OpenAPI cresce com as escolhas certas. */
export interface Contract extends GameBase {
  kind: "contract";
  context: string;
  /** Linhas iniciais do documento (openapi, info, servers). */
  header: string;
  stages: { label: string; requirements: string[]; decisions: ContractDecision[] }[];
}

export type PracticeItem = Incident | WeakPoint | Quiz | Flashcards | Match | Order | Sort | Speed | Bug | Cloze | RequestSim | Duel | Arch | LogHunt | Story | Patch | Term | Detective | Memory | Contract;
export type PracticeKind = PracticeItem["kind"];

export interface CheatCard {
  id: string;
  title: string;
  topic: string;
  rows: { k: string; v: string }[];
  note?: string;
}
