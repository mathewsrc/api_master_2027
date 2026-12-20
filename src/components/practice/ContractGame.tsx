"use client";

import { useMemo, useState } from "react";
import { shuffle } from "@/lib/game";
import { markPractice, type AwardResult } from "@/lib/progress";
import { applyDecisions, flatten, render } from "@/lib/contract";
import type { Contract } from "@/content/types";
import { Celebration } from "./Celebration";

export default function ContractGame({ item, nextHref }: { item: Contract; nextHref: string | null }) {
  const flat = useMemo(() => flatten(item), [item]);
  const n = flat.length;
  const [picks, setPicks] = useState<{ d: (typeof flat)[number]; yaml: string }[]>([]);
  const [wrong, setWrong] = useState<number[]>([]);
  const [errors, setErrors] = useState(0);
  const [said, setSaid] = useState<string | null>(null);
  const [slip, setSlip] = useState<string | null>(null);
  const [award, setAward] = useState<AwardResult | null>(null);
  const i = picks.length;
  const done = i >= n;
  const cur = flat[Math.min(i, n - 1)];
  const order = useMemo(() => shuffle(cur.options.map((_, k) => k), `${item.id}:${cur.id}`), [item.id, cur]);
  const stageIdx = cur.stage;
  const stage = item.stages[stageIdx];
  const lines = useMemo(() => render(item.header, applyDecisions(picks)), [item, picks]);
  const fresh = useMemo(() => new Set(picks.filter((p) => p.d.stage === stageIdx).map((p) => p.d.id)), [picks, stageIdx]);

  const choose = (o: number) => {
    if (done || wrong.includes(o)) return;
    const opt = cur.options[o];
    if (o !== 0) {
      setWrong([...wrong, o]);
      setErrors((e) => e + 1);
      setSlip(opt.why);
      return;
    }
    setWrong([]);
    setSlip(null);
    setSaid(opt.why);
    const next = [...picks, { d: cur, yaml: opt.yaml }];
    setPicks(next);
    if (next.length >= n) setAward(markPractice(item.id, n, n, Math.max(15, 6 * n - 4 * errors), errors === 0));
  };
  const restart = () => {
    setPicks([]);
    setWrong([]);
    setErrors(0);
    setSaid(null);
    setSlip(null);
    setAward(null);
  };

  return (
    <div className="game-wrap wide">
      <p className="lede" style={{ marginTop: 0 }}>{item.context}</p>
      <div className="contract-grid">
        <div>
          <div className="game-status">
            <span>Decisão <b>{Math.min(i + 1, n)}</b> de {n}</span>
            <span className="meter"><b style={{ width: `${(i / n) * 100}%` }} /></span>
          </div>
          <div className="codebox static" aria-label="Contrato OpenAPI até agora">
            {lines.map((l, k) => (
              <div key={k} className={`codeline plain${l.block && fresh.has(l.block) ? " good" : ""}`}>
                <span className="ln">{k + 1}</span>
                <code>{l.text || " "}</code>
              </div>
            ))}
          </div>
          <p className="hint" style={{ marginTop: 8 }}>As linhas em verde são as que mudaram nesta etapa.</p>
        </div>
        <div>
          <div className="callout" style={{ marginTop: 0 }}>
            <b>{stage.label}</b>
            <ul className="req-list">
              {stage.requirements.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </div>
          {said ? <p className="hint ok-hint">✓ {said}</p> : null}
          {!done ? (
            <>
              <h3 className="speed-q">{cur.question}</h3>
              <div className="opts">
                {order.map((oi) => (
                  <button key={oi} type="button" disabled={wrong.includes(oi)} className={`opt mono snippet${wrong.includes(oi) ? " wrong" : ""}`} onClick={() => choose(oi)}>
                    <pre>{cur.options[oi].yaml}</pre>
                  </button>
                ))}
              </div>
              {slip ? <p className="hint">{slip}</p> : null}
            </>
          ) : null}
        </div>
      </div>
      {award ? <Celebration award={award} title={errors === 0 ? "Contrato perfeito" : "Contrato concluído"} detail={errors === 0 ? "Todas as decisões certas de primeira." : `Você errou ${errors} ${errors === 1 ? "vez" : "vezes"} ao longo do contrato.`} perfect={errors === 0} onRetry={restart} nextHref={nextHref} /> : null}
    </div>
  );
}
