"use client";

import { useEffect, useMemo, useState } from "react";
import { shuffle } from "@/lib/game";
import { markPractice, type AwardResult } from "@/lib/progress";
import type { Sort } from "@/content/types";
import { Celebration } from "./Celebration";

export default function SortGame({ item, nextHref }: { item: Sort; nextHref: string | null }) {
  const n = item.items.length;
  const [round, setRound] = useState(0);
  const order = useMemo(() => shuffle(item.items.map((_, i) => i), `${item.id}:${round}`), [item, round]);
  const [pos, setPos] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [award, setAward] = useState<AwardResult | null>(null);

  const card = item.items[order[pos]];
  const ok = picked !== null && picked === card.bucket;

  const choose = (b: number) => {
    if (picked !== null) return;
    setPicked(b);
    if (b === card.bucket) {
      setCorrect((c) => c + 1);
      setCombo((c) => {
        setBestCombo((m) => Math.max(m, c + 1));
        return c + 1;
      });
    } else setCombo(0);
  };

  const next = () => {
    if (picked === null) return;
    if (pos + 1 < n) {
      setPos(pos + 1);
      setPicked(null);
      return;
    }
    setAward(markPractice(item.id, correct, n, correct * 4 + Math.max(0, bestCombo - 2) * 2, correct === n));
  };

  const restart = () => {
    setRound((r) => r + 1);
    setPos(0);
    setPicked(null);
    setCorrect(0);
    setCombo(0);
    setBestCombo(0);
    setAward(null);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (award || (t && (t.tagName === "INPUT"))) return;
      if (picked === null) {
        const d = Number(e.key);
        if (d >= 1 && d <= item.buckets.length) choose(d - 1);
        else if (e.key === "ArrowLeft") choose(0);
        else if (e.key === "ArrowRight") choose(item.buckets.length - 1);
      } else if ((e.key === "Enter" || e.key === " ") && !(t && (t.tagName === "BUTTON" || t.tagName === "A"))) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (award) {
    return (
      <Celebration
        award={award}
        title={correct === n ? "Triagem perfeita" : "Triagem concluída"}
        detail={`${correct} de ${n} certas · melhor combo: ${bestCombo}.`}
        perfect={correct === n}
        onRetry={restart}
        nextHref={nextHref}
      />
    );
  }

  return (
    <div className="game-wrap">
      <p className="lede" style={{ marginTop: 0 }}>
        {item.situation}
      </p>
      <div className="game-status">
        <span>
          Carta <b>{pos + 1}</b> de {n}
        </span>
        <span className="meter">
          <b style={{ width: `${(pos / n) * 100}%` }} />
        </span>
        <span className={combo >= 3 ? "combo hot" : "combo"}>Combo ×{combo}</span>
      </div>
      <div className={`sort-card${picked === null ? "" : ok ? " good" : " bad"}`} key={`${round}-${pos}`}>
        <p>{card.text}</p>
      </div>
      <div className="sort-buckets" style={{ gridTemplateColumns: `repeat(${item.buckets.length}, minmax(0, 1fr))` }}>
        {item.buckets.map((b, i) => (
          <button
            key={i}
            type="button"
            className={`bucket b${i}${picked === i ? (ok ? " right" : " wrong") : picked !== null && card.bucket === i ? " right" : ""}`}
            disabled={picked !== null}
            onClick={() => choose(i)}
          >
            <kbd>{i + 1}</kbd> {b}
          </button>
        ))}
      </div>
      {picked !== null ? (
        <div className="callout" style={{ borderColor: ok ? "var(--good)" : "var(--bad)", background: `color-mix(in srgb, ${ok ? "var(--good)" : "var(--bad)"} 11%, transparent)`, marginTop: 14 }}>
          <b>{ok ? "Certo" : `Era: ${item.buckets[card.bucket]}`}</b>
          {card.why}
          <div style={{ marginTop: 10 }}>
            <button type="button" className="btn primary" onClick={next}>
              {pos + 1 < n ? "Próxima carta →" : "Ver resultado →"}
            </button>
          </div>
        </div>
      ) : (
        <p className="hint">Use os botões, as teclas <kbd>1</kbd> <kbd>2</kbd> ou as setas.</p>
      )}
    </div>
  );
}
