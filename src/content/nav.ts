import type { NodeKind } from "./types";
import { MODULES } from "./modules";
import { LESSONS } from "./lessons";
import { PRACTICE } from "./practice";
import { CHEATSHEETS } from "./cheatsheets";
import { GLOSSARY } from "./glossary";

export interface NavModule {
  id: string;
  icon: NodeKind;
  number: string;
  title: string;
  color: string;
  lessons: { slug: string; title: string }[];
}

export interface SearchEntry {
  title: string;
  hint: string;
  href: string;
  text: string;
}

export function buildNav(): NavModule[] {
  return MODULES.map((m) => ({
    ...m,
    lessons: LESSONS.filter((l) => l.module === m.id).map((l) => ({ slug: l.slug, title: l.title })),
  }));
}

export function buildSearch(): SearchEntry[] {
  return [
    ...LESSONS.map((l) => ({
      title: l.title,
      hint: "Lição",
      href: `/aprender/${l.slug}`,
      text: [l.title, l.summary, ...l.keywords, ...l.learn].join(" "),
    })),
    ...PRACTICE.map((p) => ({
      title: p.title,
      hint: "Praticar",
      href: `/praticar/${p.id}`,
      text: [p.title, p.blurb].join(" "),
    })),
    ...GLOSSARY.map((t) => ({ title: t.termo, hint: "Glossário", href: `/glossario#${t.id}`, text: `${t.termo} ${t.match.join(" ")} ${t.def}` })),
    ...CHEATSHEETS.map((c) => ({
      title: c.title,
      hint: "Cheatsheet",
      href: `/cheatsheets#${c.id}`,
      text: [c.title, c.topic, ...c.rows.map((r) => `${r.k} ${r.v}`)].join(" "),
    })),
  ];
}
