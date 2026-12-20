import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const kongObservabilidade: Lesson = {
  slug: "kong-observabilidade",
  module: "kong",
  title: "Observabilidade e transformações no Kong",
  summary: "Correlation id, métricas com Prometheus, logs, tracing e plugins que ajustam e cacheiam requisições.",
  level: "Intermediário",
  minutes: 11,
  keywords: ["kong", "prometheus", "correlation-id", "opentelemetry", "http-log", "request-transformer", "proxy-cache", "observabilidade", "latência", "métricas"],
  learn: [
    "Seguir uma requisição com correlation id",
    "Métricas do Kong com o plugin prometheus",
    "Logs e traces para fora do gateway",
    "Transformar requisições e respostas",
    "Cache de respostas com proxy-cache",
  ],
  baseNodes: [
    { id: "client", kind: "client", label: "Cliente", x: 100, y: 220 },
    { id: "kong", kind: "gateway", label: "Kong", x: 390, y: 220 },
    { id: "api", kind: "server", label: "API", x: 680, y: 220 },
    { id: "prom", kind: "monitor", label: "Prometheus", x: 390, y: 60 },
    { id: "logs", kind: "monitor", label: "Logs / Traces", x: 680, y: 60 },
  ],
  steps: [
    {
      title: "Está lento. Onde?",
      short: "Problema",
      tag: "problema",
      body: [
        "Um cliente reclama de lentidão. A API diz que responde em 80 ms, o cliente mede 900 ms e o gateway fica no meio sem dar nenhuma pista.",
        "Sem métricas e sem um identificador comum entre gateway, API e logs, a conversa vira troca de acusações.",
      ],
      scene: {
        nodes: { prom: null, logs: null },
        flows: [f("client", "kong", undefined, "req", 2), f("kong", "api", undefined, "req", 2)],
        metrics: [m("Cliente mede", "900 ms", "bad"), m("API diz", "80 ms", "ok"), m("Diferença", "onde?", "warn")],
      },
    },
    {
      title: "Correlation id",
      short: "Correlation id",
      tag: "solução",
      body: [
        "O plugin <code>correlation-id</code> gera um identificador único por requisição (por padrão no header <code>Kong-Request-ID</code>) e o envia ao upstream e de volta ao cliente.",
        "Se a API e o gateway registram esse id, uma busca única reconstrói o caminho completo. O cliente também pode mandar o id no ticket de suporte.",
      ],
      idea: "Um id que atravessa tudo transforma “parece lento” em uma linha de log.",
      scene: {
        nodes: { prom: null, logs: { badge: "busca por id" }, kong: { badge: "correlation-id" } },
        flows: [f("client", "kong", "GET /pedidos", "req", 1), f("kong", "api", "Kong-Request-ID: a1b2", "req", 2), f("kong", "logs", "id a1b2", "res", 1)],
        metrics: [m("Header", "Kong-Request-ID", "info"), m("Presente em", "gateway + API + cliente", "ok")],
      },
    },
    {
      title: "Prometheus",
      short: "Prometheus",
      tag: "ideia",
      body: [
        "O plugin <code>prometheus</code> expõe métricas num endpoint que o Prometheus raspa: contagem de requisições por status, service e route, <b>latência do Kong</b>, <b>latência do upstream</b> e latência total, além de banda.",
        "Compare as latências: se a do upstream é 80 ms e a total é 900 ms, o tempo está sendo gasto no gateway (um plugin lento, uma consulta externa) ou na rede. Configure o endpoint de métricas numa porta interna, nunca na pública.",
      ],
      watch: "Muitos labels (como o path completo) explodem a cardinalidade e o custo das métricas.",
      scene: {
        nodes: { logs: null, prom: { badge: "raspa /metrics" } },
        flows: [f("prom", "kong", "scrape", "req", 1), f("client", "kong", undefined, "req", 1), f("kong", "api", undefined, "req", 1)],
        metrics: [m("Latência do upstream", "80 ms", "ok"), m("Latência do Kong", "820 ms", "bad"), m("Suspeito", "um plugin lento", "warn")],
      },
    },
    {
      title: "Logs e traces",
      short: "Logs, traces",
      tag: "ideia",
      body: [
        "Plugins de log enviam cada requisição para fora do gateway: <code>http-log</code>, <code>tcp-log</code>, <code>syslog</code> e <code>file-log</code>. Cada registro traz rota, consumer, status e tempos, ótimo para auditoria.",
        "Para traces distribuídos, o plugin <code>opentelemetry</code> cria um span do gateway e propaga o contexto à API. Evite registrar headers sensíveis como <code>Authorization</code> e as chaves de API.",
      ],
      watch: "Logs são dado sensível. Redija tokens, chaves e dados pessoais antes de enviar.",
      scene: {
        nodes: { prom: null, logs: { badge: "http-log · OTel" } },
        flows: [f("kong", "logs", "log + span", "res", 2), f("client", "kong", undefined, "req", 1), f("kong", "api", "traceparent", "req", 1)],
        metrics: [m("Log por requisição", "rota · consumer · status", "info"), m("Traces", "gateway + API", "ok"), m("Cuidado", "redija segredos", "warn")],
      },
    },
    {
      title: "Transformar sem mexer na API",
      short: "Transformar",
      tag: "ideia",
      body: [
        "Os plugins <code>request-transformer</code> e <code>response-transformer</code> adicionam, removem ou renomeiam headers, parâmetros e campos do corpo. Útil para adaptar uma API legada ou remover um header que revela o framework do servidor.",
        "Use com moderação: regra de negócio escondida no gateway é difícil de achar e de testar. Prefira transformações pequenas, previsíveis e versionadas no decK.",
      ],
      scene: {
        nodes: { prom: null, logs: null, kong: { badge: "request-transformer" } },
        flows: [f("client", "kong", "X-Legacy: 1", "req", 1), f("kong", "api", "x-origem: gateway", "ok", 2), f("api", "kong", "remove Server", "res", 1)],
        metrics: [m("Adiciona", "x-origem", "info"), m("Remove", "Server, X-Powered-By", "ok"), m("Risco", "lógica escondida", "warn")],
      },
    },
    {
      title: "Resumo: proxy-cache",
      short: "Resumo",
      tag: "resumo",
      body: [
        "O plugin <code>proxy-cache</code> guarda respostas de requisições <code>GET</code> por um TTL e responde sem chamar a API. Ele reduz latência e custo em rotas públicas e repetitivas. Não cacheie respostas personalizadas por usuário sem chaves de cache corretas.",
        "O pacote de observabilidade do Kong: <b>correlation-id</b> para seguir, <b>prometheus</b> para medir, <b>logs e OpenTelemetry</b> para investigar, <b>transformers</b> para adaptar e <b>proxy-cache</b> para aliviar.",
      ],
      idea: "Meça primeiro, depois otimize. O cache só ajuda no que se repete.",
      scene: {
        nodes: { kong: { badge: "proxy-cache · TTL 30 s" }, prom: { badge: "métricas" }, logs: { badge: "logs + traces" } },
        flows: [line("client", "kong"), line("kong", "api", "low"), line("kong", "prom"), line("kong", "logs")],
        metrics: [m("Cache hit", "75%", "ok"), m("Latência", "menor", "ok"), m("Visibilidade", "completa", "ok")],
      },
    },
  ],
};
