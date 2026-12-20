// Monta o documento OpenAPI do exercício "Monte o contrato" a partir das decisões já tomadas.
import type { Contract, ContractDecision, ContractWhere } from "@/content/types";

export type Flat = ContractDecision & { stage: number };
export interface Block { id: string; where: ContractWhere; yaml: string; stage: number }
export interface Line { text: string; block: string | null }

export const flatten = (item: Contract): Flat[] => item.stages.flatMap((s, stage) => s.decisions.map((d) => ({ ...d, stage })));

/** Aplica as decisões (com as opções escolhidas) em ordem, trocando o trecho substituído. */
export function applyDecisions(picks: { d: Flat; yaml: string }[]): Block[] {
  const blocks: Block[] = [];
  for (const { d, yaml } of picks) {
    const at = d.replaces ? blocks.findIndex((b) => b.id === d.replaces) : -1;
    const next: Block = { id: d.id, where: d.where, yaml, stage: d.stage };
    if (at >= 0) blocks[at] = next;
    else blocks.push(next);
  }
  return blocks;
}

const ind = (yaml: string, n: number) => yaml.split("\n").map((l) => (l ? " ".repeat(n) + l : l));

export function render(header: string, blocks: Block[]): Line[] {
  const out: Line[] = header.split("\n").map((text) => ({ text, block: null }));
  const push = (lines: string[], block: string) => lines.forEach((text) => out.push({ text, block }));
  blocks.filter((b) => b.where === "top").forEach((b) => push(ind(b.yaml, 0), b.id));
  const paths = blocks.filter((b) => b.where === "paths");
  if (paths.length) {
    out.push({ text: "paths:", block: null });
    paths.forEach((b) => push(ind(b.yaml, 2), b.id));
  }
  const comps: [ContractWhere, string][] = [["schemas", "schemas"], ["parameters", "parameters"], ["responses", "responses"], ["securitySchemes", "securitySchemes"]];
  if (comps.some(([w]) => blocks.some((b) => b.where === w))) {
    out.push({ text: "components:", block: null });
    for (const [w, key] of comps) {
      const bs = blocks.filter((b) => b.where === w);
      if (!bs.length) continue;
      out.push({ text: `  ${key}:`, block: null });
      bs.forEach((b) => push(ind(b.yaml, 4), b.id));
    }
  }
  return out;
}

/** Documento final com todas as opções corretas (usado nas verificações). */
export function finalDoc(item: Contract): string {
  const flat = flatten(item);
  return render(item.header, applyDecisions(flat.map((d) => ({ d, yaml: d.options[0].yaml })))).map((l) => l.text).join("\n") + "\n";
}
