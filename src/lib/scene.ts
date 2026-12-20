import type { Flow, Lesson, Metric, SceneNode } from "@/content/types";

export interface ResolvedScene {
  nodes: SceneNode[];
  flows: Flow[];
  metrics: Metric[];
}

/** Aplica o patch do passo `index` sobre os nós base da lição. */
export function resolveScene(lesson: Lesson, index: number): ResolvedScene {
  const step = lesson.steps[Math.min(Math.max(index, 0), lesson.steps.length - 1)];
  const patch = step.scene;
  const nodes: SceneNode[] = [];
  for (const base of lesson.baseNodes) {
    const p = patch.nodes?.[base.id];
    if (p === null) continue;
    nodes.push(p ? { ...base, ...p } : base);
  }
  if (patch.add) nodes.push(...patch.add);
  const ids = new Set(nodes.map((n) => n.id));
  const flows = (patch.flows ?? []).filter((f) => ids.has(f.from) && ids.has(f.to));
  return { nodes, flows, metrics: patch.metrics ?? [] };
}
