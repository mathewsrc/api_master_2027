"use client";

import { useEffect, useMemo, useState } from "react";
import { shuffle } from "@/lib/game";
import { markPractice, type AwardResult } from "@/lib/progress";
import type { Flashcards as Deck } from "@/content/types";
import { Celebration } from "./Celebration";

export default function Flashcards({ item, nextHref }: { item: Deck; nextHref: string | null }) {
  const n = item.cards.length;
  const [round, setRound] = useState(0);
  const order = useMemo(() => shuffle(item.cards.map((_, i) => i), `${item.id}:${round}`), [item, round]);
  const [queue, setQueue] = useState<number[]>(order);
  const [missed, setMissed] = useState<number[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [award, setAward] = useState<AwardResult | null>(null);

  const known = n - queue.length;
  const firstTry = n - missed.length;
  const current = queue[0];

  const answer = (knew: boolean) => {
    if (!flipped || current === undefined) return;
    const rest = queue.slice(1);
    const nextMissed = knew || missed.includes(current) ? missed : [...missed, current];
    setMissed(nextMissed);
    setFlipped(false);
    if (knew) {
      setQueue(rest);
      if (rest.length === 0) {
        const ft = n - nextMissed.length;
        setAward(markPractice(item.id, ft, n, 2 * n + 3 * ft, nextMissed.length === 0));
      }
    } else {
      setQueue([...rest, current]);
    }
  };

  const restart = () => {
    setRound((r) => r + 1);
    setMissed([]);
    setFlipped(false);
    setAward(null);
  };
  useEffect(() => setQueue(order), [order]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "BUTTON" || t.tagName === "A" || t.tagName === "INPUT")) return;
      if (award) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "ArrowRight") answer(true);
      else if (e.key === "ArrowLeft") answer(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (award) {
    return (
      <Celebration
        award={award}
        title={missed.length === 0 ? "Baralho dominado de primeira" : "Baralho concluído"}
        detail={`Você sabia ${firstTry} de ${n} cartas na primeira vez.`}
        perfect={missed.length === 0}
        onRetry={restart}
        nextHref={nextHref}
      />
    );
  }

  const card = item.cards[current] ?? item.cards[0];
  return (
    <div className="game-wrap">
      <div className="game-status">
        <span>
          Carta <b>{Math.min(known + 1, n)}</b> de {n}
        </span>
        <span className="meter">
          <b style={{ width: `${(known / n) * 100}%` }} />
        </span>
        <span>{missed.length ? `${missed.length} para revisar` : "sem erros"}</span>
      </div>
      <div className={`flip${flipped ? " on" : ""}`}>
        <div className="flip-inner" role="button" tabIndex={0} aria-label={flipped ? "Virar para a pergunta" : "Virar para a resposta"} onClick={() => setFlipped((f) => !f)} onKeyDown={() => undefined}>
          <div className="flip-face front">
            <small>Pergunta</small>
            <p>{card.front}</p>
            <em>Clique, ou use Espaço, para virar</em>
          </div>
          <div className="flip-face back">
            <small>Resposta</small>
            <p>{card.back}</p>
          </div>
        </div>
      </div>
      <div className="row center">
        <button type="button" className="btn" disabled={!flipped} onClick={() => answer(false)}>
          ← Revisar de novo
        </button>
        <button type="button" className="btn primary" disabled={!flipped} onClick={() => answer(true)}>
          Já sei →
        </button>
      </div>
      <p className="hint">
        <kbd>Espaço</kbd> vira · <kbd>←</kbd> revisar · <kbd>→</kbd> já sei
      </p>
    </div>
  );
}
