"use client";

import { useMemo, useState } from "react";
import { shuffle } from "@/lib/game";
import { markPractice, type AwardResult } from "@/lib/progress";
import type { Patch } from "@/content/types";
import { Celebration } from "./Celebration";

export default function PatchGame({ item, nextHref }: { item: Patch; nextHref: string | null }) {
  const [step, setStep] = useState(0);
  const [fixedUpTo, setFixed] = useState(0);
  const [errors, setErrors] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [award, setAward] = useState<AwardResult | null>(null);
  const n = item.fixes.length;
  const fix = item.fixes[Math.min(step, n - 1)];
  const order = useMemo(() => shuffle(fix.options.map((_, i) => i), `${item.id}:${step}`), [item, fix, step]);

  const code = item.code.map((l, i) => {
    const k = item.fixes.findIndex((x) => x.line === i);
    return k >= 0 && k < fixedUpTo ? { text: item.fixes[k].fixed, state: "fixed" } : k === step && step < n ? { text: l, state: "now" } : k >= 0 ? { text: l, state: "todo" } : { text: l, state: "" };
  });

  const choose = (o: number) => {
    if (wrong.includes(o) || award) return;
    if (o !== fix.answer) {
      setWrong([...wrong, o]);
      setErrors((e) => e + 1);
      return;
    }
    setWrong([]);
    setFixed(step + 1);
    if (step + 1 < n) setStep(step + 1);
    else setAward(markPractice(item.id, n, n, Math.max(10, 30 - 4 * errors), errors === 0));
  };
  const restart = () => {
    setStep(0);
    setFixed(0);
    setErrors(0);
    setWrong([]);
    setAward(null);
  };
  const done = fixedUpTo >= n;

  return (
    <div className="game-wrap wide">
      <p className="lede" style={{ marginTop: 0 }}>{item.situation}</p>
      <div className="codebox static" aria-label={`Código ${item.language}`}>
        {code.map((l, i) => (
          <div key={i} className={`codeline plain ${l.state === "now" ? "picked" : l.state === "fixed" ? "good" : l.state === "todo" ? "missed" : ""}`}>
            <span className="ln">{i + 1}</span>
            <code>{l.text || " "}</code>
          </div>
        ))}
      </div>
      {!done ? (
        <div style={{ marginTop: 14 }}>
          <div className="game-status">
            <span>Correção <b>{step + 1}</b> de {n}</span>
            <span className="meter"><b style={{ width: `${(step / n) * 100}%` }} /></span>
          </div>
          <h3 className="speed-q">{fix.question}</h3>
          <div className="opts">
            {order.map((oi) => (
              <button key={oi} type="button" disabled={wrong.includes(oi)} className={`opt mono${wrong.includes(oi) ? " wrong" : ""}`} onClick={() => choose(oi)}>
                {fix.options[oi]}
              </button>
            ))}
          </div>
          {wrong.length ? <p className="hint">Essa correção não resolve. Tente outra.</p> : null}
        </div>
      ) : (
        <div style={{ marginTop: 14 }}>
          {item.fixes.map((x, i) => (
            <p key={i} style={{ fontSize: 14.5 }}><b>Linha {x.line + 1}.</b> {x.why}</p>
          ))}
        </div>
      )}
      {award ? <Celebration award={award} title={errors === 0 ? "Código consertado de primeira" : "Código consertado"} detail={errors === 0 ? "Todas as correções certas, sem erro." : `Você errou ${errors} ${errors === 1 ? "vez" : "vezes"} no caminho.`} perfect={errors === 0} onRetry={restart} nextHref={nextHref} /> : null}
    </div>
  );
}
