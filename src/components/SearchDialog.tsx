"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SearchEntry } from "@/content/nav";

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function SearchDialog({ entries, onClose }: { entries: SearchEntry[]; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);

  const results = useMemo(() => {
    const terms = norm(q).split(/\s+/).filter(Boolean);
    const list = terms.length ? entries.filter((e) => terms.every((t) => norm(`${e.title} ${e.text}`).includes(t))) : entries.slice(0, 8);
    return list.slice(0, 12);
  }, [q, entries]);

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <div className="search-back" onMouseDown={onClose} role="presentation">
      <div className="search-box" role="dialog" aria-modal="true" aria-label="Buscar no curso" onMouseDown={(e) => e.stopPropagation()}>
        <input
          ref={input}
          value={q}
          placeholder="Buscar: OAuth, rate limiting, JWT, 429…"
          aria-label="Buscar"
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") onClose();
            else if (e.key === "ArrowDown") (e.preventDefault(), setActive((a) => Math.min(results.length - 1, a + 1)));
            else if (e.key === "ArrowUp") (e.preventDefault(), setActive((a) => Math.max(0, a - 1)));
            else if (e.key === "Enter" && results[active]) go(results[active].href);
          }}
        />
        <ul>
          {results.length === 0 ? <li style={{ padding: 14, color: "var(--muted)" }}>Nada encontrado. Tente outra palavra.</li> : null}
          {results.map((r, i) => (
            <li key={r.href + r.title}>
              <a
                href={r.href}
                className={i === active ? "active" : ""}
                onClick={(e) => {
                  e.preventDefault();
                  go(r.href);
                }}
              >
                {r.title}
                <small>{r.hint}</small>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
