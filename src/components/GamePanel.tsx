"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Glyph } from "./Glyph";
import { BADGES, dailyId, earnedBadges, levelInfo, today } from "@/lib/game";
import { PRACTICE } from "@/content/practice";
import { useProgress } from "@/lib/progress";

export default function GamePanel() {
  const { game } = useProgress();
  const info = levelInfo(game.xp);
  const earned = earnedBadges(useProgress());
  // A data só existe no navegador; calculamos depois da hidratação.
  const [daily, setDaily] = useState<{ id: string; done: boolean } | null>(null);
  useEffect(() => setDaily({ id: dailyId(), done: game.dailyDone === today() }), [game.dailyDone]);
  const item = daily ? PRACTICE.find((p) => p.id === daily.id) : null;
  const streakAlive = game.streak.count > 0;

  return (
    <section className="game-panel" aria-label="Seu progresso no jogo">
      <div className="gp-level">
        <div className="gp-top">
          <span className="gp-lv">Nv {info.level}</span>
          <div>
            <b>{info.title}</b>
            <span>{game.xp} XP · faltam {info.to - game.xp} para o nível {info.level + 1}</span>
          </div>
        </div>
        <div className="meter big" role="progressbar" aria-valuenow={info.pct} aria-valuemin={0} aria-valuemax={100}>
          <b style={{ width: `${info.pct}%` }} />
        </div>
        <div className="gp-streak">
          <span className={streakAlive ? "flame on" : "flame"} aria-hidden="true">●</span>
          {streakAlive ? `${game.streak.count} ${game.streak.count === 1 ? "dia" : "dias"} seguidos` : "Pratique hoje para começar uma sequência"}
        </div>
      </div>

      <div className="gp-daily">
        <small>Desafio do dia · XP em dobro</small>
        {item && daily ? (
          daily.done ? (
            <p>
              <b>Concluído.</b> Volte amanhã para um novo desafio.
            </p>
          ) : (
            <>
              <p>
                <b>{item.title}</b>
              </p>
              <Link className="btn primary" href={`/praticar/${item.id}`}>
                Aceitar o desafio
              </Link>
            </>
          )
        ) : (
          <p>&nbsp;</p>
        )}
      </div>

      <div className="gp-badges">
        <small>
          Conquistas {earned.length}/{BADGES.length}
        </small>
        <div className="badge-grid">
          {BADGES.map((b) => {
            const on = earned.includes(b.id);
            return (
              <div key={b.id} className={`badge${on ? " on" : ""}`} title={`${b.title}: ${b.text}`}>
                <Glyph kind={b.icon} size={24} />
                <span>{b.title}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
