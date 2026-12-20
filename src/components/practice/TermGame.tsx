"use client";

import { useCallback, useEffect, useState } from "react";
import { markPractice, type AwardResult } from "@/lib/progress";
import type { Term } from "@/content/types";
import { Celebration } from "./Celebration";

const ROWS = "QWERTYUIOP ASDFGHJKL ZXCVBNM".split(" ");
const MAX = 6;

function score(guess: string, answer: string): ("ok" | "near" | "no")[] {
  const res: ("ok" | "near" | "no")[] = Array(guess.length).fill("no");
  const left: Record<string, number> = {};
  for (let i = 0; i < answer.length; i++) {
    if (guess[i] === answer[i]) res[i] = "ok";
    else left[answer[i]] = (left[answer[i]] ?? 0) + 1;
  }
  for (let i = 0; i < guess.length; i++) {
    if (res[i] === "ok") continue;
    if (left[guess[i]] > 0) {
      res[i] = "near";
      left[guess[i]]--;
    }
  }
  return res;
}

export default function TermGame({ item, nextHref }: { item: Term; nextHref: string | null }) {
  const len = item.answer.length;
  const [guesses, setGuesses] = useState<string[]>([]);
  const [cur, setCur] = useState("");
  const [award, setAward] = useState<AwardResult | null>(null);
  const solved = guesses.includes(item.answer);
  const over = solved || guesses.length >= MAX;

  const submit = useCallback(() => {
    if (cur.length !== len || over) return;
    const next = [...guesses, cur];
    setGuesses(next);
    setCur("");
    if (cur === item.answer) setAward(markPractice(item.id, 1, 1, Math.max(10, 40 - 6 * (next.length - 1)), next.length <= 3));
  }, [cur, len, over, guesses, item]);

  const type = useCallback((k: string) => {
    if (over) return;
    if (k === "ENTER") return submit();
    if (k === "BACK") return setCur((c) => c.slice(0, -1));
    if (/^[A-Z]$/.test(k)) setCur((c) => (c.length < len ? c + k : c));
  }, [over, submit, len]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "SELECT")) return;
      if (e.key === "Enter") {
        if (t && t.tagName === "BUTTON") return;
        e.preventDefault();
        type("ENTER");
      } else if (e.key === "Backspace") type("BACK");
      else if (/^[a-zA-Z]$/.test(e.key)) type(e.key.toUpperCase());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [type]);

  const best: Record<string, "ok" | "near" | "no"> = {};
  guesses.forEach((g) => score(g, item.answer).forEach((s, i) => {
    const c = g[i];
    if (best[c] === "ok" || (best[c] === "near" && s === "no")) return;
    best[c] = s;
  }));
  const restart = () => {
    setGuesses([]);
    setCur("");
    setAward(null);
  };
  const shown = item.display ?? item.answer;
  const cluesShown = Math.min(item.clues.length, 1 + guesses.length);

  return (
    <div className="game-wrap">
      <p className="lede" style={{ marginTop: 0 }}>{item.situation}</p>
      <div className="term-clues">
        {item.clues.slice(0, cluesShown).map((c, i) => <p key={i}><b>Dica {i + 1}.</b> {c}</p>)}
        {cluesShown < item.clues.length ? <p className="hint">Mais uma dica aparece a cada tentativa errada.</p> : null}
      </div>
      <div className="term-grid" style={{ gridTemplateColumns: `repeat(${len}, 44px)` }} role="group" aria-label={`Palavra de ${len} letras`}>
        {Array.from({ length: MAX }, (_, r) => {
          const g = guesses[r];
          const sc = g ? score(g, item.answer) : null;
          return Array.from({ length: len }, (_, c) => {
            const letter = g ? g[c] : r === guesses.length ? cur[c] ?? "" : "";
            return <span key={`${r}-${c}`} className={`term-cell${sc ? ` ${sc[c]}` : letter ? " typing" : ""}`}>{letter}</span>;
          });
        })}
      </div>
      <div className="term-kb" aria-label="Teclado">
        {ROWS.map((row, i) => (
          <div key={i} className="term-row">
            {i === 2 ? <button type="button" className="key wide" onClick={() => type("ENTER")}>Enter</button> : null}
            {row.split("").map((k) => <button key={k} type="button" className={`key ${best[k] ?? ""}`} onClick={() => type(k)}>{k}</button>)}
            {i === 2 ? <button type="button" className="key wide" onClick={() => type("BACK")} aria-label="Apagar">⌫</button> : null}
          </div>
        ))}
      </div>
      {over && !solved ? (
        <div className="callout" style={{ marginTop: 14, borderColor: "var(--bad)" }}>
          <b>Era: {shown}</b>
          {item.why}
          <div style={{ marginTop: 10 }}><button type="button" className="btn primary" onClick={restart}>Tentar de novo</button></div>
        </div>
      ) : null}
      {solved ? <div className="callout" style={{ marginTop: 14 }}><b>{shown}</b>{item.why}</div> : null}
      {solved && award ? <Celebration award={award} title={guesses.length <= 3 ? "Decifrado com folga" : "Termo decifrado"} detail={`Você acertou em ${guesses.length} ${guesses.length === 1 ? "tentativa" : "tentativas"}.`} perfect={guesses.length <= 3} onRetry={restart} nextHref={nextHref} /> : null}
    </div>
  );
}
