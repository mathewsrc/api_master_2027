"use client";

import { useState } from "react";
import { markPractice, type AwardResult } from "@/lib/progress";
import type { Bug } from "@/content/types";
import { Celebration } from "./Celebration";

export default function BugHunt({ item, nextHref }: { item: Bug; nextHref: string | null }) {
  const [sel, setSel] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [tries, setTries] = useState(0);
  const [award, setAward] = useState<AwardResult | null>(null);

  const hit = sel.filter((s) => item.bugs.includes(s)).length;
  const wrong = sel.length - hit;
  const missed = item.bugs.length - hit;
  const perfect = checked && wrong === 0 && missed === 0;

  const toggle = (i: number) => {
    if (checked) return;
    setSel((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]));
  };
  const check = () => {
    setChecked(true);
    setTries(tries + 1);
    if (wrong === 0 && missed === 0) setAward(markPractice(item.id, hit, item.bugs.length, Math.max(12, 30 - 6 * tries), tries === 0));
  };
  const retry = () => {
    setSel([]);
    setChecked(false);
    setAward(null);
  };

  return (
    <div className="game-wrap wide">
      <p className="lede" style={{ marginTop: 0 }}>{item.situation}</p>
      <p className="hint" style={{ marginTop: 0 }}>Clique nas linhas com problema ({item.bugs.length} no total). Depois confira.</p>
      <div className="codebox" role="group" aria-label={`Trecho de código ${item.language}`}>
        {item.code.map((line, i) => {
          const isBug = item.bugs.includes(i);
          const state = checked ? (sel.includes(i) ? (isBug ? " good" : " bad") : isBug ? " missed" : "") : sel.includes(i) ? " picked" : "";
          return (
            <button key={i} type="button" className={`codeline${state}`} onClick={() => toggle(i)} aria-pressed={sel.includes(i)}>
              <span className="ln">{i + 1}</span>
              <code>{line || " "}</code>
            </button>
          );
        })}
      </div>
      <div className="row" style={{ marginTop: 14 }}>
        <button type="button" className="btn primary" disabled={checked || sel.length === 0} onClick={check}>Conferir</button>
        <button type="button" className="btn" onClick={retry}>Recomeçar</button>
      </div>
      {checked ? (
        <>
          {!perfect ? (
            <div className="callout watch" style={{ marginTop: 14 }}>
              <b>Quase</b>Acertos: {hit}. Marcações erradas: {wrong}. Faltaram: {missed}. Clique em Recomeçar para tentar de novo.
            </div>
          ) : null}
          {Object.entries(item.explain).map(([i, why]) => (
            <p key={i} style={{ fontSize: 14.5 }}>
              <b>Linha {Number(i) + 1}.</b> {why}
            </p>
          ))}
        </>
      ) : null}
      {perfect && award ? <Celebration award={award} title={tries === 1 ? "Bugs na mão" : "Todos os bugs achados"} detail={`${item.bugs.length} problemas encontrados em ${tries} ${tries === 1 ? "tentativa" : "tentativas"}.`} perfect={tries === 1} onRetry={() => { retry(); setTries(0); }} nextHref={nextHref} /> : null}
    </div>
  );
}
