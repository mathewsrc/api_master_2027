import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const restEContratos: Lesson = {
  slug: "rest-e-contratos",
  module: "comunicacao",
  title: "REST e contratos com OpenAPI",
  summary: "Desenhe URLs, métodos e erros previsíveis, e trate o contrato como a fonte da verdade.",
  level: "Intermediário",
  minutes: 12,
  keywords: ["rest", "openapi", "swagger", "status code", "paginação", "problem details", "breaking change", "contrato", "spectral"],
  learn: [
    "Recursos e métodos em vez de verbos nas URLs",
    "Status codes e erros que ajudam o cliente",
    "Paginação por cursor",
    "OpenAPI como contrato e fonte da verdade",
    "O que é uma mudança incompatível",
  ],
  baseNodes: [
    { id: "client", kind: "client", label: "Cliente", x: 100, y: 220 },
    { id: "api", kind: "gateway", label: "API de pedidos", x: 400, y: 220 },
    { id: "spec", kind: "doc", label: "openapi.yaml", x: 400, y: 60 },
    { id: "sdk", kind: "client", label: "SDK gerado", x: 700, y: 220 },
    { id: "ci", kind: "monitor", label: "Lint no CI", x: 700, y: 60 },
  ],
  steps: [
    {
      title: "Recursos, não verbos",
      short: "Recursos",
      tag: "ideia",
      body: [
        "Em REST a URL nomeia uma <b>coisa</b> e o método diz o que fazer com ela. <code>GET /pedidos/42</code> lê, <code>DELETE /pedidos/42</code> remove. Evite <code>/buscarPedido?id=42</code> e <code>/apagarPedido</code>.",
        "Use substantivos no plural e hierarquia só quando ela existe de verdade: <code>/pedidos/42/itens</code>.",
      ],
      idea: "A URL é o substantivo. O método HTTP é o verbo.",
      scene: {
        nodes: { spec: null, sdk: null, ci: null },
        flows: [f("client", "api", "GET /pedidos/42", "req", 2), f("api", "client", "200 OK", "res", 2)],
        metrics: [m("Recurso", "/pedidos/42", "info"), m("Método", "GET", "info")],
      },
    },
    {
      title: "Métodos e status que dizem a verdade",
      short: "Métodos",
      tag: "ideia",
      body: [
        "<code>POST /pedidos</code> cria e responde <code>201 Created</code> com o header <code>Location</code>. <code>GET</code> e <code>PUT</code> são idempotentes: repetir não muda o resultado. <code>POST</code> não é.",
        "Use o status certo: 200, 201, 204, 400, 401, 403, 404, 409, 422, 429. Devolver <code>200</code> com <code>{\"erro\": true}</code> no corpo engana clientes, caches e monitoramento.",
      ],
      watch: "Nunca devolva 200 para erro. Dashboards e retries dependem do status code.",
      scene: {
        nodes: { spec: null, sdk: null, ci: null },
        flows: [f("client", "api", "POST /pedidos", "req", 2), f("api", "client", "201 Created + Location", "res", 2)],
        metrics: [m("Status", "201", "ok"), m("Idempotente?", "não", "warn")],
      },
    },
    {
      title: "Erros que ajudam",
      short: "Erros",
      tag: "ideia",
      body: [
        "Um erro útil diz o que houve e o que corrigir. Padronize o formato em toda a API, por exemplo <b>Problem Details</b> (RFC 9457): <code>type</code> (URI do tipo de erro), <code>title</code>, <code>status</code>, <code>detail</code> e <code>instance</code>, com o tipo de mídia <code>application/problem+json</code>.",
        "Para validação, liste cada campo com problema. Não vaze stack trace nem mensagens internas.",
      ],
      idea: "Um único formato de erro em todas as rotas.",
      scene: {
        nodes: { spec: null, sdk: null, ci: null, client: { tone: "warn" } },
        flows: [f("client", "api", "POST /pedidos {qtd:-1}", "req"), f("api", "client", "422 problem+json: qtd deve ser ≥ 1", "bad", 1)],
        metrics: [m("Status", "422", "warn"), m("Formato", "problem+json", "info")],
      },
    },
    {
      title: "Paginação por cursor",
      short: "Paginação",
      tag: "ideia",
      body: [
        "Listas grandes nunca devem vir inteiras. Com <b>offset</b> (<code>?page=500</code>) o banco precisa pular milhares de linhas e a lista pode duplicar ou perder itens se algo mudar no meio.",
        "Com <b>cursor</b> (<code>?limit=20&amp;cursor=abc</code>) a API devolve o ponto de continuação. É estável e escala melhor.",
      ],
      scene: {
        nodes: { spec: null, sdk: null, ci: null },
        flows: [f("client", "api", "GET /pedidos?limit=20&cursor=abc", "req", 2), f("api", "client", "20 itens + next_cursor", "res", 2)],
        metrics: [m("Itens por página", "20", "info"), m("Próxima página", "next_cursor", "info")],
      },
    },
    {
      title: "O contrato: OpenAPI",
      short: "OpenAPI",
      tag: "solução",
      body: [
        "O <b>OpenAPI</b> descreve a API em um arquivo: rotas, parâmetros, schemas, erros e autenticação. A partir dele saem documentação, validação, testes de contrato e SDKs.",
        "Guarde o arquivo no repositório da API e trate-o como código: revisão em PR e histórico.",
      ],
      idea: "Contrato primeiro: uma fonte da verdade, vários artefatos gerados.",
      scene: {
        flows: [f("spec", "api", "implementa", "req", 1), f("spec", "sdk", "gera", "ok", 1), f("spec", "ci", "valida", "ok", 1), line("sdk", "client")],
        metrics: [m("Fonte da verdade", "openapi.yaml", "info"), m("Gerados", "docs, SDK, testes", "ok")],
      },
    },
    {
      title: "A mudança que quebra clientes",
      short: "Breaking",
      tag: "caso",
      body: [
        "Alguém remove o campo <code>total</code> da resposta porque \"ninguém usa\". O app do cliente espera o campo, não o encontra e quebra em produção.",
        "<b>Compatível:</b> adicionar campo opcional na requisição, adicionar campo na resposta, nova rota. <b>Incompatível:</b> remover ou renomear campo, mudar tipo, restrição ou significado, tornar um parâmetro opcional obrigatório, adicionar campo obrigatório na requisição.",
      ],
      watch: "Você não conhece todos os clientes. Trate toda remoção como incompatível até provar o contrário.",
      scene: {
        nodes: { sdk: null, spec: { tone: "warn" }, ci: { tone: "bad", badge: "breaking: total" } },
        flows: [f("api", "client", "200 sem \"total\"", "bad", 2), f("spec", "ci", "diff", "bad", 1)],
        metrics: [m("Clientes quebrados", "3", "bad"), m("Detectado em", "produção", "bad")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Recursos claros, métodos e status corretos, erros padronizados, paginação por cursor e um contrato OpenAPI com <b>lint e detecção de breaking change no CI</b>. Assim o problema do passo anterior é barrado no PR, antes de chegar ao cliente.",
      ],
      idea: "Previsibilidade é o recurso mais valioso de uma API.",
      scene: {
        nodes: { ci: { tone: "ok", badge: "bloqueia o merge" } },
        flows: [line("spec", "ci", "ok"), line("ci", "api", "ok"), line("spec", "sdk", "ok")],
        metrics: [m("Breaking changes em produção", "0", "ok"), m("Revisão do contrato", "no PR", "ok")],
      },
    },
  ],
};
