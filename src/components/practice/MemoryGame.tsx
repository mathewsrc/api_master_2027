"use client";

import { useEffect, useMemo, useState } from "react";
import { shuffleDifferent } from "@/lib/game";
import { markPractice, type AwardResult } from "@/lib/progress";
import type { Memory } from "@/content/types";
import { Celebration } from "./Celebration";

export default function MemoryGame({ item, nextHref }: { item: Memory; nextHref: string | null }) {
  const n = item.pairs.length;
  const [round, setRound] = useState(0);
  const tiles = useMemo(() => shuffleDifferent(item.pairs.flatMap((p, i) => [{ pair: i, text: p.a, id: `${i}a` }, { pair: i, text: p.b, id: `${i}b` }]), `${item.id}:${round}`), [item, round]);
  const [up, setUp] = useState<string[]>([]);
  const [done, setDone] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [award, setAward] = useState<AwardResult | null>(null);

  useEffect(() => {
    if (up.length !== 2) return;
    const [a, b] = up.map((id) => tiles.find((t) => t.id === id)!);
    const hit = a.pair === b.pair;
    const t = window.setTimeout(() => {
      if (hit) {
        const nd = [...done, a.pair];
        setDone(nd);
        if (nd.length === n) setAward(markPractice(item.id, 1, 1, Math.max(10, 36 - 3 * (moves - n)), moves <= n + 2));
      }
      setUp([]);
    }, hit ? 350 : 900);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [up]);

  const flip = (id: string, pair: number) => {
    if (up.length >= 2 || up.includes(id) || done.includes(pair)) return;
    const next = [...up, id];
    setUp(next);
    if (next.length === 2) setMoves((m) => m + 1);
  };
  const restart = () => {
    setRound((r) => r + 1);
    setUp([]);
    setDone([]);
    setMoves(0);
    setAward(null);
  };

  return (
    <div className="game-wrap wide">
      <div className="game-status">
        <span>Pares: <b>{done.length}</b> de {n}</span>
        <span>Jogadas: <b>{moves}</b></span>
      </div>
      <div className="mem-grid">
        {tiles.map((t) => {
          const shown = up.includes(t.id) || done.includes(t.pair);
          return (
            <button key={t.id} type="button" className={`mem-tile${shown ? " up" : ""}${done.includes(t.pair) ? " done" : ""}`} onClick={() => flip(t.id, t.pair)} aria-label={shown ? t.text : "Carta virada para baixo"}>
              {shown ? t.text : "?"}
            </button>
          );
        })}
      </div>
      <p className="hint">Vire duas cartas. Se formarem um par (termo e definição), elas ficam abertas.</p>
      {award ? <Celebration award={award} title={moves <= n + 2 ? "Memória de elefante" : "Todos os pares achados"} detail={`${moves} jogadas para ${n} pares.`} perfect={moves <= n + 2} onRetry={restart} nextHref={nextHref} /> : null}
    </div>
  );
}
