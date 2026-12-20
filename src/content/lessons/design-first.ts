import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const designFirst: Lesson = {
  slug: "design-first",
  module: "openapi",
  title: "Design-first: o contrato antes do código",
  summary: "Modele o domínio, escreva o contrato, suba um mock e deixe frontend e backend trabalharem em paralelo, com mudanças revisadas em pull request.",
  level: "Intermediário",
  minutes: 12,
  keywords: ["design-first", "code-first", "prism", "mock", "pull request", "domain model", "user stories", "swagger codegen", "fonte da verdade", "fluxo de mudança"],
  learn: [
    "Design-first versus code-first",
    "Do modelo de domínio e histórias de usuário ao contrato",
    "Mock server para o frontend não esperar",
    "Um fluxo de mudança baseado em Git e pull requests",
    "Gerar código do contrato",
  ],
  baseNodes: [
    { id: "pm", kind: "user", label: "Produto e design", x: 100, y: 110 },
    { id: "spec", kind: "doc", label: "openapi.yaml (Git)", x: 390, y: 110 },
    { id: "fe", kind: "browser", label: "Frontend", x: 680, y: 110 },
    { id: "mock", kind: "service", label: "Mock (Prism)", x: 680, y: 330 },
    { id: "be", kind: "server", label: "Backend", x: 100, y: 330 },
  ],
  steps: [
    {
      title: "Um espera pelo outro",
      short: "Dependência",
      tag: "problema",
      body: [
        "O frontend precisa da API para começar e o backend precisa das telas para saber o que construir. Cada um espera o outro, ou cada um assume uma coisa, e a integração vira surpresa.",
        "No <b>code-first</b>, o contrato é um subproduto do código e só existe depois dele. No <b>design-first</b>, o contrato vem primeiro e orienta todo mundo.",
      ],
      scene: {
        nodes: { spec: null, mock: null, pm: null, fe: { tone: "warn", badge: "esperando" }, be: { tone: "warn", badge: "esperando" } },
        flows: [f("fe", "be", "cadê a API?", "bad", 1)],
        metrics: [m("Frontend", "bloqueado", "bad"), m("Backend", "chutando requisitos", "warn")],
      },
    },
    {
      title: "Domínio e histórias",
      short: "Domínio",
      tag: "ideia",
      body: [
        "Antes do contrato, entenda o problema: <b>modele o domínio</b> (conceitos, relações) e escreva <b>histórias de usuário</b>. As operações da API saem desses conceitos e histórias, não da estrutura do banco.",
        "Um modelo de domínio compartilhado dá a todos o mesmo vocabulário. Nomes de recursos e campos do contrato devem refletir o negócio.",
      ],
      idea: "A API representa o domínio, não o banco de dados.",
      scene: {
        nodes: { mock: null, fe: null, be: null, pm: { badge: "histórias de usuário" } },
        flows: [f("pm", "spec", "recursos e operações", "ok", 2)],
        metrics: [m("Entrada", "domínio + histórias", "info"), m("Saída", "rascunho do contrato", "info")],
      },
    },
    {
      title: "Contrato + mock",
      short: "Mock",
      tag: "solução",
      body: [
        "Com o contrato escrito, o <b>Prism</b> (servidor de mock de código aberto) lê o OpenAPI e responde com dados no formato descrito, com <code>prism mock openapi.yml</code>. O frontend desenvolve contra o mock e descobre cedo se falta uma operação.",
        "O mock também valida: se o frontend manda algo que o contrato não permite, o Prism recusa. O erro aparece no desenvolvimento, não na integração.",
      ],
      idea: "O frontend começa no primeiro dia, antes de existir backend.",
      scene: {
        nodes: { pm: null },
        flows: [{ ...f("spec", "mock", "gera respostas", "ok", 2), at: 0.35 }, { ...f("fe", "mock", "GET /jobs", "req", 2), at: 0.3 }, { ...f("mock", "fe", "200", "res", 1), at: 0.72 }],
        metrics: [m("Mock", "a partir do contrato", "ok"), m("Frontend", "em paralelo", "ok")],
      },
    },
    {
      title: "Fluxo de mudança",
      short: "Mudanças",
      tag: "ideia",
      body: [
        "O design vai mudar durante a implementação, e o fluxo precisa de três coisas: <b>uma fonte única da verdade</b>, <b>uma forma de propor e aprovar mudanças</b> e <b>uma forma de ver o que mudou</b>. O Git resolve as três: o arquivo OpenAPI mora no repositório, mudanças são pull requests e o diff mostra a alteração.",
        "Todos os envolvidos (frontend, backend, produto) revisam o PR. Quando o frontend percebe que falta uma operação, ele abre um PR no contrato em vez de uma conversa solta.",
      ],
      scene: {
        nodes: { mock: null },
        flows: [f("fe", "spec", "PR: nova operação", "req", 1), f("pm", "spec", "revisa", "ok", 1), f("spec", "be", "diff = requisito", "ok", 2)],
        metrics: [m("Fonte da verdade", "openapi.yaml", "ok"), m("Propor", "pull request", "info"), m("Ver mudanças", "diff do Git", "info")],
      },
    },
    {
      title: "Gerar código",
      short: "Codegen",
      tag: "ideia",
      body: [
        "Do contrato saem <b>esqueletos de servidor</b> e <b>SDKs de cliente</b> (com ferramentas como o Swagger Codegen ou o OpenAPI Generator). O backend implementa a lógica de cada operação, e as rotas, os modelos e a validação nascem do arquivo.",
        "Regerar após cada mudança mantém o código alinhado ao contrato. Evite editar à mão o código gerado e mantenha a lógica de negócio fora dele.",
      ],
      watch: "Código gerado que alguém edita à mão volta a divergir do contrato na próxima geração.",
      scene: {
        nodes: { pm: null, mock: null },
        flows: [f("spec", "be", "esqueleto do servidor", "ok", 2), f("spec", "fe", "SDK do cliente", "ok", 2)],
        metrics: [m("Rotas e modelos", "gerados", "ok"), m("Lógica de negócio", "escrita à mão", "info")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Design-first: <b>domínio e histórias</b> → <b>contrato</b> → <b>mock</b> → <b>implementação em paralelo</b> → <b>mudanças por PR</b>. O contrato é a conversa entre times, e o Git guarda a história dela.",
        "Gaste tempo suficiente no design (corrigir é barato aqui) sem se prender a ele: as mudanças virão, e o fluxo existe para absorvê-las.",
      ],
      idea: "Alinhar o contrato custa uma conversa. Alinhar o código custa uma sprint.",
      scene: {
        flows: [line("pm", "spec"), line("spec", "mock"), line("mock", "fe"), line("spec", "be")],
        metrics: [m("Contrato", "primeiro", "ok"), m("Frontend e backend", "em paralelo", "ok"), m("Mudanças", "por PR", "ok")],
      },
    },
  ],
};
