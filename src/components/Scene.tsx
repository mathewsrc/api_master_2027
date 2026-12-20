"use client";

import { useEffect, useRef } from "react";
import type { Flow, FlowTone, SceneNode } from "@/content/types";
import { Icon } from "./Glyph";

const W = 164;
const H = 78;
const CH_LABEL = 13.5 * 0.56; // largura média de um caractere do rótulo
const CH_MONO = 6.4;

/** Quebra o texto em linhas de até `max` caracteres (quebra palavras muito longas e corta com reticências). */
function wrap(text: string, max: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  const push = () => {
    if (cur) lines.push(cur);
    cur = "";
  };
  for (let w of words) {
    while (w.length > max) {
      if (cur) push();
      lines.push(w.slice(0, max));
      w = w.slice(max);
    }
    if (!cur) cur = w;
    else if ((cur + " " + w).length <= max) cur += " " + w;
    else {
      push();
      cur = w;
    }
  }
  push();
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1].slice(0, Math.max(1, max - 1)) + "…";
    return kept;
  }
  return lines;
}

const FLOW_COLOR: Record<FlowTone, string> = {
  req: "var(--flow-req)",
  res: "var(--flow-res)",
  ok: "var(--good)",
  bad: "var(--bad)",
  low: "var(--warn)",
};

/** Ponto onde a reta centro-a-centro sai da borda do cartão. */
function edgePoint(a: SceneNode, b: SceneNode, pad = 4) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (dx === 0 && dy === 0) return { x: a.x, y: a.y };
  const tx = dx === 0 ? Infinity : (W / 2 + pad) / Math.abs(dx);
  const ty = dy === 0 ? Infinity : (H / 2 + pad) / Math.abs(dy);
  const t = Math.min(tx, ty);
  return { x: a.x + dx * t, y: a.y + dy * t };
}

function NodeText({ label, badge, hasLoad }: { label: string; badge?: string; hasLoad: boolean }) {
  const x = -W / 2 + 46;
  const avail = W - 46 - 8;
  const labelLines = wrap(label, Math.floor(avail / CH_LABEL), 2);
  const badgeLines = badge ? wrap(badge, Math.floor(avail / CH_MONO), 2) : [];
  const total = labelLines.length * 15 + badgeLines.length * 13;
  const top = -total / 2 - (hasLoad ? 5 : 0);
  return (
    <g>
      {labelLines.map((l, i) => (
        <text key={`l${i}`} x={x} y={top + 12 + i * 15} className="node-label">
          {l}
        </text>
      ))}
      {badgeLines.map((l, i) => (
        <text key={`b${i}`} x={x} y={top + labelLines.length * 15 + 11 + i * 13} className="node-badge">
          {l}
        </text>
      ))}
    </g>
  );
}

interface SceneProps {
  nodes: SceneNode[];
  flows: Flow[];
  /** Muda a cada passo, para reiniciar as animações. */
  stepKey: string | number;
  paused?: boolean;
  /** Modo exercício: nós clicáveis. */
  onNodeClick?: (id: string) => void;
  selected?: string[];
  marked?: Record<string, "good" | "bad">;
}

export default function Scene({ nodes, flows, stepKey, paused, onNodeClick, selected, marked }: SceneProps) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || typeof svg.pauseAnimations !== "function") return;
    const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || reduce) svg.pauseAnimations();
    else svg.unpauseAnimations();
  }, [paused, stepKey, nodes, flows]);

  const byId = new Map(nodes.map((n) => [n.id, n]));

  return (
    <svg ref={ref} className="scene" viewBox="0 0 800 440" role="img" aria-label="Diagrama animado da lição">
      <defs>
        <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0V32" fill="none" stroke="var(--grid)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="800" height="440" fill="url(#grid)" />

      <g key={`flows-${stepKey}`}>
        {flows.map((f, i) => {
          const a = byId.get(f.from)!;
          const b = byId.get(f.to)!;
          // Fluxos entre o mesmo par de nós ocupam "faixas" paralelas para não se sobrepor.
          const pairKey = (x: string, y: string) => (x < y ? `${x}|${y}` : `${y}|${x}`);
          const same = flows.map((g, gi) => ({ g, gi })).filter(({ g }) => pairKey(g.from, g.to) === pairKey(f.from, f.to));
          const lane = same.findIndex(({ gi }) => gi === i);
          const dxy = Math.abs(b.x - a.x);
          const dyy = Math.abs(b.y - a.y);
          // Linhas horizontais empilham rótulos (44 px); verticais precisam de mais espaço lateral.
          const spacing = 44 + (68 * dyy) / (dxy + dyy || 1);
          const off = (lane - (same.length - 1) / 2) * spacing;
          // Normal calculada na direção canônica (id menor para id maior) para as faixas não se espelharem.
          const [ca, cb] = f.from < f.to ? [a, b] : [b, a];
          const clen = Math.hypot(cb.x - ca.x, cb.y - ca.y) || 1;
          const ox = (-(cb.y - ca.y) / clen) * off;
          const oy = ((cb.x - ca.x) / clen) * off;
          const q1 = edgePoint(a, b);
          const q2 = edgePoint(b, a);
          const p1 = { x: q1.x + ox, y: q1.y + oy };
          const p2 = { x: q2.x + ox, y: q2.y + oy };
          const tone = f.tone ?? "req";
          const color = FLOW_COLOR[tone];
          const path = `M${p1.x} ${p1.y} L${p2.x} ${p2.y}`;
          const ang = (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;
          const at = f.at ?? 0.5;
          const mx = p1.x + (p2.x - p1.x) * at;
          const my = p1.y + (p2.y - p1.y) * at;
          const count = f.still ? 0 : Math.min(4, Math.max(1, f.count ?? 2));
          const gap = Math.hypot(p2.x - p1.x, p2.y - p1.y);
          const perLine = Math.max(8, Math.min(24, Math.floor((gap - 34) / CH_MONO)));
          const lines = f.label ? wrap(f.label, perLine, 3) : [];
          const lw = lines.reduce((n, l) => Math.max(n, l.length), 0) * CH_MONO + 18;
          const lh = lines.length * 13 + 8;
          return (
            <g key={i}>
              <path d={path} stroke={color} strokeWidth={2} strokeDasharray={tone === "bad" ? "5 5" : undefined} opacity={0.55} fill="none" />
              <polygon points="0,0 -9,-4.5 -9,4.5" fill={color} opacity={0.8} transform={`translate(${p2.x} ${p2.y}) rotate(${ang})`} />
              {Array.from({ length: count }, (_, k) => (
                <circle key={k} r={5} fill={color} opacity={0}>
                  {/* Fica invisível até o movimento começar, para não aparecer em (0,0). */}
                  <set attributeName="opacity" to="1" begin={`${(k * 1.8) / count}s`} fill="freeze" />
                  <animateMotion dur="1.8s" begin={`${(k * 1.8) / count}s`} repeatCount="indefinite" path={path} />
                </circle>
              ))}
              {lines.length ? (
                <g transform={`translate(${mx} ${my})`}>
                  <rect x={-lw / 2} y={-lh / 2} width={lw} height={lh} rx={Math.min(11, lh / 2)} fill="var(--panel)" stroke={color} strokeWidth={1.2} />
                  <text textAnchor="middle" className="flow-label">
                    {lines.map((l, li) => (
                      <tspan key={li} x={0} y={-lh / 2 + 15 + li * 13}>
                        {l}
                      </tspan>
                    ))}
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}
      </g>

      {nodes.map((n) => {
        const tone = n.tone ?? "info";
        const state = marked?.[n.id];
        const isSel = selected?.includes(n.id);
        const clickable = !!onNodeClick;
        return (
          <g
            key={n.id}
            className={`node tone-${tone}${state ? ` mark-${state}` : ""}${isSel ? " is-sel" : ""}${clickable ? " clickable" : ""}`}
            style={{ transform: `translate(${n.x}px, ${n.y}px)` }}
            onClick={clickable ? () => onNodeClick!(n.id) : undefined}
            onKeyDown={clickable ? (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onNodeClick!(n.id)) : undefined}
            tabIndex={clickable ? 0 : undefined}
            role={clickable ? "button" : undefined}
            aria-label={clickable ? n.label : undefined}
          >
            <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={14} className="node-card" />
            <g transform={`translate(${-W / 2 + 12} -13) scale(1.1)`} className="node-icon">
              <Icon kind={n.kind} />
            </g>
            <NodeText label={n.label} badge={n.badge} hasLoad={typeof n.load === "number"} />
            {typeof n.load === "number" ? (
              <g transform={`translate(${-W / 2 + 12} ${H / 2 - 11})`}>
                <rect width={W - 24} height={5} rx={2.5} className="meter-bg" />
                <rect width={((W - 24) * Math.min(100, n.load)) / 100} height={5} rx={2.5} className={`meter-fill ${n.load > 85 ? "hot" : n.load > 60 ? "warm" : ""}`} />
              </g>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
