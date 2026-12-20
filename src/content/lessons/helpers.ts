import type { Flow, FlowTone, Metric, Tone } from "../types";

/** Atalho para métricas. */
export const m = (label: string, value: string, tone?: Tone): Metric => ({ label, value, tone });

/** Atalho para fluxos. */
export const f = (from: string, to: string, label?: string, tone?: FlowTone, count?: number): Flow => ({ from, to, label, tone, count });

/** Linha sem pacotes animados. */
export const line = (from: string, to: string, tone?: FlowTone): Flow => ({ from, to, tone, still: true });
