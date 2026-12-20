"use client";

import { useSyncExternalStore } from "react";
import { dailyId, earnedBadges, levelInfo, today, yesterday } from "./game";

export interface GameState {
  xp: number;
  /** Melhor XP já ganho por exercício (jogar de novo só paga a diferença). */
  best: Record<string, number>;
  /** Exercícios concluídos com pontuação perfeita. */
  perfect: string[];
  /** Conquistas que o usuário já viu. */
  seenBadges: string[];
  streak: { last: string; count: number };
  /** Data em que o desafio do dia foi concluído. */
  dailyDone: string;
}

export interface ProgressState {
  lessons: Record<string, { max: number; done: boolean }>;
  practice: Record<string, { done: boolean; score?: number; total?: number }>;
  game: GameState;
}

const KEY = "api-master:v1";
const DEFAULT_GAME: GameState = { xp: 0, best: {}, perfect: [], seenBadges: [], streak: { last: "", count: 0 }, dailyDone: "" };
const EMPTY: ProgressState = { lessons: {}, practice: {}, game: DEFAULT_GAME };
let cache: ProgressState | null = null;
const listeners = new Set<() => void>();

function read(): ProgressState {
  if (cache) return cache;
  let parsed: Partial<ProgressState> | null = null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) parsed = JSON.parse(raw) as Partial<ProgressState>;
  } catch {
    parsed = null;
  }
  cache = {
    lessons: parsed?.lessons ?? {},
    practice: parsed?.practice ?? {},
    game: { ...DEFAULT_GAME, ...(parsed?.game ?? {}), streak: { ...DEFAULT_GAME.streak, ...(parsed?.game?.streak ?? {}) } },
  };
  return cache;
}

function write(next: ProgressState) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* armazenamento indisponível: o progresso fica só em memória */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function markLessonStep(slug: string, step: number, total: number) {
  const s = read();
  const prev = s.lessons[slug] ?? { max: 0, done: false };
  const max = Math.max(prev.max, step);
  const done = prev.done || step >= total - 1;
  if (max === prev.max && done === prev.done) return;
  write({ ...s, lessons: { ...s.lessons, [slug]: { max, done } } });
}

export interface AwardResult {
  /** XP novo creditado agora (já com o bônus do desafio do dia). */
  gained: number;
  bonus: boolean;
  level: number;
  leveledUp: boolean;
  title: string;
}

/**
 * Marca o exercício como concluído e credita XP.
 * Jogar de novo só paga a diferença para o melhor resultado anterior; atualiza a sequência de dias.
 */
export function markPractice(id: string, score?: number, total?: number, xp = 0, perfect = false): AwardResult {
  const s = read();
  const g = s.game;
  const day = today();
  const bonus = id === dailyId(day) && g.dailyDone !== day;
  const earned = bonus ? xp * 2 : xp;
  const gained = Math.max(0, earned - (g.best[id] ?? 0));
  const before = levelInfo(g.xp).level;
  const streak = g.streak.last === day ? g.streak : { last: day, count: g.streak.last === yesterday() ? g.streak.count + 1 : 1 };
  const game: GameState = {
    ...g,
    xp: g.xp + gained,
    best: { ...g.best, [id]: Math.max(g.best[id] ?? 0, earned) },
    perfect: perfect && !g.perfect.includes(id) ? [...g.perfect, id] : g.perfect,
    streak,
    dailyDone: bonus ? day : g.dailyDone,
  };
  const prev = s.practice[id];
  const keepBetter = prev?.done && (prev.score ?? 0) > (score ?? 0);
  write({ ...s, practice: { ...s.practice, [id]: keepBetter ? prev : { done: true, score, total } }, game });
  const after = levelInfo(game.xp);
  return { gained, bonus, level: after.level, leveledUp: after.level > before, title: after.title };
}

/** Marca as conquistas atuais como vistas (depois de mostrar o aviso). */
export function markBadgesSeen() {
  const s = read();
  const earned = earnedBadges(s);
  if (earned.every((b) => s.game.seenBadges.includes(b))) return;
  write({ ...s, game: { ...s.game, seenBadges: Array.from(new Set([...s.game.seenBadges, ...earned])) } });
}

export function resetProgress() {
  write({ lessons: {}, practice: {}, game: DEFAULT_GAME });
}
