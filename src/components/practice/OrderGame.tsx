"use client";

import { useMemo, useState } from "react";
import { shuffleDifferent } from "@/lib/game";
import { markPractice, type AwardResult } from "@/lib/progress";
import type { Order } from "@/content/types";
import { Celebration } from "./Celebration";

export default function OrderGame({ item, nextHref }: { item: Order; nextHref: string | null }) {
  const n = item.steps.length;
  const pool0 = useMemo(() => shuffleDifferent(item.steps.map((_, i) => i), item.id), [item]);
  const [placed, setPlaced] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [award, setAward] = useState<AwardResult | null>(null);

  const pool = pool0.filter((i) => !placed.includes(i));
  const rightCount = placed.filter((s, pos) => s === pos).length;
  const perfect = checked && rightCount === n;

  const add = (i: number) => !checked && setPlaced((p) => [...p, i]);
  const remove = (pos: number) => !checked && setPlaced((p) => p.filter((_, k) => k !== pos));

  const check = () => {
    const tries = attempts + 1;
    setAttempts(tries);
    setChecked(true);
    if (placed.every((s, pos) => s === pos)) {
      setAward(markPractice(item.id, 1, 1, Math.max(12, 30 - 8 * (tries - 1)), tries === 1));
    }
  };
  const retry = () => {
    setPlaced([]);
    setChecked(false);
  };

  return (
    <div className="game-wrap wide">
      <p className="lede" style={{ marginTop: 0 }}>
        {item.situation}
      </p>
      <div className="order-grid">
        <div>
          <h3 className="col-title">Etapas embaralhadas</h3>
          <div className="order-pool">
            {pool.map((i) => (
              <button key={i} type="button" className="chipstep" onClick={() => add(i)} disabled={checked}>
                {item.steps[i].text}
              </button>
            ))}
            {pool.length === 0 ? <p className="hint">Todas as etapas foram colocadas.</p> : null}
          </div>
        </div>
        <div>
          <h3 className="col-title">Sua sequência</h3>
          <ol className="order-slots">
            {item.steps.map((_, pos) => {
              const s = placed[pos];
              const state = checked && s !== undefined ? (s === pos ? "right" : "wrong") : "";
              return (
                <li key={pos} className={`slot ${state}${s === undefined ? " empty" : ""}`}>
                  <span className="n">{pos + 1}</span>
                  {s !== undefined ? (
                    <button type="button" onClick={() => remove(pos)} disabled={checked} title="Clique para devolver">
                      {item.steps[s].text}
                    </button>
                  ) : (
                    <em>{pos === placed.length ? "Escolha a próxima etapa" : "—"}</em>
                  )}
                </li>
              );
            })}
          </ol>
          <div className="row">
            <button type="button" className="btn primary" disabled={checked || placed.length !== n} onClick={check}>
              Conferir
            </button>
            <button type="button" className="btn" onClick={retry} disabled={placed.length === 0 && !checked}>
              Limpar
            </button>
          </div>
        </div>
      </div>
      {checked && !perfect ? (
        <div className="callout watch" style={{ marginTop: 14 }}>
          <b>Quase</b>
          {rightCount} de {n} etapas estão na posição certa. Limpe e tente de novo: o XP diminui um pouco a cada tentativa.
        </div>
      ) : null}
      {perfect && award ? (
        <>
          <ol className="why-list">
            {item.steps.map((s, i) => (
              <li key={i}>
                <b>{s.text}.</b> {s.why}
              </li>
            ))}
          </ol>
          <Celebration award={award} title={attempts === 1 ? "Sequência perfeita" : "Sequência montada"} detail={`Você acertou em ${attempts} ${attempts === 1 ? "tentativa" : "tentativas"}.`} perfect={attempts === 1} onRetry={() => { retry(); setAttempts(0); setAward(null); }} nextHref={nextHref} />
        </>
      ) : null}
    </div>
  );
}
