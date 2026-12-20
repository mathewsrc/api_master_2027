import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const errosProblemJson: Lesson = {
  slug: "erros-problem-json",
  module: "openapi",
  title: "O caminho infeliz: erros com problem+json",
  summary: "Mapeie o que pode dar errado em cada operação, padronize as respostas de erro e ajude o consumidor a corrigir sozinho.",
  level: "Intermediário",
  minutes: 11,
  keywords: ["problem+json", "rfc 7807", "rfc 9457", "erro", "400", "401", "403", "404", "409", "422", "type", "title", "detail", "instance", "unhappy path"],
  learn: [
    "Erros do cliente, do servidor e de rede",
    "Mapear o caminho infeliz de cada operação",
    "O formato problem+json (RFC 7807 e 9457)",
    "Descrever erros no OpenAPI",
    "404 ou 403? O que o erro revela",
  ],
  baseNodes: [
    { id: "app", kind: "client", label: "Aplicativo", x: 100, y: 220 },
    { id: "api", kind: "server", label: "API", x: 390, y: 220 },
    { id: "dev", kind: "user", label: "Desenvolvedor", x: 680, y: 220 },
    { id: "spec", kind: "doc", label: "Contrato", x: 390, y: 60 },
  ],
  steps: [
    {
      title: "“Erro” não ajuda",
      short: "Problema",
      tag: "problema",
      body: [
        "Cada operação responde ao erro de um jeito: um <code>500</code> com <code>&quot;error&quot;</code>, um <code>200</code> com <code>success: false</code>, um HTML de stack trace. O desenvolvedor do app não sabe se tenta de novo, corrige o corpo ou fala com o suporte.",
        "Erros também fazem parte da API. Os consumidores passam mais tempo no caminho infeliz do que gostaríamos.",
      ],
      scene: {
        nodes: { spec: null, api: { tone: "warn" }, dev: { tone: "warn", badge: "perdido" } },
        flows: [f("app", "api", "POST /jobs", "req", 1), f("api", "app", "500 \"erro\"", "bad", 1), f("api", "dev", "sem pista", "bad", 1)],
        metrics: [m("Mensagem", "\"erro\"", "bad"), m("Ação sugerida", "nenhuma", "bad")],
      },
    },
    {
      title: "Três famílias de erros",
      short: "Categorias",
      tag: "ideia",
      body: [
        "<b>Erros do cliente</b> (4xx): a requisição é inválida, o recurso não existe, falta autenticação. <b>Erros do servidor</b> (5xx): a requisição era válida, mas a API ou sua infraestrutura falhou. <b>Erros de rede</b>: a transmissão falhou.",
        "No design da API, o foco principal são os erros do cliente, porque dependem das suas regras. Os de servidor e de rede podem acontecer em qualquer operação.",
      ],
      idea: "4xx: o cliente corrige. 5xx: o servidor corrige.",
      scene: {
        nodes: { spec: null },
        flows: [f("app", "api", "corpo inválido", "req", 1), f("api", "app", "400 / 422", "bad", 1)],
        metrics: [m("4xx", "cliente", "warn"), m("5xx", "servidor", "bad"), m("Rede", "transmissão", "info")],
      },
    },
    {
      title: "Mapeie o caminho infeliz",
      short: "Mapear",
      tag: "ideia",
      body: [
        "Para cada operação, pergunte <b>o que pode dar errado?</b>. Em <code>POST /register</code>: JSON malformado, campo obrigatório ausente, tipo errado, e-mail já cadastrado. Em <code>GET /jobs/{id}</code>: id inexistente, sem permissão. Agrupe por padrões: entrada inválida (<code>400</code>/<code>422</code>), não autenticado (<code>401</code>), sem permissão (<code>403</code>), inexistente (<code>404</code>), conflito (<code>409</code>), limite excedido (<code>429</code>).",
        "Isso vira uma lista de respostas de erro reutilizáveis no contrato.",
      ],
      scene: {
        nodes: { dev: null, spec: { badge: "400 · 401 · 403 · 404 · 409 · 429" } },
        flows: [f("app", "api", "POST /register", "req", 1), f("api", "spec", "o que pode falhar?", "req", 1)],
        metrics: [m("Entrada inválida", "400 / 422", "info"), m("Autenticação", "401", "info"), m("Permissão", "403", "info"), m("Conflito", "409", "info")],
      },
    },
    {
      title: "problem+json",
      short: "problem+json",
      tag: "solução",
      body: [
        "O formato <b>Problem Details</b> (RFC 7807, atualizado pela RFC 9457) padroniza o erro em JSON, com o tipo de mídia <code>application/problem+json</code>. Campos: <code>type</code> (URI que identifica o tipo de erro), <code>title</code> (resumo curto), <code>status</code> (o código HTTP), <code>detail</code> (explicação para esta ocorrência) e <code>instance</code> (URI desta ocorrência).",
        "O <code>type</code> pode apontar para uma página da sua documentação sobre o erro. Você pode acrescentar campos próprios, como a lista de campos inválidos. Um formato único em toda a API (e em toda a empresa) torna o tratamento no cliente trivial.",
      ],
      idea: "Um formato de erro para todas as rotas e todas as APIs.",
      scene: {
        nodes: { dev: null, spec: { badge: "application/problem+json" } },
        flows: [f("app", "api", "POST /jobs {pay: -5}", "req", 1), f("api", "app", "422 type · title · detail", "bad", 2)],
        metrics: [m("type", "URI do erro", "info"), m("title", "resumo curto", "info"), m("detail", "o que corrigir", "ok")],
      },
    },
    {
      title: "Descreva os erros no contrato",
      short: "No OpenAPI",
      tag: "ideia",
      body: [
        "Defina o schema <code>Problem</code> em <code>components/schemas</code> e as respostas comuns em <code>components/responses</code> (<code>BadRequest</code>, <code>Unauthorized</code>, <code>NotFound</code>, <code>TooManyRequests</code>). Cada operação as referencia com <code>$ref</code>, com o tipo de mídia <code>application/problem+json</code>.",
        "Documente erros reais da operação, não uma lista genérica: se <code>POST /jobs</code> pode dar <code>409</code> por duplicidade, escreva isso.",
      ],
      scene: {
        nodes: { dev: null, api: null, spec: { badge: "components/responses" } },
        flows: [f("app", "spec", "$ref: NotFound", "req", 1)],
        metrics: [m("Schema", "Problem", "info"), m("Reutilizáveis", "BadRequest, NotFound…", "ok")],
      },
    },
    {
      title: "Resumo: o que o erro revela",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Erros bem desenhados ajudam o consumidor e <b>não ajudam o atacante</b>. Nunca devolva stack traces nem detalhes internos. Um <code>403</code> para &quot;este recurso existe, mas você não pode vê-lo&quot; e um <code>404</code> para &quot;não existe&quot; revelam a diferença: para dados sensíveis, considere responder <code>404</code> nos dois casos.",
        "Padronize com problem+json, mapeie o caminho infeliz de cada operação, mantenha mensagens úteis e sem vazamento, e registre o erro no servidor com um id de correlação.",
      ],
      watch: "Um erro útil para o desenvolvedor não pode ser um mapa para o atacante.",
      scene: {
        nodes: { spec: { badge: "sem stack trace" }, dev: { tone: "ok" } },
        flows: [line("app", "api"), line("api", "dev")],
        metrics: [m("Formato", "problem+json", "ok"), m("Vazamento", "nenhum", "ok"), m("Registro", "com id de correlação", "ok")],
      },
    },
  ],
};
