import type { PracticeItem, Lesson, SceneNode, Flow, Metric, NodeKind, Tone } from "./types";

type Lv = Lesson["level"];
export const nd = (id: string, kind: NodeKind, label: string, x: number, y: number, badge?: string, tone?: Tone, load?: number): SceneNode => ({ id, kind, label, x, y, badge, tone, load });

export type Op = [string, "good" | "ok" | "bad", string, Metric[]];
export const INC = (id: string, title: string, blurb: string, lesson: string, level: Lv, situation: string, baseNodes: SceneNode[], flows: Flow[], metrics: Metric[], options: Op[]): PracticeItem => ({
  kind: "incident", id, title, blurb, lesson, level, minutes: 3, situation, baseNodes, flows, metrics,
  options: options.map(([label, verdict, outcome, mm]) => ({ label, verdict, outcome, metrics: mm })),
});
export const WK = (id: string, title: string, blurb: string, lesson: string, level: Lv, situation: string, nodes: SceneNode[], flows: Flow[], answers: string[], explain: Record<string, string>): PracticeItem => ({
  kind: "weak", id, title, blurb, lesson, level, minutes: 2, situation, nodes, flows, answers, explain,
});
export const QZ = (id: string, title: string, blurb: string, lesson: string, level: Lv, qs: [string, string[], number, string][]): PracticeItem => ({
  kind: "quiz", id, title, blurb, lesson, level, minutes: 4, questions: qs.map(([q, options, answer, why], i) => {
    const n = options.length;
    const r = (i * 3 + 1) % n;
    return { q, options: options.map((_, j) => options[(j + r) % n]), answer: (answer - r + n) % n, why };
  }),
});
