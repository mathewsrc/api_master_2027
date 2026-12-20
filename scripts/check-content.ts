// Valida a consistência do conteúdo antes do build: npm run check:content
import { LESSONS } from "../src/content/lessons";
import { MODULES } from "../src/content/modules";
import { PRACTICE } from "../src/content/practice";
import { CHEATSHEETS } from "../src/content/cheatsheets";
import { resolveScene } from "../src/lib/scene";
import type { SceneNode } from "../src/content/types";

const errors: string[] = [];
const err = (msg: string) => errors.push(msg);
const uniq = (label: string, ids: string[]) => {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) err(`${label}: id repetido "${id}"`);
    seen.add(id);
  }
};

const inBounds = (n: SceneNode) => n.x >= 80 && n.x <= 720 && n.y >= 50 && n.y <= 390;

uniq("lições", LESSONS.map((l) => l.slug));
uniq("praticar", PRACTICE.map((p) => p.id));
uniq("cheatsheets", CHEATSHEETS.map((c) => c.id));

const moduleIds = new Set(MODULES.map((m) => m.id));
const slugs = new Set(LESSONS.map((l) => l.slug));

for (const l of LESSONS) {
  const ctx = `lição ${l.slug}`;
  if (!moduleIds.has(l.module)) err(`${ctx}: módulo desconhecido "${l.module}"`);
  if (l.steps.length < 5) err(`${ctx}: poucos passos (${l.steps.length})`);
  const baseIds = new Set(l.baseNodes.map((n) => n.id));
  uniq(`${ctx} nós`, l.baseNodes.map((n) => n.id));
  l.baseNodes.forEach((n) => inBounds(n) || err(`${ctx}: nó ${n.id} fora dos limites (${n.x},${n.y})`));
  l.steps.forEach((s, i) => {
    const sc = `${ctx} passo ${i + 1}`;
    if (s.short.length > 16) err(`${sc}: "short" longo demais (${s.short.length})`);
    if (!s.body.length) err(`${sc}: sem texto`);
    for (const id of Object.keys(s.scene.nodes ?? {})) baseIds.has(id) || err(`${sc}: patch em nó inexistente "${id}"`);
    const resolved = resolveScene(l, i);
    const ids = new Set(resolved.nodes.map((n) => n.id));
    resolved.nodes.forEach((n) => inBounds(n) || err(`${sc}: nó ${n.id} fora dos limites`));
    for (const fl of s.scene.flows ?? []) {
      if (!ids.has(fl.from) || !ids.has(fl.to)) err(`${sc}: fluxo ${fl.from} → ${fl.to} usa nó oculto ou inexistente`);
    }
    if (!resolved.metrics.length) err(`${sc}: sem métricas`);
  });
  if (l.learn.length < 3) err(`${ctx}: lista "learn" curta`);
}

for (const p of PRACTICE) {
  const ctx = `praticar ${p.id}`;
  if (!slugs.has(p.lesson)) err(`${ctx}: lição inexistente "${p.lesson}"`);
  if (p.kind === "incident") {
    const ids = new Set(p.baseNodes.map((n) => n.id));
    p.flows.forEach((fl) => ids.has(fl.from) && ids.has(fl.to) || err(`${ctx}: fluxo inválido`));
    if (!p.options.some((o) => o.verdict === "good")) err(`${ctx}: nenhuma opção correta`);
    p.options.forEach((o, i) => o.metrics?.length || err(`${ctx}: opção ${i + 1} sem métricas`));
  } else if (p.kind === "weak") {
    const ids = new Set(p.nodes.map((n) => n.id));
    p.answers.forEach((a) => ids.has(a) || err(`${ctx}: resposta "${a}" inexistente`));
    Object.keys(p.explain).forEach((k) => ids.has(k) || err(`${ctx}: explicação para nó inexistente "${k}"`));
    p.flows.forEach((fl) => ids.has(fl.from) && ids.has(fl.to) || err(`${ctx}: fluxo inválido`));
  } else if (p.kind === "quiz" || p.kind === "speed") {
    p.questions.forEach((q, i) => {
      if (q.answer < 0 || q.answer >= q.options.length) err(`${ctx}: pergunta ${i + 1} com resposta fora do intervalo`);
    });
    const dist = p.questions.map((q) => q.answer);
    if (new Set(dist).size === 1) err(`${ctx}: todas as respostas na mesma posição`);
    if (p.kind === "speed" && (p.questions.length < 6 || p.secondsPerQuestion < 8)) err(`${ctx}: rodada precisa de 6+ perguntas e 8s+ por pergunta`);
  } else if (p.kind === "cards") {
    if (p.cards.length < 6) err(`${ctx}: baralho com menos de 6 cartas`);
  } else if (p.kind === "match") {
    if (p.pairs.length < 4) err(`${ctx}: menos de 4 pares`);
    if (new Set(p.pairs.map((x) => x.left)).size !== p.pairs.length || new Set(p.pairs.map((x) => x.right)).size !== p.pairs.length) err(`${ctx}: pares repetidos`);
  } else if (p.kind === "order") {
    if (p.steps.length < 4) err(`${ctx}: menos de 4 etapas`);
  } else if (p.kind === "bug") {
    p.bugs.forEach((b) => (b >= 0 && b < p.code.length) || err(`${ctx}: linha ${b} inexistente`));
    p.bugs.forEach((b) => p.explain[b] || err(`${ctx}: sem explicação para a linha ${b + 1}`));
    if (p.bugs.length < 1 || p.bugs.length > p.code.length / 2) err(`${ctx}: quantidade de bugs estranha`);
  } else if (p.kind === "cloze") {
    const slots = p.template.join("\n").match(/\[\[\d+\]\]/g) ?? [];
    if (slots.length !== p.answers.length) err(`${ctx}: ${slots.length} lacunas no template e ${p.answers.length} respostas`);
    p.answers.forEach((_, i) => p.template.join("\n").includes(`[[${i}]]`) || err(`${ctx}: lacuna ${i} ausente`));
    if (p.why.length !== p.answers.length) err(`${ctx}: "why" deve ter uma entrada por lacuna`);
    const pieces = [...p.answers, ...p.distractors];
    if (new Set(pieces).size !== pieces.length) err(`${ctx}: peças repetidas`);
  } else if (p.kind === "request") {
    if (p.correct.length !== p.fields.length) err(`${ctx}: "correct" deve ter um valor por campo`);
    p.fields.forEach((f, i) => (p.correct[i] >= 0 && p.correct[i] < f.options.length) || err(`${ctx}: campo ${i} com opção correta inválida`));
    p.replies.forEach((r) => r.when.forEach(([f, o]) => (p.fields[f] && o >= 0 && o < p.fields[f].options.length) || err(`${ctx}: regra com campo/opção inválido`)));
    if (p.replies.some((r) => r.when.every(([f, o]) => p.correct[f] === o) && r.when.length === p.fields.length)) err(`${ctx}: uma regra captura a combinação correta`);
  } else if (p.kind === "duel") {
    if (p.hp < 2 || p.hp >= p.rounds.length) err(`${ctx}: hp deve ser 2 ou mais e menor que o número de rodadas`);
    p.rounds.forEach((r, i) => r.options.filter((o) => o.holds).length === 1 || err(`${ctx}: rodada ${i + 1} deve ter exatamente 1 defesa correta`));
  } else if (p.kind === "arch") {
    p.parts.forEach((x, i) => x.effects.length === p.metrics.length || err(`${ctx}: componente ${i} com efeitos de tamanho errado`));
    let ok = false;
    for (let mask = 0; mask < 1 << p.parts.length && !ok; mask++) {
      ok = p.metrics.every((m, mi) => {
        const v = m.base + p.parts.reduce((sum, x, i) => sum + (mask & (1 << i) ? x.effects[mi] : 0), 0);
        return m.dir === "max" ? v <= m.target : v >= m.target;
      });
    }
    if (!ok) err(`${ctx}: nenhuma combinação atinge as metas`);
    const none = p.metrics.every((m) => (m.dir === "max" ? m.base <= m.target : m.base >= m.target));
    if (none) err(`${ctx}: já está dentro das metas sem nenhum componente`);
  } else if (p.kind === "log") {
    if (p.culprit < 0 || p.culprit >= p.lines.length) err(`${ctx}: linha culpada inválida`);
    if (p.answer < 0 || p.answer >= p.options.length) err(`${ctx}: resposta fora do intervalo`);
  } else if (p.kind === "story") {
    const ids = Object.keys(p.nodes);
    if (!p.nodes[p.start]) err(`${ctx}: início "${p.start}" inexistente`);
    const reach = new Set<string>();
    const walk = (id: string) => {
      if (reach.has(id) || !p.nodes[id]) return;
      reach.add(id);
      p.nodes[id].choices?.forEach((c) => walk(c.next));
    };
    walk(p.start);
    ids.forEach((id) => {
      const n = p.nodes[id];
      if (!n.end && (!n.choices || n.choices.length < 2)) err(`${ctx}: nó ${id} sem final e com menos de 2 escolhas`);
      if (n.end && !n.lesson) err(`${ctx}: final ${id} sem lição`);
      n.choices?.forEach((c) => p.nodes[c.next] || err(`${ctx}: ${id} aponta para "${c.next}" inexistente`));
      if (!reach.has(id)) err(`${ctx}: nó ${id} inalcançável`);
    });
    const ends = ids.filter((id) => p.nodes[id].end);
    if (!ends.some((id) => p.nodes[id].end === "good")) err(`${ctx}: sem final bom`);
    if (!ends.some((id) => p.nodes[id].end === "bad")) err(`${ctx}: sem final ruim`);
  } else if (p.kind === "patch") {
    p.fixes.forEach((x, i) => {
      if (x.line < 0 || x.line >= p.code.length) err(`${ctx}: correção ${i + 1} com linha inválida`);
      if (x.answer < 0 || x.answer >= x.options.length || x.options.length < 3) err(`${ctx}: correção ${i + 1} com opções inválidas`);
    });
    if (new Set(p.fixes.map((x) => x.line)).size !== p.fixes.length) err(`${ctx}: duas correções na mesma linha`);
  } else if (p.kind === "term") {
    if (!/^[A-Z]{4,12}$/.test(p.answer)) err(`${ctx}: resposta deve ter 4 a 12 letras de A a Z`);
    if (p.clues.length < 3) err(`${ctx}: precisa de pelo menos 3 dicas`);
  } else if (p.kind === "detective") {
    if (p.budget >= p.clues.length || p.budget < 2) err(`${ctx}: orçamento de pistas inválido`);
    if (p.clues.filter((c) => c.relevant).length < 2 || p.clues.filter((c) => c.relevant).length > p.budget) err(`${ctx}: pistas relevantes devem ser de 2 até o orçamento`);
    if (p.answer < 0 || p.answer >= p.options.length) err(`${ctx}: resposta fora do intervalo`);
  } else if (p.kind === "contract") {
    const seen = new Set<string>();
    if (p.stages.length < 3) err(`${ctx}: precisa de pelo menos 3 etapas`);
    p.stages.forEach((st, si) => {
      st.requirements.length >= 1 || err(`${ctx}: etapa ${si + 1} sem requisitos`);
      st.decisions.length >= 1 || err(`${ctx}: etapa ${si + 1} sem decisões`);
      st.decisions.forEach((d) => {
        if (seen.has(d.id)) err(`${ctx}: decisão repetida "${d.id}"`);
        if (d.replaces && !seen.has(d.replaces)) err(`${ctx}: ${d.id} substitui "${d.replaces}", que não veio antes`);
        if (d.options.length < 3) err(`${ctx}: ${d.id} com menos de 3 opções`);
        if (new Set(d.options.map((o) => o.yaml)).size !== d.options.length) err(`${ctx}: ${d.id} com opções iguais`);
        seen.add(d.id);
      });
    });
    if (seen.size < 8) err(`${ctx}: poucas decisões (${seen.size})`);
  } else if (p.kind === "memory") {
    if (p.pairs.length < 6 || p.pairs.length > 8) err(`${ctx}: o jogo da memória usa de 6 a 8 pares`);
    const all = p.pairs.flatMap((x) => [x.a, x.b]);
    if (new Set(all).size !== all.length) err(`${ctx}: cartas repetidas`);
  } else if (p.kind === "sort") {
    if (p.items.length < 6) err(`${ctx}: menos de 6 itens`);
    const used = new Set(p.items.map((i) => i.bucket));
    p.items.forEach((i) => (i.bucket >= 0 && i.bucket < p.buckets.length) || err(`${ctx}: categoria inválida`));
    p.buckets.forEach((_, b) => used.has(b) || err(`${ctx}: categoria ${b + 1} sem itens`));
  }
}

const lessonsPerModule = MODULES.map((m) => `${m.number} ${m.title}: ${LESSONS.filter((l) => l.module === m.id).length}`);
console.log(`Lições: ${LESSONS.length} · Passos: ${LESSONS.reduce((n, l) => n + l.steps.length, 0)} · Exercícios: ${PRACTICE.length} · Cheatsheets: ${CHEATSHEETS.length}`);
console.log(lessonsPerModule.join("\n"));
if (errors.length) {
  console.error(`\n${errors.length} problema(s):\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log("\nConteúdo ok.");
