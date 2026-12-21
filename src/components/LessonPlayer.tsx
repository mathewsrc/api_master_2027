"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Scene from "./Scene";
import { resolveScene } from "@/lib/scene";
import { markLessonStep } from "@/lib/progress";
import type { Lesson } from "@/content/types";
import { PLAIN } from "@/content/plain";
import { annotate, termsIn, termById } from "@/content/glossary";

interface Props {
  lesson: Lesson;
  moduleTitle: string;
  moduleNumber: string;
  lessonIndex: number;
  lessonCount: number;
  prev: { slug: string; title: string } | null;
  next: { slug: string; title: string } | null;
}

const TAG_LABEL: Record<string, string> = { problema: "Problema", ideia: "Ideia", solução: "Solução", caso: "Caso", resumo: "Resumo" };

export default function LessonPlayer({ lesson, moduleTitle, moduleNumber, lessonIndex, lessonCount, prev, next }: Props) {
  const total = lesson.steps.length;
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [seen, setSeen] = useState(0);
  const ready = useRef(false);

  // Lê o passo inicial de #passo-N.
  useEffect(() => {
    const m = /^#passo-(\d+)$/.exec(window.location.hash);
    if (m) {
      const n = Math.min(total, Math.max(1, Number(m[1]))) - 1;
      setStep(n);
      setSeen(n);
    }
    ready.current = true;
  }, [total]);

  // Salva progresso e mantém o hash.
  useEffect(() => {
    if (!ready.current) return;
    markLessonStep(lesson.slug, step, total);
    setSeen((s) => Math.max(s, step));
    window.history.replaceState(null, "", `#passo-${step + 1}`);
  }, [step, lesson.slug, total]);

  const go = useCallback((n: number) => setStep(Math.min(total - 1, Math.max(0, n))), [total]);
  const replay = useCallback(() => setReplayKey((k) => k + 1), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
      if (e.key === "ArrowRight") go(step + 1);
      else if (e.key === "ArrowLeft") go(step - 1);
      else if (e.key.toLowerCase() === "r") replay();
      else if (e.key === " " && !(t && t.tagName === "BUTTON")) {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, replay, step]);

  const scene = useMemo(() => resolveScene(lesson, step), [lesson, step]);
  const s = lesson.steps[step];
  const stepKey = `${step}-${replayKey}`;
  const learned = Math.floor(((seen + 1) / total) * lesson.learn.length);
  const plain = PLAIN[lesson.slug];
  const [openTerm, setOpenTerm] = useState<string | null>(null);
  useEffect(() => setOpenTerm(null), [step]);
  // Os termos técnicos de cada passo viram botões: tocar mostra a definição.
  const text = useMemo(() => {
    const used = new Set<string>();
    return { body: s.body.map((p) => annotate(p, used)), idea: s.idea ? annotate(s.idea, used) : "", watch: s.watch ? annotate(s.watch, used) : "" };
  }, [s]);
  const lessonTerms = useMemo(() => termsIn(lesson.steps.flatMap((x) => [...x.body, x.idea ?? "", x.watch ?? ""])), [lesson]);
  const term = openTerm ? termById(openTerm) : null;
  const onExplainClick = (e: { target: EventTarget }) => {
    const b = (e.target as HTMLElement).closest("button.gl") as HTMLElement | null;
    if (b) setOpenTerm((cur) => (cur === b.dataset.t ? null : b.dataset.t ?? null));
  };

  return (
    <div className="page">
      <div className="crumb">
        {moduleNumber}. {moduleTitle} / Lição {lessonIndex + 1} de {lessonCount}
      </div>
      <div className="lesson-head">
        <div>
          <h1>{lesson.title}</h1>
          <p className="lede" style={{ margin: 0 }}>
            {lesson.summary}
          </p>
        </div>
        <div className="chips">
          <span className="chip warn">{lesson.minutes} min</span>
          <span className="chip">{lesson.level}</span>
          <span className="chip">{total} passos</span>
        </div>
      </div>

      {plain ? (
        <details className="plain" open>
          <summary>Em palavras simples</summary>
          <p>{plain.simples}</p>
          <p className="analogy"><b>Uma comparação:</b> {plain.analogia}</p>
          {plain.antes ? <p className="before"><b>Antes de começar:</b> {plain.antes}</p> : null}
        </details>
      ) : null}

      <div className="lesson">
        <div>
          <div className="stage">
            <div className="metrics" aria-live="polite">
              {scene.metrics.map((m) => (
                <div key={m.label} className={`metric m-${m.tone ?? "info"}`}>
                  <small>{m.label}</small>
                  <b>{m.value}</b>
                </div>
              ))}
            </div>
            <div className="stage-bar">
              <button className="icon-btn" type="button" onClick={replay} title="Repetir (R)">
                ↻ Repetir
              </button>
              <button className="icon-btn" type="button" onClick={() => setPaused((p) => !p)} title="Pausar (Espaço)" aria-pressed={paused}>
                {paused ? "▶ Continuar" : "❚❚ Pausar"}
              </button>
            </div>
            <Scene key={replayKey} nodes={scene.nodes} flows={scene.flows} stepKey={stepKey} paused={paused} />
            <div className="legend">
              <span><i style={{ background: "var(--flow-req)" }} />requisição</span>
              <span><i style={{ background: "var(--flow-res)" }} />resposta</span>
              <span><i style={{ background: "var(--warn)" }} />baixa prioridade</span>
              <span><i style={{ background: "var(--bad)" }} />bloqueada ou ataque</span>
            </div>
          </div>
        </div>

        <aside className="side-panel">
          <div className="explain" onClick={onExplainClick}>
            <div className="top">
              <span>
                Passo {step + 1} / {total}
              </span>
              <span className={`tag ${s.tag}`}>{TAG_LABEL[s.tag]}</span>
            </div>
            <h2>{s.title}</h2>
            {term ? (
              <div className="gloss-pop" role="note">
                <b>{term.termo}</b>
                <span>{term.def}</span>
                <button type="button" onClick={() => setOpenTerm(null)} aria-label="Fechar definição">×</button>
              </div>
            ) : null}
            {text.body.map((p, i) => (
              <p key={i} dangerouslySetInnerHTML={{ __html: p }} />
            ))}
            {s.idea ? (
              <div className="callout">
                <b>Ideia-chave</b>
                <span dangerouslySetInnerHTML={{ __html: text.idea }} />
              </div>
            ) : null}
            {s.watch ? (
              <div className="callout watch">
                <b>Atenção</b>
                <span dangerouslySetInnerHTML={{ __html: text.watch }} />
              </div>
            ) : null}
            <div className="nav-row">
              <button className="btn" type="button" onClick={() => go(step - 1)} disabled={step === 0}>
                ← Voltar
              </button>
              <button className="btn primary" type="button" onClick={() => go(step + 1)} disabled={step === total - 1}>
                {step < total - 1 ? `Próximo: ${lesson.steps[step + 1].short} →` : "Fim da lição"}
              </button>
            </div>
            <div className="hint">
              <kbd>←</kbd> <kbd>→</kbd> passos · <kbd>R</kbd> repetir · <kbd>Espaço</kbd> pausar
            </div>
          </div>
          <div className="learn">
            <h3>Você vai aprender</h3>
            <ul>
              {lesson.learn.map((t, i) => (
                <li key={t} className={i < learned ? "got" : ""}>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          {lessonTerms.length ? (
            <details className="learn terms">
              <summary>Termos desta lição ({lessonTerms.length})</summary>
              <dl>
                {lessonTerms.map((t) => (
                  <div key={t.id}>
                    <dt>{t.termo}</dt>
                    <dd>{t.def}</dd>
                  </div>
                ))}
              </dl>
              <Link href="/glossario">Ver o glossário completo →</Link>
            </details>
          ) : null}
        </aside>
      </div>

      <div className="timeline">
        <div className="head">
          <span>Nesta lição</span>
          <span>
            Passo {step + 1} de {total}
          </span>
        </div>
        <div className="tl" role="tablist">
          {lesson.steps.map((st, i) => (
            <button key={i} type="button" role="tab" aria-selected={i === step} className={i === step ? "on" : i <= seen ? "seen" : ""} onClick={() => go(i)}>
              <span className="n">{i + 1}</span>
              {st.short}
            </button>
          ))}
        </div>
      </div>

      {step === total - 1 ? (
        <div className="lesson-end">
          {next ? (
            <Link className="cta" href={`/aprender/${next.slug}`}>
              Próxima lição: {next.title} →
            </Link>
          ) : null}
          <Link className="cta ghost" href="/praticar">
            Ir para Praticar
          </Link>
          {prev ? (
            <Link className="cta ghost" href={`/aprender/${prev.slug}`}>
              ← {prev.title}
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
