"use client";

import { useEffect, useRef, useState } from "react";
import { markPractice, type AwardResult } from "@/lib/progress";
import type { Speed } from "@/content/types";
import { Celebration } from "./Celebration";

export default function SpeedGame({ item, nextHref }: { item: Speed; nextHref: string | null }) {
  const n = item.questions.length;
  const total = item.secondsPerQuestion * 1000;
  const [phase, setPhase] = useState<"intro" | "play" | "done">("intro");
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null); // -1 = tempo esgotado
  const [left, setLeft] = useState(total);
  const [points, setPoints] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [award, setAward] = useState<AwardResult | null>(null);
  const leftRef = useRef<number>(total) as { current: number };
  const q = item.questions[i];

  // Contagem regressiva: só corre enquanto há pergunta aberta.
  useEffect(() => {
    if (phase !== "play" || picked !== null) return;
    const start = Date.now();
    const base = leftRef.current;
    const id = window.setInterval(() => {
      const l = Math.max(0, base - (Date.now() - start));
      leftRef.current = l;
      setLeft(l);
      if (l === 0) {
        window.clearInterval(id);
        setPicked(-1);
        setCombo(0);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [phase, picked, i]);

  const pick = (o: number) => {
    if (picked !== null) return;
    setPicked(o);
    if (o === q.answer) {
      const nc = combo + 1;
      setCombo(nc);
      setBestCombo((m) => Math.max(m, nc));
      setCorrect((c) => c + 1);
      setPoints((p) => p + 10 + Math.round((leftRef.current / total) * 10) + Math.min(10, (nc - 1) * 2));
    } else setCombo(0);
  };

  const next = () => {
    if (picked === null) return;
    if (i + 1 < n) {
      setI(i + 1);
      setPicked(null);
      leftRef.current = total;
      setLeft(total);
    } else {
      setPhase("done");
      setAward(markPractice(item.id, correct, n, Math.round(points / 6), correct === n));
    }
  };

  const restart = () => {
    setPhase("intro");
    setI(0);
    setPicked(null);
    setPoints(0);
    setCorrect(0);
    setCombo(0);
    setBestCombo(0);
    setAward(null);
    leftRef.current = total;
    setLeft(total);
  };

  if (phase === "done" && award) {
    return (
      <Celebration
        award={award}
        title={correct === n ? "Rodada perfeita" : "Rodada concluída"}
        detail={`${correct} de ${n} certas · ${points} pontos · melhor combo ${bestCombo}.`}
        perfect={correct === n}
        onRetry={restart}
        nextHref={nextHref}
      />
    );
  }

  if (phase === "intro") {
    return (
      <div className="game-wrap">
        <div className="speed-intro">
          <h2>Pronto?</h2>
          <ul>
            <li>{n} perguntas, {item.secondsPerQuestion} segundos para cada uma.</li>
            <li>Quanto mais rápido você acerta, mais pontos ganha.</li>
            <li>Acertos seguidos formam um combo e dão pontos extras.</li>
          </ul>
          <button type="button" className="btn primary" onClick={() => setPhase("play")}>
            Começar a rodada
          </button>
        </div>
      </div>
    );
  }

  const pct = (left / total) * 100;
  return (
    <div className="game-wrap">
      <div className="game-status">
        <span>
          Pergunta <b>{i + 1}</b> de {n}
        </span>
        <span className="meter">
          <b style={{ width: `${(i / n) * 100}%` }} />
        </span>
        <span>
          <b>{points}</b> pts · <span className={combo >= 3 ? "combo hot" : "combo"}>×{combo}</span>
        </span>
      </div>
      <div className={`timer${pct < 30 ? " low" : ""}`} aria-label={`Tempo restante: ${Math.ceil(left / 1000)} segundos`}>
        <b style={{ width: `${pct}%` }} />
      </div>
      <h3 className="speed-q">{q.q}</h3>
      <div className="opts">
        {q.options.map((o, oi) => (
          <button key={oi} type="button" disabled={picked !== null} className={`opt${picked !== null ? (oi === q.answer ? " right" : oi === picked ? " wrong" : "") : ""}`} onClick={() => pick(oi)}>
            <kbd className="optkey">{oi + 1}</kbd> {o}
          </button>
        ))}
      </div>
      {picked !== null ? (
        <div className="callout" style={{ marginTop: 14, borderColor: picked === q.answer ? "var(--good)" : "var(--bad)", background: `color-mix(in srgb, ${picked === q.answer ? "var(--good)" : "var(--bad)"} 11%, transparent)` }}>
          <b>{picked === -1 ? "Tempo esgotado" : picked === q.answer ? "Certo" : "Não foi dessa vez"}</b>
          {q.why}
          <div style={{ marginTop: 10 }}>
            <button type="button" className="btn primary" onClick={next}>
              {i + 1 < n ? "Próxima →" : "Ver resultado →"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
