"use client";

import { useEffect, useState } from "react";
import { PracticeCard } from "./Cards";
import { Glyph } from "./Glyph";
import { useProgress } from "@/lib/progress";
import type { NodeKind, PracticeKind } from "@/content/types";

export interface PracticeRow {
  id: string;
  kind: PracticeKind;
  title: string;
  blurb: string;
  level: string;
  minutes: number;
  lessonTitle: string;
}

export interface PracticeGroup {
  kind: PracticeKind;
  label: string;
  title: string;
  text: string;
  icon: NodeKind;
}

type Tab = PracticeKind | "all";

export default function PracticeTabs({ groups, items }: { groups: PracticeGroup[]; items: PracticeRow[] }) {
  const [tab, setTab] = useState<Tab>("all");
  const practice = useProgress().practice;

  // Permite abrir direto uma aba: /praticar#speed
  useEffect(() => {
    const h = window.location.hash.slice(1) as Tab;
    if (groups.some((g) => g.kind === h)) setTab(h);
  }, [groups]);

  const choose = (t: Tab) => {
    setTab(t);
    // No celular, leva o olhar para a lista de exercícios depois de filtrar.
    if (window.matchMedia("(max-width: 760px)").matches) requestAnimationFrame(() => document.querySelector(".group")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    history.replaceState(null, "", t === "all" ? "/praticar" : `#${t}`);
  };

  const visible = tab === "all" ? groups : groups.filter((g) => g.kind === tab);

  return (
    <>
      <div className="ptabs" role="tablist" aria-label="Tipos de exercício">
        <button type="button" role="tab" aria-selected={tab === "all"} className={tab === "all" ? "on" : ""} onClick={() => choose("all")}>
          Todos <small>{items.length}</small>
        </button>
        {groups.map((g) => {
          const list = items.filter((i) => i.kind === g.kind);
          const done = list.filter((i) => practice[i.id]?.done).length;
          return (
            <button key={g.kind} type="button" role="tab" aria-selected={tab === g.kind} className={tab === g.kind ? "on" : ""} onClick={() => choose(g.kind)}>
              <Glyph kind={g.icon} size={16} />
              {g.label} <small>{done}/{list.length}</small>
            </button>
          );
        })}
      </div>
      {visible.map((g) => (
        <section className="group" key={g.kind} role="tabpanel">
          <h2>{g.title}</h2>
          <p>{g.text}</p>
          <div className="cards">
            {items.filter((i) => i.kind === g.kind).map((p) => (
              <PracticeCard key={p.id} {...p} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
