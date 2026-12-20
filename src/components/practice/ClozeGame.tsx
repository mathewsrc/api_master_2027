"use client";

import { useMemo, useState } from "react";
import { shuffleDifferent } from "@/lib/game";
import { markPractice, type AwardResult } from "@/lib/progress";
import type { Cloze } from "@/content/types";
import { Celebration } from "./Celebration";

export default function ClozeGame({ item, nextHref }: { item: Cloze; nextHref: string | null }) {
  const n = item.answers.length;
  const bank = useMemo(() => shuffleDifferent([...item.answers, ...item.distractors].map((t, i) => ({ t, i })), item.id), [item]);
  const [fill, setFill] = useState<(number | null)[]>(() => Array(n).fill(null)); // índice no banco
  const [focus, setFocus] = useState(0);
  const [checked, setChecked] = useState(false);
  const [tries, setTries] = useState(0);
  const [award, setAward] = useState<AwardResult | null>(null);

  const used = new Set(fill.filter((x): x is number => x !== null));
  const textOf = (slot: number) => (fill[slot] === null ? null : bank[fill[slot] as number].t);
  const okSlot = (slot: number) => textOf(slot) === item.answers[slot];
  const allRight = fill.every((_, s) => okSlot(s));

  const put = (b: number) => {
    if (checked || used.has(b)) return;
    const slot = fill[focus] === null ? focus : fill.findIndex((x) => x === null);
    if (slot < 0) return;
    const next = fill.slice();
    next[slot] = b;
    setFill(next);
    const nxt = next.findIndex((x) => x === null);
    setFocus(nxt < 0 ? slot : nxt);
  };
  const clear = (s: number) => {
    if (checked) return;
    const next = fill.slice();
    next[s] = null;
    setFill(next);
    setFocus(s);
  };
  const check = () => {
    setChecked(true);
    setTries(tries + 1);
    if (allRight) setAward(markPractice(item.id, n, n, Math.max(12, 30 - 6 * tries), tries === 0));
  };
  const retry = () => {
    setFill(Array(n).fill(null));
    setFocus(0);
    setChecked(false);
    setAward(null);
  };

  return (
    <div className="game-wrap wide">
      <p className="lede" style={{ marginTop: 0 }}>{item.situation}</p>
      <div className="codebox static" aria-label={`Código ${item.language}`}>
        {item.template.map((line, li) => (
          <div className="codeline plain" key={li}>
            <span className="ln">{li + 1}</span>
            <code>
              {line.split(/(\[\[\d+\]\])/).map((part, pi) => {
                const m = /^\[\[(\d+)\]\]$/.exec(part);
                if (!m) return <span key={pi}>{part}</span>;
                const s = Number(m[1]);
                const t = textOf(s);
                const cls = `slotbox${focus === s && !checked ? " focus" : ""}${checked ? (okSlot(s) ? " good" : " bad") : ""}`;
                return (
                  <button key={pi} type="button" className={cls} onClick={() => (t ? clear(s) : setFocus(s))} aria-label={`Lacuna ${s + 1}`}>
                    {t ?? "      "}
                  </button>
                );
              })}
            </code>
          </div>
        ))}
      </div>
      <h3 className="col-title" style={{ marginTop: 16 }}>Peças</h3>
      <div className="bank">
        {bank.map((b, bi) => (
          <button key={bi} type="button" className="chipstep mono" disabled={used.has(bi) || checked} onClick={() => put(bi)}>
            {b.t}
          </button>
        ))}
      </div>
      <div className="row" style={{ marginTop: 14 }}>
        <button type="button" className="btn primary" disabled={checked || fill.some((x) => x === null)} onClick={check}>Conferir</button>
        <button type="button" className="btn" onClick={retry}>Limpar</button>
      </div>
      {checked ? (
        <>
          {!allRight ? <div className="callout watch" style={{ marginTop: 14 }}><b>Quase</b>{fill.filter((_, s) => okSlot(s)).length} de {n} lacunas certas. Clique em Limpar para tentar de novo.</div> : null}
          {allRight ? item.why.map((w, i) => <p key={i} style={{ fontSize: 14.5 }}><b>Lacuna {i + 1}: <code>{item.answers[i]}</code>.</b> {w}</p>) : null}
        </>
      ) : null}
      {allRight && checked && award ? <Celebration award={award} title={tries === 1 ? "Lacunas perfeitas" : "Lacunas preenchidas"} detail={`${n} lacunas em ${tries} ${tries === 1 ? "tentativa" : "tentativas"}.`} perfect={tries === 1} onRetry={() => { retry(); setTries(0); }} nextHref={nextHref} /> : null}
    </div>
  );
}
