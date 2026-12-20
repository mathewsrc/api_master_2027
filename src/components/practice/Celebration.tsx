"use client";

import Link from "next/link";
import { cssVars } from "@/lib/css";
import type { AwardResult } from "@/lib/progress";

/** Chuva de confete só com CSS. As posições são fixas (sem aleatoriedade) para não divergir entre servidor e navegador. */
function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 28 }, (_, i) => (
        <i key={i} style={cssVars({ "--x": `${(i * 37) % 100}%`, "--d": `${0.9 + ((i * 13) % 10) / 10}s`, "--h": `${(i * 47) % 360}`, "--r": `${(i * 53) % 360}deg` })} />
      ))}
    </div>
  );
}

export function Celebration(props: {
  award: AwardResult;
  title: string;
  detail: string;
  perfect: boolean;
  onRetry?: () => void;
  nextHref: string | null;
}) {
  const { award } = props;
  return (
    <div className="celebrate" role="status">
      {props.perfect ? <Confetti /> : null}
      <div className="cel-head">
        <span className={`cel-medal${props.perfect ? " gold" : ""}`} aria-hidden="true">
          {props.perfect ? "★" : "✓"}
        </span>
        <div>
          <b>{props.title}</b>
          <span>{props.detail}</span>
        </div>
      </div>
      <div className="cel-xp">
        <span className="xp-pill">+{award.gained} XP</span>
        {award.bonus ? <span className="chip done">Desafio do dia: XP em dobro</span> : null}
        {award.gained === 0 ? <span className="cel-note">Você já tinha uma pontuação igual ou melhor aqui.</span> : null}
      </div>
      {award.leveledUp ? (
        <div className="levelup">
          Subiu para o nível {award.level}: <b>{award.title}</b>
        </div>
      ) : null}
      <div className="row">
        {props.onRetry ? (
          <button type="button" className="btn" onClick={props.onRetry}>
            Jogar de novo
          </button>
        ) : null}
        {props.nextHref ? (
          <Link className="btn primary" href={props.nextHref}>
            Próximo exercício →
          </Link>
        ) : null}
        <Link className="btn" href="/praticar">
          Todos os exercícios
        </Link>
      </div>
    </div>
  );
}

/** Aviso curto de XP para os exercícios clássicos. */
export function AwardNote({ award }: { award: AwardResult }) {
  return (
    <div className="award-note">
      <span className="xp-pill">+{award.gained} XP</span>
      {award.bonus ? <span className="chip done">XP em dobro hoje</span> : null}
      {award.leveledUp ? <span className="chip done">Nível {award.level}: {award.title}</span> : null}
    </div>
  );
}
