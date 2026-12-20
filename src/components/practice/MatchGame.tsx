"use client";

import { useMemo, useState } from "react";
import { shuffleDifferent } from "@/lib/game";
import { markPractice, type AwardResult } from "@/lib/progress";
import type { Match } from "@/content/types";
import { Celebration } from "./Celebration";

type Sel = { side: "l" | "r"; pair: number } | null;

export default function MatchGame({ item, nextHref }: { item: Match; nextHref: string | null }) {
  const n = item.pairs.length;
  const [round, setRound] = useState(0);
  const left = useMemo(() => shuffleDifferent(item.pairs.map((_, i) => i), `${item.id}:L:${round}`), [item, round]);
  const right = useMemo(() => shuffleDifferent(item.pairs.map((_, i) => i), `${item.id}:R:${round}`), [item, round]);
  const [sel, setSel] = useState<Sel>(null);
  const [done, setDone] = useState<number[]>([]);
  const [errors, setErrors] = useState(0);
  const [wrong, setWrong] = useState<{ l: number; r: number } | null>(null);
  const [award, setAward] = useState<AwardResult | null>(null);

  const click = (side: "l" | "r", pair: number) => {
    if (done.includes(pair) || wrong) return;
    if (!sel || sel.side === side) {
      setSel(sel && sel.side === side && sel.pair === pair ? null : { side, pair });
      return;
    }
    const lp = side === "l" ? pair : sel.pair;
    const rp = side === "r" ? pair : sel.pair;
    if (lp === rp) {
      const next = [...done, lp];
      setDone(next);
      setSel(null);
      if (next.length === n) {
        const xp = Math.max(2 * n, 5 * n - 2 * errors);
        setAward(markPractice(item.id, Math.max(0, n - errors), n, xp, errors === 0));
      }
    } else {
      setErrors((e) => e + 1);
      setWrong({ l: lp, r: rp });
      setSel(null);
      window.setTimeout(() => setWrong(null), 650);
    }
  };

  const restart = () => {
    setRound((r) => r + 1);
    setSel(null);
    setDone([]);
    setErrors(0);
    setWrong(null);
    setAward(null);
  };

  if (award) {
    return (
      <Celebration
        award={award}
        title={errors === 0 ? "Pares perfeitos" : "Todos os pares ligados"}
        detail={errors === 0 ? "Nenhum erro." : `${errors} ${errors === 1 ? "tentativa errada" : "tentativas erradas"}.`}
        perfect={errors === 0}
        onRetry={restart}
        nextHref={nextHref}
      />
    );
  }

  const cls = (side: "l" | "r", pair: number) => {
    const c = ["tile"];
    if (done.includes(pair)) c.push("matched");
    if (sel && sel.side === side && sel.pair === pair) c.push("picked");
    if (wrong && ((side === "l" && wrong.l === pair) || (side === "r" && wrong.r === pair))) c.push("shake");
    return c.join(" ");
  };

  return (
    <div className="game-wrap wide">
      <div className="game-status">
        <span>
          <b>{done.length}</b> de {n} pares
        </span>
        <span className="meter">
          <b style={{ width: `${(done.length / n) * 100}%` }} />
        </span>
        <span>{errors} {errors === 1 ? "erro" : "erros"}</span>
      </div>
      <div className="match-grid">
        <div className="match-col">
          {left.map((p) => (
            <button key={`l${p}`} type="button" className={cls("l", p)} disabled={done.includes(p)} onClick={() => click("l", p)}>
              {item.pairs[p].left}
            </button>
          ))}
        </div>
        <div className="match-col">
          {right.map((p) => (
            <button key={`r${p}`} type="button" className={cls("r", p)} disabled={done.includes(p)} onClick={() => click("r", p)}>
              {item.pairs[p].right}
            </button>
          ))}
        </div>
      </div>
      <p className="hint">Escolha um item de cada coluna. O acerto fica verde; o erro balança e conta ponto contra.</p>
    </div>
  );
}
