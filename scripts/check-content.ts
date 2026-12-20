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
