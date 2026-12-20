"use client";

import { useState } from "react";
import { markPractice, type AwardResult } from "@/lib/progress";
import type { Story } from "@/content/types";
import { Celebration } from "./Celebration";

export default function StoryGame({ item, nextHref }: { item: Story; nextHref: string | null }) {
  const [path, setPath] = useState<{ node: string; choice?: string }[]>([{ node: item.start }]);
  const [award, setAward] = useState<AwardResult | null>(null);
  const current = path[path.length - 1].node;
  const node = item.nodes[current];

  const choose = (label: string, next: string) => {
    const nxt = item.nodes[next];
    const newPath = [...path.slice(0, -1), { node: current, choice: label }, { node: next }];
    setPath(newPath);
    if (nxt.end) {
      const xp = nxt.end === "good" ? 30 : nxt.end === "ok" ? 18 : 8;
      setAward(markPractice(item.id, nxt.end === "good" ? 1 : 0, 1, xp, nxt.end === "good"));
    }
  };
  const restart = () => {
    setPath([{ node: item.start }]);
    setAward(null);
  };
  const ended = !!node.end;

  return (
    <div className="game-wrap">
      <p className="lede" style={{ marginTop: 0 }}>{item.intro}</p>
      <div className="story-log" aria-live="polite">
        {path.map((p, i) => (
          <div key={i} className={`story-beat${i === path.length - 1 ? " now" : ""}`}>
            <p>{item.nodes[p.node].text}</p>
            {p.choice ? <p className="story-choice">Você escolheu: {p.choice}</p> : null}
          </div>
        ))}
      </div>
      {!ended && node.choices ? (
        <div className="opts" style={{ marginTop: 12 }}>
          {node.choices.map((c, i) => (
            <button key={i} type="button" className="opt" onClick={() => choose(c.label, c.next)}>{c.label}</button>
          ))}
        </div>
      ) : null}
      {ended ? (
        <div className={`callout`} style={{ marginTop: 14, borderColor: node.end === "good" ? "var(--good)" : node.end === "ok" ? "var(--warn)" : "var(--bad)" }}>
          <b>{node.end === "good" ? "Final bom" : node.end === "ok" ? "Final razoável" : "Final ruim"}</b>
          {node.lesson}
        </div>
      ) : null}
      {ended && award ? (
        <Celebration award={award} title={node.end === "good" ? "Missão cumprida" : node.end === "ok" ? "Saiu inteiro, mas dava para melhor" : "Desta vez deu errado"} detail={node.end === "good" ? "Você chegou ao melhor final." : "Jogue de novo e tente outro caminho."} perfect={node.end === "good"} onRetry={restart} nextHref={nextHref} />
      ) : null}
    </div>
  );
}
