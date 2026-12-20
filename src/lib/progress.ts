"use client";

import { useSyncExternalStore } from "react";

export interface ProgressState {
  lessons: Record<string, { max: number; done: boolean }>;
  practice: Record<string, { done: boolean; score?: number; total?: number }>;
}

const KEY = "api-master:v1";
const EMPTY: ProgressState = { lessons: {}, practice: {} };
let cache: ProgressState | null = null;
const listeners = new Set<() => void>();

function read(): ProgressState {
  if (cache) return cache;
  let parsed: ProgressState | null = null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) parsed = JSON.parse(raw) as ProgressState;
  } catch {
    parsed = null;
  }
  cache = parsed && parsed.lessons && parsed.practice ? parsed : { lessons: {}, practice: {} };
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

export function markPractice(id: string, score?: number, total?: number) {
  const s = read();
  write({ ...s, practice: { ...s.practice, [id]: { done: true, score, total } } });
}

export function resetProgress() {
  write({ lessons: {}, practice: {} });
}
