"use client";

import { useState } from "react";
import { Glyph } from "../Glyph";
import { markPractice, type AwardResult } from "@/lib/progress";
import type { Arch } from "@/content/types";
import { Celebration } from "./Celebration";

export default function ArchBuilder({ item, nextHref }: { item: Arch; nextHref: string | null }) {
  const [on, setOn] = useState<boolean[]>(() => item.parts.map(() => false));
  const [tries, setTries] = useState(0);
  const [award, setAward] = useState<AwardResult | null>(null);
  const [msg, setMsg] = useState(false);

  const value = (m: number) => item.metrics[m].base + item.parts.reduce((s, p, i) => s + (on[i] ? p.effects[m] : 0), 0);
  const met = (m: number) => (item.metrics[m].dir === "max" ? value(m) <= item.metrics[m].target : value(m) >= item.metrics[m].target);
  const all = item.metrics.every((_, m) => met(m));

  const toggle = (i: number) => {
    if (award) return;
    setMsg(false);
    setOn((o) => o.map((x, k) => (k === i ? !x : x)));
  };
  const validate = () => {
    if (!all) {
      setTries(tries + 1);
      setMsg(true);
      return;
    }
    const used = on.filter(Boolean).length;
    setAward(markPractice(item.id, 1, 1, Math.max(12, 30 - 6 * tries), tries === 0 && used > 0));
  };
  const retry = () => {
    setOn(item.parts.map(() => false));
    setTries(0);
    setMsg(false);
    setAward(null);
  };

  return (
    <div className="game-wrap wide">
      <p className="lede" style={{ marginTop: 0 }}>{item.situation}</p>
      <div className="arch-grid">
        <div>
          <h3 className="col-title">Componentes (clique para ligar ou desligar)</h3>
          <div className="parts">
            {item.parts.map((p, i) => (
              <button key={i} type="button" className={`part${on[i] ? " on" : ""}`} onClick={() => toggle(i)} aria-pressed={on[i]} disabled={!!award}>
                <Glyph kind={p.icon} size={22} />
                <span><b>{p.label}</b><small>{p.hint}</small></span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <h3 className="col-title">Métricas ao vivo</h3>
          <div className="gauges" aria-live="polite">
            {item.metrics.map((m, mi) => {
              const v = value(mi);
              const max = Math.max(m.base, m.target) * 1.15;
              return (
                <div key={mi} className={`gauge ${met(mi) ? "ok" : "bad"}`}>
                  <div className="g-top"><span>{m.label}</span><b>{Math.round(v * 10) / 10}{m.unit}</b></div>
                  <div className="g-bar"><i style={{ width: `${Math.max(2, Math.min(100, (v / max) * 100))}%` }} /><u style={{ left: `${(m.target / max) * 100}%` }} /></div>
                  <small>Meta: {m.dir === "max" ? "até" : "pelo menos"} {m.target}{m.unit}</small>
                </div>
              );
            })}
          </div>
          <button type="button" className="btn primary" onClick={validate} disabled={!!award} style={{ marginTop: 12 }}>Validar arquitetura</button>
          {msg ? <div className="callout watch" style={{ marginTop: 12 }}><b>Ainda não</b>Há métricas fora da meta. Ligue ou desligue componentes e tente de novo.</div> : null}
        </div>
      </div>
      {award ? <Celebration award={award} title={tries === 0 ? "Arquitetura aprovada" : "Arquitetura ajustada"} detail={`Metas atingidas com ${on.filter(Boolean).length} componentes.`} perfect={tries === 0} onRetry={retry} nextHref={nextHref} /> : null}
    </div>
  );
}
