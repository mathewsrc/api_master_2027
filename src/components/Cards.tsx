"use client";

import Link from "next/link";
import type { NodeKind } from "@/content/types";
import { Glyph } from "./Glyph";
import { cssVars } from "@/lib/css";
import { useProgress } from "@/lib/progress";

export function LessonCard(props: { slug: string; title: string; summary: string; level: string; minutes: number; steps: number; color: string; icon: NodeKind }) {
  const p = useProgress().lessons[props.slug];
  return (
    <Link href={`/aprender/${props.slug}`} className="card" style={cssVars({ "--c": props.color })}>
      <span className="card-ic"><Glyph kind={props.icon} size={26} /></span>
      <h3>{props.title}</h3>
      <p>{props.summary}</p>
      <div className="meta">
        {p?.done ? <span className="chip done">Concluída</span> : p ? <span className="chip">Passo {p.max + 1}/{props.steps}</span> : <span className="chip">Nova</span>}
        <span>{props.level}</span>
        <span>{props.minutes} min</span>
      </div>
    </Link>
  );
}

export function PracticeCard(props: { kind: "incident" | "weak" | "quiz"; id: string; title: string; blurb: string; level: string; minutes: number; lessonTitle: string }) {
  const p = useProgress().practice[props.id];
  return (
    <Link href={`/praticar/${props.id}`} className="card">
      <span className="card-ic"><Glyph kind={props.kind === "incident" ? "monitor" : props.kind === "weak" ? "shield" : "doc"} size={26} /></span>
      <h3>{props.title}</h3>
      <p>{props.blurb}</p>
      <div className="meta">
        {p?.done ? <span className="chip done">{p.total ? `${p.score}/${p.total}` : "Feito"}</span> : null}
        <span>{props.lessonTitle}</span>
        <span>{props.level}</span>
        <span>{props.minutes} min</span>
      </div>
    </Link>
  );
}

export function PracticeCount({ total }: { total: number }) {
  const n = Object.values(useProgress().practice).filter((p) => p.done).length;
  return <span className="chip done">{n} de {total} feitos</span>;
}
