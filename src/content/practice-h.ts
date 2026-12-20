import type { PracticeItem, Lesson, NodeKind, Story, SceneNode, Flow, Metric, Option, Question } from "./types";

export type Lv = Lesson["level"];
export const C = (id: string, title: string, blurb: string, lesson: string, level: Lv, cards: [string, string][]): PracticeItem => ({ kind: "cards", id, title, blurb, lesson, level, minutes: 4, cards: cards.map(([front, back]) => ({ front, back })) });
export const M = (id: string, title: string, blurb: string, lesson: string, level: Lv, pairs: [string, string][]): PracticeItem => ({ kind: "match", id, title, blurb, lesson, level, minutes: 3, pairs: pairs.map(([left, right]) => ({ left, right })) });
export const O = (id: string, title: string, blurb: string, lesson: string, level: Lv, situation: string, steps: [string, string][]): PracticeItem => ({ kind: "order", id, title, blurb, lesson, level, minutes: 4, situation, steps: steps.map(([text, why]) => ({ text, why })) });
export const S = (id: string, title: string, blurb: string, lesson: string, level: Lv, situation: string, buckets: string[], items: [string, number, string][]): PracticeItem => ({ kind: "sort", id, title, blurb, lesson, level, minutes: 4, situation, buckets, items: items.map(([text, bucket, why]) => ({ text, bucket, why })) });
export const Q = (id: string, title: string, blurb: string, lesson: string, level: Lv, seconds: number, qs: [string, string[], number, string][]): PracticeItem => ({ kind: "speed", id, title, blurb, lesson, level, minutes: 3, secondsPerQuestion: seconds, questions: qs.map(([q, options, answer, why], i) => {
    // Gira as opções para a resposta certa não ficar sempre na mesma posição.
    const n = options.length;
    const r = (i * 3 + 1) % n;
    return { q, options: options.map((_, j) => options[(j + r) % n]), answer: (answer - r + n) % n, why };
  }) });
/** Caça ao bug: as linhas com problema são achadas pelo trecho de texto, para não depender de contagem manual. */
export const B = (id: string, title: string, blurb: string, lesson: string, level: Lv, situation: string, language: string, code: string[], bugs: [string, string][]): PracticeItem => {
  const idx = bugs.map(([sub]) => {
    const hits = code.map((l, i) => (l.includes(sub) ? i : -1)).filter((i) => i >= 0);
    if (hits.length !== 1) throw new Error(`bug ${id}: "${sub}" casa com ${hits.length} linhas`);
    return hits[0];
  });
  return { kind: "bug", id, title, blurb, lesson, level, minutes: 5, situation, language, code, bugs: idx, explain: Object.fromEntries(idx.map((i, k) => [i, bugs[k][1]])) };
};
export const Z = (id: string, title: string, blurb: string, lesson: string, level: Lv, situation: string, language: string, template: string[], answers: string[], distractors: string[], why: string[]): PracticeItem => ({ kind: "cloze", id, title, blurb, lesson, level, minutes: 4, situation, language, template, answers, distractors, why });
export const R = (id: string, title: string, blurb: string, lesson: string, level: Lv, situation: string, goal: string, fields: { label: string; options: string[] }[], correct: number[], replies: [[number, number][], number, string][], fallback: [number, string], success: [number, string]): PracticeItem => ({
  kind: "request", id, title, blurb, lesson, level, minutes: 4, situation, goal, fields, correct,
  replies: replies.map(([when, status, text]) => ({ when, status, text })),
  fallback: { status: fallback[0], text: fallback[1] },
  success: { status: success[0], text: success[1] },
});
/** Duelo: cada rodada traz a defesa certa e as erradas (a ordem é embaralhada na tela). */
export const D = (id: string, title: string, blurb: string, lesson: string, level: Lv, situation: string, rounds: [string, string, string, [string, string][]][]): PracticeItem => ({
  kind: "duel", id, title, blurb, lesson, level, minutes: 5, situation, hp: 3,
  rounds: rounds.map(([attack, ok, okWhy, wrong]) => ({ attack, options: [{ label: ok, holds: true, why: okWhy }, ...wrong.map(([label, why]) => ({ label, holds: false, why }))] })),
});
export const A = (id: string, title: string, blurb: string, lesson: string, level: Lv, situation: string, metrics: [string, string, number, number, "max" | "min"][], parts: [string, string, NodeKind, number[]][]): PracticeItem => ({
  kind: "arch", id, title, blurb, lesson, level, minutes: 5, situation,
  metrics: metrics.map(([label, unit, base, target, dir]) => ({ label, unit, base, target, dir })),
  parts: parts.map(([label, hint, icon, effects]) => ({ label, hint, icon, effects })),
});
/** Debug de log: a linha culpada é achada pelo trecho de texto. A resposta certa vem primeiro (a tela embaralha). */
export const L = (id: string, title: string, blurb: string, lesson: string, level: Lv, situation: string, lines: string[], culprit: string, question: string, options: string[], why: string): PracticeItem => {
  const hits = lines.map((l, i) => (l.includes(culprit) ? i : -1)).filter((i) => i >= 0);
  if (hits.length !== 1) throw new Error(`log ${id}: "${culprit}" casa com ${hits.length} linhas`);
  return { kind: "log", id, title, blurb, lesson, level, minutes: 4, situation, lines, culprit: hits[0], question, options, answer: 0, why };
};
/** Termo: A–Z sem acento. */
export const W = (id: string, title: string, lesson: string, level: Lv, answer: string, clues: [string, string, string], why: string, display?: string): PracticeItem => ({ kind: "term", id, title, blurb: "Adivinhe o termo em seis tentativas, com uma dica nova a cada erro.", lesson, level, minutes: 3, situation: "Descubra o termo técnico. As letras certas ficam verdes e as que existem em outro lugar ficam laranja.", answer, display, clues, why });
export const MEM = (id: string, title: string, lesson: string, level: Lv, pairs: [string, string][]): PracticeItem => ({ kind: "memory", id, title, blurb: "Vire as cartas e junte cada termo à sua definição.", lesson, level, minutes: 3, pairs: pairs.map(([a, b]) => ({ a, b })) });
export const DET = (id: string, title: string, lesson: string, level: Lv, situation: string, clues: [string, string, boolean][], question: string, options: string[], why: string): PracticeItem => ({
  kind: "detective", id, title, blurb: "Abra até três pistas, descarte o que não importa e aponte a causa.", lesson, level, minutes: 4, situation, budget: 3,
  clues: clues.map(([label, text, relevant]) => ({ label, text, relevant })), question, options, answer: 0, why,
});
export const PA = (id: string, title: string, blurb: string, lesson: string, level: Lv, situation: string, language: string, code: string[], fixes: [string, string, string[], string, string][]): PracticeItem => ({
  kind: "patch", id, title, blurb, lesson, level, minutes: 5, situation, language, code,
  fixes: fixes.map(([sub, question, options, fixed, why]) => {
    const hits = code.map((l, i) => (l.includes(sub) ? i : -1)).filter((i) => i >= 0);
    if (hits.length !== 1) throw new Error(`patch ${id}: "${sub}" casa com ${hits.length} linhas`);
    return { line: hits[0], question, options, answer: 0, fixed, why };
  }),
});
type Tree = { t: string; c?: [string, Tree][]; e?: "good" | "ok" | "bad"; l?: string };

export const ST = (id: string, title: string, blurb: string, lesson: string, level: Lv, intro: string, tree: Tree): PracticeItem => {
  const nodes: Story["nodes"] = {};
  let n = 0;
  const build = (x: Tree): string => {
    const key = `n${n++}`;
    nodes[key] = { text: x.t, end: x.e, lesson: x.l, choices: undefined };
    if (x.c) nodes[key].choices = x.c.map(([label, sub]) => ({ label, next: build(sub) }));
    return key;
  };
  const start = build(tree);
  return { kind: "story", id, title, blurb, lesson, level, minutes: 4, intro, start, nodes };
};
export const G = (t: string, l: string): Tree => ({ t, e: "good", l });
export const K = (t: string, l: string): Tree => ({ t, e: "ok", l });
export const B2 = (t: string, l: string): Tree => ({ t, e: "bad", l });
