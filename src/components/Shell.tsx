"use client";

import { Glyph } from "./Glyph";
import Link from "next/link";
import { cssVars } from "@/lib/css";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useProgress, resetProgress, markBadgesSeen } from "@/lib/progress";
import { BADGES, earnedBadges, levelInfo } from "@/lib/game";
import SearchDialog from "./SearchDialog";
import type { NavModule, SearchEntry } from "@/content/nav";

export default function Shell({ nav, search, children }: { nav: NavModule[]; search: SearchEntry[]; children: React.ReactNode }) {
  const path = usePathname() ?? "/";
  const progress = useProgress();
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const contentRef = useRef<HTMLElement>(null);

  const total = nav.reduce((n, m) => n + m.lessons.length, 0);
  const lv = levelInfo(progress.game.xp);
  const newBadges = earnedBadges(progress).filter((b) => !progress.game.seenBadges.includes(b));
  const toast = newBadges.length ? BADGES.find((b) => b.id === newBadges[0]) : null;
  const done = Object.values(progress.lessons).filter((l) => l.done).length;

  // Abre o módulo da lição atual.
  useEffect(() => {
    const m = nav.find((mod) => mod.lessons.some((l) => path === `/aprender/${l.slug}`));
    if (m) setExpanded((e) => ({ ...e, [m.id]: true }));
    setOpen(false);
    // O conteúdo rola dentro deste contêiner, então voltamos ao topo a cada rota.
    contentRef.current?.scrollTo(0, 0);
  }, [path, nav]);

  useEffect(() => {
    const t = localStorage.getItem("api-master:theme");
    if (t) document.documentElement.setAttribute("data-theme", t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearching(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleTheme = () => {
    const root = document.documentElement;
    const cur = root.getAttribute("data-theme") ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = cur === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("api-master:theme", next);
    } catch {}
  };

  const tabs = [
    { href: "/", label: "Aprender", active: path === "/" || path.startsWith("/aprender") },
    { href: "/praticar", label: "Praticar", active: path.startsWith("/praticar") },
    { href: "/cheatsheets", label: "Cheatsheets", active: path.startsWith("/cheatsheets") },
    { href: "/glossario", label: "Glossário", active: path.startsWith("/glossario") },
  ];

  return (
    <div className="shell">
      <header className="topbar">
        <button className="icon-btn menu-btn" type="button" onClick={() => setOpen((o) => !o)} aria-label="Abrir trilha" aria-expanded={open}>
          ☰
        </button>
        <Link href="/" className="brand">
          <i aria-hidden="true">{"{ }"}</i>API Master
        </Link>
        <nav className="tabs" aria-label="Seções">
          {tabs.map((t) => (
            <Link key={t.href} href={t.href} aria-current={t.active ? "page" : undefined}>
              {t.label}
            </Link>
          ))}
        </nav>
        <div className="top-actions">
          <Link href="/praticar" className="xp-chip" title={`${lv.title} · ${progress.game.xp} XP`}>
            Nv {lv.level} · {progress.game.xp} XP
          </Link>
          <button className="icon-btn" type="button" onClick={() => setSearching(true)}>
            Buscar <kbd>Ctrl K</kbd>
          </button>
          <button className="icon-btn" type="button" onClick={toggleTheme} aria-label="Alternar tema claro e escuro">
            Tema
          </button>
        </div>
      </header>
      {toast ? (
        <div className="toast" role="status">
          <Glyph kind={toast.icon} size={28} animated />
          <div>
            <b>Conquista: {toast.title}</b>
            <span>{toast.text}</span>
          </div>
          <button type="button" className="btn" onClick={markBadgesSeen}>
            Ok
          </button>
        </div>
      ) : null}
      <div className="mobile-tabs">
        {tabs.map((t) => (
          <Link key={t.href} href={t.href} aria-current={t.active ? "page" : undefined}>
            {t.label}
          </Link>
        ))}
      </div>

      <aside className={`sidebar${open ? " open" : ""}`} aria-label="Trilha do curso">
        <div className="side-title">
          <span>Trilha</span>
          <span>{total} lições</span>
        </div>
        {nav.map((m) => {
          const doneIn = m.lessons.filter((l) => progress.lessons[l.slug]?.done).length;
          const isOpen = !!expanded[m.id];
          return (
            <div className="mod" key={m.id} style={cssVars({ "--c": m.color })}>
              <button type="button" onClick={() => setExpanded((e) => ({ ...e, [m.id]: !isOpen }))} aria-expanded={isOpen}>
                <span className="mod-ic"><Glyph kind={m.icon} size={18} animated={isOpen} /></span>
                {m.number}. {m.title}
                <span className="count">
                  {doneIn}/{m.lessons.length}
                </span>
              </button>
              {isOpen ? (
                <ul>
                  {m.lessons.map((l) => {
                    const href = `/aprender/${l.slug}`;
                    return (
                      <li key={l.slug}>
                        <Link href={href} aria-current={path === href ? "page" : undefined}>
                          <span className={`tick${progress.lessons[l.slug]?.done ? " done" : ""}`}>{progress.lessons[l.slug]?.done ? "✓" : ""}</span>
                          {l.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          );
        })}
        <div className="side-progress">
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Progresso</span>
            <span>
              {done} / {total}
            </span>
          </div>
          <div className="bar">
            <b style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
          </div>
          <button type="button" className="icon-btn" style={{ marginTop: 10, padding: "3px 8px", fontSize: 12 }} onClick={() => confirm("Apagar todo o progresso salvo neste navegador?") && resetProgress()}>
            Zerar progresso
          </button>
        </div>
      </aside>

      <main className="content" ref={contentRef}>
        {children}
      </main>
      {searching ? <SearchDialog entries={search} onClose={() => setSearching(false)} /> : null}
    </div>
  );
}
