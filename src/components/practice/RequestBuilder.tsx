"use client";

import { useState } from "react";
import { markPractice, type AwardResult } from "@/lib/progress";
import type { RequestSim } from "@/content/types";
import { Celebration } from "./Celebration";

export default function RequestBuilder({ item, nextHref }: { item: RequestSim; nextHref: string | null }) {
  const [pick, setPick] = useState<number[]>(() => item.fields.map(() => 0));
  const [reply, setReply] = useState<{ status: number; text: string } | null>(null);
  const [sent, setSent] = useState(0);
  const [award, setAward] = useState<AwardResult | null>(null);

  const send = () => {
    const n = sent + 1;
    setSent(n);
    if (pick.every((p, i) => p === item.correct[i])) {
      setReply(item.success);
      setAward(markPractice(item.id, 1, 1, Math.max(12, 30 - 6 * (n - 1)), n === 1));
      return;
    }
    const r = item.replies.find((x) => x.when.every(([f, o]) => pick[f] === o));
    setReply(r ?? item.fallback);
  };
  const change = (f: number, o: number) => {
    if (award) return;
    setPick((p) => p.map((x, i) => (i === f ? o : x)));
  };
  const retry = () => {
    setPick(item.fields.map(() => 0));
    setReply(null);
    setSent(0);
    setAward(null);
  };
  const ok = reply === item.success;

  return (
    <div className="game-wrap wide">
      <p className="lede" style={{ marginTop: 0 }}>{item.situation}</p>
      <div className="callout"><b>Objetivo</b>{item.goal}</div>
      <div className="req-grid">
        <div className="req-form">
          {item.fields.map((f, fi) => (
            <label key={fi} className="req-field">
              <span>{f.label}</span>
              <select value={pick[fi]} onChange={(e) => change(fi, Number(e.target.value))} disabled={!!award}>
                {f.options.map((o, oi) => <option key={oi} value={oi}>{o}</option>)}
              </select>
            </label>
          ))}
          <button type="button" className="btn primary" onClick={send} disabled={!!award}>Enviar requisição</button>
        </div>
        <div className="req-term" aria-live="polite">
          <div className="req-line">
            {item.fields.map((f, fi) => <span key={fi}>{f.options[pick[fi]]}</span>)}
          </div>
          {reply ? (
            <div className={`req-reply ${ok ? "ok" : "err"}`}>
              <b>{reply.status}</b>
              <p>{reply.text}</p>
            </div>
          ) : <p className="hint">A resposta da API aparece aqui.</p>}
        </div>
      </div>
      {award ? <Celebration award={award} title={sent === 1 ? "De primeira" : "Requisição aceita"} detail={`Você enviou ${sent} ${sent === 1 ? "requisição" : "requisições"}.`} perfect={sent === 1} onRetry={retry} nextHref={nextHref} /> : null}
    </div>
  );
}
