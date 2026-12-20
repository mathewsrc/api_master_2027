"use client";

import { useMemo, useState } from "react";
import { shuffleDifferent } from "@/lib/game";
import { markPractice, type AwardResult } from "@/lib/progress";
import type { Detective } from "@/content/types";
import { Celebration } from "./Celebration";

export default function DetectiveGame({ item, nextHref }: { item: Detective; nextHref: string | null }) {
  const [opened, setOpened] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number[]>([]);
  const [award, setAward] = useState<AwardResult | null>(null);
  const left = item.budget - opened.length;
  const order = useMemo(() => shuffleDifferent(item.options.map((_, i) => i), item.id), [item]);

  const open = (i: number) => {
    if (opened.includes(i) || left <= 0 || award) return;
    setOpened([...opened, i]);
  };
  const answer = (o: number) => {
    if (award || wrong.includes(o)) return;
    if (o !== item.answer) {
      setWrong([...wrong, o]);
      return;
    }
    const onlyRelevant = opened.every((i) => item.clues[i].relevant);
    setAward(markPractice(item.id, 1, 1, Math.max(8, 16 + 5 * left - 4 * wrong.length), onlyRelevant && wrong.length === 0));
  };
  const restart = () => {
    setOpened([]);
    setWrong([]);
    setAward(null);
  };

  return (
    <div className="game-wrap wide">
      <p className="lede" style={{ marginTop: 0 }}>{item.situation}</p>
      <div className="game-status">
        <span>Pistas restantes: <b>{left}</b> de {item.budget}</span>
        <span className="hearts" aria-hidden="true">{Array.from({ length: item.budget }, (_, i) => <i key={i} className={i < left ? "on pista" : ""}>◆</i>)}</span>
      </div>
      <div className="clues">
        {item.clues.map((c, i) => {
          const isOpen = opened.includes(i);
          return (
            <button key={i} type="button" className={`clue${isOpen ? " open" : ""}${award && c.relevant ? " key" : ""}`} onClick={() => open(i)} disabled={!isOpen && left <= 0}>
              <b>{c.label}</b>
              {isOpen ? <span>{c.text}</span> : <em>{left > 0 ? "Clique para abrir" : "Sem pistas sobrando"}</em>}
            </button>
          );
        })}
      </div>
      <h3 className="speed-q" style={{ marginTop: 16 }}>{item.question}</h3>
      <div className="opts">
        {order.map((oi) => (
          <button key={oi} type="button" disabled={!!award || wrong.includes(oi)} className={`opt${award && oi === item.answer ? " right" : wrong.includes(oi) ? " wrong" : ""}`} onClick={() => answer(oi)}>
            {item.options[oi]}
          </button>
        ))}
      </div>
      {wrong.length && !award ? <p className="hint">Essa não é a causa. Abra mais pistas ou escolha de novo.</p> : null}
      {award ? <div className="callout" style={{ marginTop: 14 }}><b>Causa</b>{item.why}</div> : null}
      {award ? <Celebration award={award} title={left === item.budget ? "Faro de detetive" : "Caso resolvido"} detail={`Você usou ${opened.length} de ${item.budget} pistas e errou ${wrong.length} ${wrong.length === 1 ? "vez" : "vezes"}.`} perfect={opened.every((i) => item.clues[i].relevant) && wrong.length === 0} onRetry={restart} nextHref={nextHref} /> : null}
    </div>
  );
}
