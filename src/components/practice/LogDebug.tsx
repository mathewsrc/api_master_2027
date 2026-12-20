"use client";

import { useMemo, useState } from "react";
import { shuffleDifferent } from "@/lib/game";
import { markPractice, type AwardResult } from "@/lib/progress";
import type { LogHunt } from "@/content/types";
import { Celebration } from "./Celebration";

export default function LogDebug({ item, nextHref }: { item: LogHunt; nextHref: string | null }) {
  const [found, setFound] = useState(false);
  const [bad, setBad] = useState<number[]>([]);
  const [errors, setErrors] = useState(0);
  const [wrongOpts, setWrongOpts] = useState<number[]>([]);
  const [award, setAward] = useState<AwardResult | null>(null);
  const order = useMemo(() => shuffleDifferent(item.options.map((_, i) => i), item.id), [item]);

  const click = (i: number) => {
    if (found) return;
    if (i === item.culprit) setFound(true);
    else if (!bad.includes(i)) {
      setBad([...bad, i]);
      setErrors((e) => e + 1);
    }
  };
  const answer = (o: number) => {
    if (award || wrongOpts.includes(o)) return;
    if (o !== item.answer) {
      setWrongOpts([...wrongOpts, o]);
      setErrors((e) => e + 1);
      return;
    }
    setAward(markPractice(item.id, 1, 1, Math.max(10, 30 - 6 * errors), errors === 0));
  };
  const retry = () => {
    setFound(false);
    setBad([]);
    setErrors(0);
    setWrongOpts([]);
    setAward(null);
  };

  return (
    <div className="game-wrap wide">
      <p className="lede" style={{ marginTop: 0 }}>{item.situation}</p>
      <p className="hint" style={{ marginTop: 0 }}>{found ? "Linha encontrada." : "Passo 1: clique na linha que revela o problema."}</p>
      <div className="codebox logbox">
        {item.lines.map((line, i) => (
          <button key={i} type="button" className={`codeline${i === item.culprit && found ? " good" : bad.includes(i) ? " bad" : ""}`} onClick={() => click(i)} disabled={found}>
            <span className="ln">{i + 1}</span>
            <code>{line}</code>
          </button>
        ))}
      </div>
      {found ? (
        <div style={{ marginTop: 16 }}>
          <h3 className="speed-q">{item.question}</h3>
          <div className="opts">
            {order.map((oi) => (
              <button key={oi} type="button" disabled={award !== null || wrongOpts.includes(oi)} className={`opt${award && oi === item.answer ? " right" : wrongOpts.includes(oi) ? " wrong" : ""}`} onClick={() => answer(oi)}>
                {item.options[oi]}
              </button>
            ))}
          </div>
          {wrongOpts.length && !award ? <p className="hint">Essa não é a causa. Escolha outra opção.</p> : null}
          {award ? <div className="callout" style={{ marginTop: 14 }}><b>Causa</b>{item.why}</div> : null}
        </div>
      ) : null}
      {award ? <Celebration award={award} title={errors === 0 ? "Diagnóstico certeiro" : "Problema diagnosticado"} detail={errors === 0 ? "Linha e causa de primeira." : `Você errou ${errors} ${errors === 1 ? "vez" : "vezes"} no caminho.`} perfect={errors === 0} onRetry={retry} nextHref={nextHref} /> : null}
    </div>
  );
}
