"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import Scene from "./Scene";
import { markPractice, type AwardResult } from "@/lib/progress";
import { PRACTICE } from "@/content/practice";
import { AwardNote } from "./practice/Celebration";
import Flashcards from "./practice/Flashcards";
import MatchGame from "./practice/MatchGame";
import OrderGame from "./practice/OrderGame";
import SortGame from "./practice/SortGame";
import SpeedGame from "./practice/SpeedGame";
import BugHunt from "./practice/BugHunt";
import ClozeGame from "./practice/ClozeGame";
import RequestBuilder from "./practice/RequestBuilder";
import DuelGame from "./practice/DuelGame";
import ArchBuilder from "./practice/ArchBuilder";
import LogDebug from "./practice/LogDebug";
import StoryGame from "./practice/StoryGame";
import PatchGame from "./practice/PatchGame";
import ContractGame from "./practice/ContractGame";
import TermGame from "./practice/TermGame";
import DetectiveGame from "./practice/DetectiveGame";
import MemoryGame from "./practice/MemoryGame";
import type { Incident, PracticeItem, Quiz, WeakPoint } from "@/content/types";

function Incidente({ item }: { item: Incident }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [wrongTries, setWrongTries] = useState(0);
  const [award, setAward] = useState<AwardResult | null>(null);
  const opt = picked === null ? null : item.options[picked];
  const metrics = opt?.metrics ?? item.metrics;
  const tone = opt ? (opt.verdict === "good" ? "ok" : opt.verdict === "ok" ? "warn" : "bad") : null;
  const toneColor = tone === "ok" ? "var(--good)" : tone === "warn" ? "var(--warn)" : "var(--bad)";

  const nodes = useMemo(
    () => (tone === "ok" ? item.baseNodes.map((n) => (n.tone === "bad" || n.tone === "warn" ? { ...n, tone: "ok" as const, load: n.load !== undefined ? Math.min(n.load, 45) : n.load } : n)) : item.baseNodes),
    [item, tone],
  );

  const choose = (i: number) => {
    setPicked(i);
    if (item.options[i].verdict === "good") setAward(markPractice(item.id, undefined, undefined, Math.max(15, 30 - 7 * wrongTries), wrongTries === 0));
    else setWrongTries((t) => t + 1);
  };

  return (
    <div className="practice-layout">
      <div className="stage">
        <div className="metrics" aria-live="polite">
          {metrics.map((m) => (
            <div key={m.label} className={`metric m-${m.tone ?? "info"}`}>
              <small>{m.label}</small>
              <b>{m.value}</b>
            </div>
          ))}
        </div>
        <Scene nodes={nodes} flows={item.flows} stepKey={`${item.id}-${picked}`} />
      </div>
      <div className="explain">
        <p>{item.situation}</p>
        <div className="opts">
          {item.options.map((o, i) => (
            <button key={i} type="button" className={`opt${picked === i ? ` ${o.verdict}` : ""}`} onClick={() => choose(i)} aria-pressed={picked === i}>
              {o.label}
            </button>
          ))}
        </div>
        {opt ? (
          <div className="callout" style={{ borderColor: toneColor, background: `color-mix(in srgb, ${toneColor} 11%, transparent)` }}>
            <b>{opt.verdict === "good" ? "Boa escolha" : opt.verdict === "ok" ? "Ajuda, mas não resolve" : "Isso piora ou não resolve"}</b>
            {opt.outcome}
          </div>
        ) : null}
        {award ? <AwardNote award={award} /> : null}
        {opt && opt.verdict !== "good" ? (
          <button className="btn" type="button" onClick={() => setPicked(null)}>
            Tentar outra opção
          </button>
        ) : null}
      </div>
    </div>
  );
}

function PontoFraco({ item }: { item: WeakPoint }) {
  const [sel, setSel] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [tries, setTries] = useState(0);
  const [award, setAward] = useState<AwardResult | null>(null);

  const marked = useMemo(() => {
    if (!checked) return undefined;
    const m: Record<string, "good" | "bad"> = {};
    for (const id of sel) m[id] = item.answers.includes(id) ? "good" : "bad";
    for (const id of item.answers) if (!sel.includes(id)) m[id] = "good";
    return m;
  }, [checked, sel, item.answers]);

  const hit = sel.filter((s) => item.answers.includes(s)).length;
  const wrong = sel.length - hit;
  const missed = item.answers.length - hit;
  const perfect = checked && wrong === 0 && missed === 0;

  const toggle = (id: string) => {
    if (checked) return;
    setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };
  const check = () => {
    setChecked(true);
    setTries(tries + 1);
    if (wrong === 0 && missed === 0) setAward(markPractice(item.id, hit, item.answers.length, Math.max(12, 30 - 6 * tries), tries === 0));
  };

  return (
    <div className="practice-layout">
      <div className="stage">
        <Scene nodes={item.nodes} flows={item.flows} stepKey={item.id} onNodeClick={toggle} selected={sel} marked={marked} />
      </div>
      <div className="explain">
        <p>{item.situation}</p>
        <p style={{ color: "var(--muted)", fontSize: 14 }}>Clique nos nós do diagrama para marcá-los e depois confira.</p>
        <div className="row">
          <button className="btn primary" type="button" onClick={check} disabled={checked || sel.length === 0}>
            Conferir
          </button>
          <button
            className="btn"
            type="button"
            onClick={() => {
              setSel([]);
              setChecked(false);
              setAward(null);
            }}
          >
            Recomeçar
          </button>
        </div>
        {checked ? (
          <>
            <div className={perfect ? "result" : "callout watch"}>
              <b>{perfect ? "Acertou tudo" : "Quase"}</b>
              {perfect ? "Você achou todos os pontos fracos." : `Acertos: ${hit}. Marcações erradas: ${wrong}. Faltaram: ${missed}.`}
            </div>
            {award ? <AwardNote award={award} /> : null}
            {Object.entries(item.explain).map(([id, why]) => (
              <p key={id} style={{ fontSize: 14.5 }}>
                <b>{item.nodes.find((n) => n.id === id)?.label}.</b> {why}
              </p>
            ))}
          </>
        ) : null}
      </div>
    </div>
  );
}

function Questionario({ item }: { item: Quiz }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [award, setAward] = useState<AwardResult | null>(null);
  const total = item.questions.length;
  const finished = Object.keys(answers).length === total;
  const score = Object.entries(answers).filter(([i, a]) => item.questions[+i].answer === a).length;

  const pick = (qi: number, oi: number) => {
    if (answers[qi] !== undefined) return;
    const next = { ...answers, [qi]: oi };
    setAnswers(next);
    if (Object.keys(next).length === total) {
      const s = Object.entries(next).filter(([i, a]) => item.questions[+i].answer === a).length;
      setAward(markPractice(item.id, s, total, s * 6 + (s === total ? 10 : 0), s === total));
    }
  };

  return (
    <div style={{ maxWidth: 760 }}>
      {item.questions.map((q, qi) => {
        const a = answers[qi];
        return (
          <div className="q" key={qi}>
            <h3>
              {qi + 1}. {q.q}
            </h3>
            <div className="opts">
              {q.options.map((o, oi) => (
                <button key={oi} type="button" disabled={a !== undefined} className={`opt${a !== undefined ? (oi === q.answer ? " right" : oi === a ? " wrong" : "") : ""}`} onClick={() => pick(qi, oi)}>
                  {o}
                </button>
              ))}
            </div>
            {a !== undefined ? (
              <p className="outcome">
                {a === q.answer ? "Correto. " : "Não foi dessa vez. "}
                {q.why}
              </p>
            ) : null}
          </div>
        );
      })}
      {finished ? (
        <div className="result">
          <b>
            Você acertou {score} de {total}.
          </b>{" "}
          <Link href="/praticar">Voltar aos exercícios</Link>
          {award ? <AwardNote award={award} /> : null}
        </div>
      ) : null}
    </div>
  );
}

export default function PracticeRunner({ item, lessonTitle, lessonSlug }: { item: PracticeItem; lessonTitle: string; lessonSlug: string }) {
  const idx = PRACTICE.findIndex((p) => p.id === item.id);
  const nextHref = idx >= 0 && idx + 1 < PRACTICE.length ? `/praticar/${PRACTICE[idx + 1].id}` : null;
  return (
    <div className="page">
      <div className="crumb">
        <Link href="/praticar">Praticar</Link> / {lessonTitle}
      </div>
      <h1>{item.title}</h1>
      <p className="lede">{item.blurb}</p>
      <div style={{ marginTop: 18 }}>
        {item.kind === "incident" ? (
          <Incidente item={item} />
        ) : item.kind === "weak" ? (
          <PontoFraco item={item} />
        ) : item.kind === "quiz" ? (
          <Questionario item={item} />
        ) : item.kind === "cards" ? (
          <Flashcards item={item} nextHref={nextHref} />
        ) : item.kind === "match" ? (
          <MatchGame item={item} nextHref={nextHref} />
        ) : item.kind === "order" ? (
          <OrderGame item={item} nextHref={nextHref} />
        ) : item.kind === "sort" ? (
          <SortGame item={item} nextHref={nextHref} />
        ) : item.kind === "speed" ? (
          <SpeedGame item={item} nextHref={nextHref} />
        ) : item.kind === "bug" ? (
          <BugHunt item={item} nextHref={nextHref} />
        ) : item.kind === "cloze" ? (
          <ClozeGame item={item} nextHref={nextHref} />
        ) : item.kind === "request" ? (
          <RequestBuilder item={item} nextHref={nextHref} />
        ) : item.kind === "duel" ? (
          <DuelGame item={item} nextHref={nextHref} />
        ) : item.kind === "arch" ? (
          <ArchBuilder item={item} nextHref={nextHref} />
        ) : item.kind === "log" ? (
          <LogDebug item={item} nextHref={nextHref} />
        ) : item.kind === "story" ? (
          <StoryGame item={item} nextHref={nextHref} />
        ) : item.kind === "contract" ? (
          <ContractGame item={item} nextHref={nextHref} />
        ) : item.kind === "patch" ? (
          <PatchGame item={item} nextHref={nextHref} />
        ) : item.kind === "term" ? (
          <TermGame item={item} nextHref={nextHref} />
        ) : item.kind === "detective" ? (
          <DetectiveGame item={item} nextHref={nextHref} />
        ) : (
          <MemoryGame item={item} nextHref={nextHref} />
        )}
      </div>
      <p style={{ marginTop: 22, color: "var(--muted)" }}>
        Quer rever a teoria? <Link href={`/aprender/${lessonSlug}`}>Abrir a lição “{lessonTitle}”</Link>.
      </p>
    </div>
  );
}
