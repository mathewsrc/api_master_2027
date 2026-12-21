"use client";

import { useMemo, useState } from "react";
import { GLOSSARY } from "@/content/glossary";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export default function GlossaryList() {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const n = norm(q.trim());
    return [...GLOSSARY].sort((a, b) => a.termo.localeCompare(b.termo, "pt")).filter((t) => !n || norm(`${t.termo} ${t.def}`).includes(n));
  }, [q]);
  return (
    <>
      <input className="glossary-search" type="search" placeholder="Buscar um termo" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar no glossário" />
      <div className="glossary-list">
        {list.map((t) => (
          <article key={t.id} id={t.id}>
            <h3>{t.termo}</h3>
            <p>{t.def}</p>
          </article>
        ))}
        {!list.length ? <p>Nenhum termo encontrado.</p> : null}
      </div>
    </>
  );
}
