"use client";

import { useMemo, useState } from "react";
import { shuffle } from "@/lib/game";
import { markPractice, type AwardResult } from "@/lib/progress";
import type { Duel } from "@/content/types";
import { Celebration } from "./Celebration";

export default function DuelGame({ item, nextHref }: { item: Duel; nextHref: string | null }) {
  const n = item.rounds.length;
  const [round, setRound] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [hp, setHp] = useState(item.hp);
  const [picked, setPicked] = useState<number | null>(null);
  const [held, setHeld] = useState(0);
  const [award, setAward] = useState<AwardResult | null>(null);
  const [over, setOver] = useState(false);

  const r = item.rounds[round];
  const order = useMemo(() => shuffle(r.options.map((_, i) => i), `${item.id}:${round}:${attempt}`), [item, r, round, attempt]);
  const opt = picked === null ? null : r.options[picked];

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (r.options[i].holds) setHeld((h) => h + 1);
    else setHp((h) => h - 1);
  };
  const next = () => {
    if (hp <= 0) {
      setOver(true);
      return;
    }
    if (round + 1 < n) {
      setRound(round + 1);
      setPicked(null);
      return;
    }
    setAward(markPractice(item.id, held, n, held * 5 + hp * 4, held === n));
  };
  const restart = () => {
    setRound(0);
    setHp(item.hp);
    setPicked(null);
    setHeld(0);
    setOver(false);
    setAward(null);
    setAttempt((a) => a + 1);
  };

  if (award) return <Celebration award={award} title={held === n ? "API intacta" : "A API resistiu"} detail={`Você segurou ${held} de ${n} ataques e terminou com ${hp} de ${item.hp} de integridade.`} perfect={held === n} onRetry={restart} nextHref={nextHref} />;
  if (over)
    return (
      <div className="celebrate" role="status">
        <div className="cel-head"><span className="cel-medal" aria-hidden="true">✕</span><div><b>A API caiu</b><span>A integridade chegou a zero na rodada {round + 1}. Releia os porquês e tente de novo.</span></div></div>
        <div className="row" style={{ marginTop: 16 }}><button type="button" className="btn primary" onClick={restart}>Tentar de novo</button></div>
      </div>
    );

  return (
    <div className="game-wrap">
      <p className="lede" style={{ marginTop: 0 }}>{item.situation}</p>
      <div className="game-status">
        <span>Rodada <b>{round + 1}</b> de {n}</span>
        <span className="hearts" aria-label={`Integridade: ${hp} de ${item.hp}`}>
          {Array.from({ length: item.hp }, (_, i) => <i key={i} className={i < hp ? "on" : ""}>♥</i>)}
        </span>
      </div>
      <div className="attack"><small>Ataque</small><p>{r.attack}</p></div>
      <h3 className="col-title" style={{ marginTop: 14 }}>Sua defesa</h3>
      <div className="opts">
        {order.map((oi) => {
          const o = r.options[oi];
          return (
            <button key={oi} type="button" disabled={picked !== null} className={`opt${picked !== null ? (o.holds ? " right" : oi === picked ? " wrong" : "") : ""}`} onClick={() => choose(oi)}>
              {o.label}
            </button>
          );
        })}
      </div>
      {opt ? (
        <div className="callout" style={{ marginTop: 14, borderColor: opt.holds ? "var(--good)" : "var(--bad)", background: `color-mix(in srgb, ${opt.holds ? "var(--good)" : "var(--bad)"} 11%, transparent)` }}>
          <b>{opt.holds ? "Ataque barrado" : "A defesa falhou"}</b>
          {opt.why}
          <div style={{ marginTop: 10 }}>
            <button type="button" className="btn primary" onClick={next}>{hp <= 0 ? "Ver resultado →" : round + 1 < n ? "Próximo ataque →" : "Ver resultado →"}</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
