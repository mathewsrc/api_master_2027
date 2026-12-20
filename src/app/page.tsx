import { Glyph } from "@/components/Glyph";
import Link from "next/link";
import { cssVars } from "@/lib/css";
import { MODULES } from "@/content/modules";
import { LESSONS } from "@/content/lessons";
import { LessonCard } from "@/components/Cards";

export default function Home() {
  return (
    <div className="page">
      <section className="hero">
        <h1>Aprenda APIs vendo o tráfego se mover.</h1>
        <p className="lede">
          Design, segurança, confiabilidade e governança de APIs em português. Cada lição é um diagrama animado que você percorre passo a passo, e cada módulo tem exercícios para colocar em prática.
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link className="cta" href={`/aprender/${LESSONS[0].slug}`}>
            Começar pela primeira lição →
          </Link>
          <Link className="cta ghost" href="/praticar">
            Ir direto para os exercícios
          </Link>
        </div>
      </section>

      {MODULES.map((m) => {
        const lessons = LESSONS.filter((l) => l.module === m.id);
        if (!lessons.length) return null;
        return (
          <section className="mod-block" key={m.id} style={cssVars({ "--c": m.color })}>
            <div className="mod-head">
              <span className="mod-ic big"><Glyph kind={m.icon} size={28} animated /></span>
              <span className="num">{m.number}</span>
              <h2>{m.title}</h2>
            </div>
            <div className="cards">
              {lessons.map((l) => (
                <LessonCard key={l.slug} slug={l.slug} title={l.title} summary={l.summary} level={l.level} minutes={l.minutes} steps={l.steps.length} color={m.color} icon={m.icon} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
