// Regras da gamificação: níveis, conquistas e desafio do dia. Funções puras.
import type { NodeKind, PracticeKind } from "@/content/types";
import { PRACTICE } from "@/content/practice";
import { LESSONS } from "@/content/lessons";
import type { ProgressState } from "./progress";

const LEVELS = ["Curioso", "Aprendiz", "Praticante", "Engenheiro de APIs", "Arquiteto de APIs", "Mestre de APIs"];

/** XP necessário para chegar ao nível n (n >= 1): 0, 60, 240, 540... */
export const xpForLevel = (n: number) => 60 * (n - 1) * (n - 1);

export interface LevelInfo {
  level: number;
  title: string;
  xp: number;
  from: number;
  to: number;
  pct: number;
}

export function levelInfo(xp: number): LevelInfo {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level++;
  const from = xpForLevel(level);
  const to = xpForLevel(level + 1);
  return { level, title: LEVELS[Math.min(level - 1, LEVELS.length - 1)], xp, from, to, pct: Math.round(((xp - from) / (to - from)) * 100) };
}

/** Data local no formato AAAA-MM-DD. */
export function today(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function yesterday(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return today(d);
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Desafio do dia: o mesmo exercício para todo mundo naquele dia. Vale XP em dobro. */
export function dailyId(date = today()): string {
  return PRACTICE[hash(date) % PRACTICE.length].id;
}

/** Embaralha de forma determinística (evita diferença entre servidor e navegador). */
export function shuffle<T>(arr: T[], seed: string): T[] {
  let s = hash(seed) || 1;
  const rnd = () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Embaralha garantindo que o resultado difere da ordem original (quando há mais de um item). */
export function shuffleDifferent<T>(arr: T[], seed: string): T[] {
  for (let k = 0; k < 8; k++) {
    const out = shuffle(arr, `${seed}:${k}`);
    if (arr.length < 2 || out.some((v, i) => v !== arr[i])) return out;
  }
  return [...arr].reverse();
}

export interface Badge {
  id: string;
  title: string;
  text: string;
  icon: NodeKind;
  test: (s: ProgressState) => boolean;
}

const kindOf = new Map(PRACTICE.map((p) => [p.id, p.kind] as const));
const doneOfKind = (s: ProgressState, k: PracticeKind) => Object.entries(s.practice).filter(([id, v]) => v.done && kindOf.get(id) === k).length;
const doneCount = (s: ProgressState) => Object.entries(s.practice).filter(([id, v]) => v.done && kindOf.has(id)).length;

export const BADGES: Badge[] = [
  { id: "primeiro-passo", title: "Primeiro passo", text: "Conclua o seu primeiro exercício.", icon: "key", test: (s) => doneCount(s) >= 1 },
  { id: "aquecimento", title: "Aquecimento", text: "Conclua 5 exercícios.", icon: "server", test: (s) => doneCount(s) >= 5 },
  { id: "maratonista", title: "Maratonista", text: "Conclua 15 exercícios.", icon: "queue", test: (s) => doneCount(s) >= 15 },
  { id: "impecavel", title: "Impecável", text: "Faça uma pontuação perfeita.", icon: "shield", test: (s) => s.game.perfect.length >= 1 },
  { id: "colecao-perfeita", title: "Coleção perfeita", text: "Faça 5 pontuações perfeitas.", icon: "auth", test: (s) => s.game.perfect.length >= 5 },
  { id: "sequencia-3", title: "Três dias seguidos", text: "Pratique em 3 dias seguidos.", icon: "cache", test: (s) => s.game.streak.count >= 3 },
  { id: "memoria", title: "Memória de elefante", text: "Conclua 2 baralhos de cartas.", icon: "doc", test: (s) => doneOfKind(s, "cards") >= 2 },
  { id: "relampago", title: "Relâmpago", text: "Conclua 2 rodadas relâmpago.", icon: "cache", test: (s) => doneOfKind(s, "speed") >= 2 },
  { id: "estudioso", title: "Estudioso", text: "Conclua 5 lições.", icon: "monitor", test: (s) => Object.values(s.lessons).filter((l) => l.done).length >= 5 },
  { id: "nivel-3", title: "Praticante", text: "Chegue ao nível 3.", icon: "lb", test: (s) => levelInfo(s.game.xp).level >= 3 },
];

export const earnedBadges = (s: ProgressState) => BADGES.filter((b) => b.test(s)).map((b) => b.id);
export const totalLessons = () => LESSONS.length;
