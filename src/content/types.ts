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

export type PracticeItem = Incident | WeakPoint | Quiz | Flashcards | Match | Order | Sort | Speed;
export type PracticeKind = PracticeItem["kind"];

export interface CheatCard {
  id: string;
  title: string;
  topic: string;
  rows: { k: string; v: string }[];
  note?: string;
}
