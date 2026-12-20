import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const awsMapaDeApis: Lesson = {
  slug: "aws-mapa-de-apis",
  module: "aws",
  title: "O mapa das APIs na AWS",
  summary: "REST API, HTTP API, WebSocket ou ALB? Entenda as portas de entrada e escolha pelo que você precisa.",
  level: "Iniciante",
  minutes: 10,
  keywords: ["aws", "api gateway", "rest api", "http api", "websocket", "alb", "lambda", "ecs", "appsync", "vpc link"],
  learn: [
    "O papel do Amazon API Gateway na frente do seu backend",
    "Diferenças práticas entre REST API e HTTP API",
    "Quando usar WebSocket e AppSync",
    "Quando um Application Load Balancer basta",
    "Como decidir sem adivinhar",
  ],
  baseNodes: [
    { id: "client", kind: "client", label: "Cliente", x: 100, y: 220 },
    { id: "gw", kind: "gateway", label: "API Gateway", x: 390, y: 220 },
    { id: "fn", kind: "service", label: "Lambda", x: 680, y: 110 },
    { id: "app", kind: "server", label: "ECS / EC2", x: 680, y: 330 },
  ],
  steps: [
    {
      title: "Muitas portas, qual escolher?",
      short: "Portas",
      tag: "problema",
      body: [
        "Você tem funções Lambda, contêineres no ECS e talvez instâncias EC2. Cada time quer expor o seu serviço e, sem uma regra, cada um inventa a própria entrada com autenticação, limites e logs diferentes.",
        "A AWS oferece várias portas de entrada para APIs. Antes de comparar recursos, vale entender o que cada uma faz.",
      ],
      watch: "A pergunta não é qual serviço é o melhor, e sim quais recursos a sua API precisa na borda.",
      scene: {
        nodes: { gw: { badge: "?" } },
        flows: [f("client", "gw", "HTTPS", "req", 2), f("gw", "fn", undefined, "req", 1), f("gw", "app", undefined, "req", 1)],
        metrics: [m("Backends", "Lambda + contêineres", "info"), m("Entrada", "indefinida", "warn")],
      },
    },
    {
      title: "REST API: o conjunto completo",
      short: "REST API",
      tag: "ideia",
      body: [
        "A <b>REST API</b> do API Gateway é a opção com mais recursos: API keys e usage plans, cache, validação de requisição, transformação de corpo, resource policies, AWS WAF, endpoints privados, canary releases e X-Ray.",
        "Ela traduz e controla a requisição antes de chegar ao backend. Em troca, é a opção mais cara e mais configurável.",
      ],
      idea: "Escolha REST API quando precisar de controle fino na borda.",
      scene: {
        nodes: { gw: { badge: "REST API" } },
        flows: [f("client", "gw", "POST /pedidos", "req", 2), f("gw", "fn", "integração", "req", 2)],
        metrics: [m("Recursos", "o conjunto mais completo", "ok"), m("Custo", "mais alto", "warn"), m("WAF e cache", "sim", "ok")],
      },
    },
    {
      title: "HTTP API: simples e barata",
      short: "HTTP API",
      tag: "ideia",
      body: [
        "A <b>HTTP API</b> é a versão enxuta, projetada para custar menos. Ela tem JWT authorizer, Lambda authorizer, IAM, CORS, mTLS e implantação automática.",
        "Em compensação, <b>não</b> tem API keys, usage plans, WAF direto, cache, resource policies, endpoint privado nem validação de requisição. Para APIs que só precisam encaminhar com autenticação, costuma bastar.",
      ],
      watch: "Se você precisa de WAF ou de limite por cliente, vai sentir falta. Descubra isso antes de migrar.",
      scene: {
        nodes: { gw: { badge: "HTTP API" } },
        flows: [f("client", "gw", "GET /pedidos", "req", 2), f("gw", "fn", undefined, "req", 2)],
        metrics: [m("Recursos", "essenciais", "info"), m("Custo", "menor", "ok"), m("WAF e cache", "não", "warn")],
      },
    },
    {
      title: "WebSocket e GraphQL",
      short: "WebSocket",
      tag: "ideia",
      body: [
        "Para comunicação em tempo real (chat, painéis ao vivo), o API Gateway tem <b>WebSocket APIs</b>: a conexão fica aberta e o servidor envia mensagens quando quiser. A autenticação é por IAM ou Lambda authorizer.",
        "Se você quer GraphQL gerenciado, o serviço é o <b>AWS AppSync</b>, que é uma entrada diferente do API Gateway.",
      ],
      scene: {
        nodes: { gw: { badge: "WebSocket" }, app: null },
        flows: [f("client", "gw", "conexão aberta", "req", 1), f("gw", "client", "mensagem", "res", 2), f("gw", "fn", "$default", "req", 1)],
        metrics: [m("Conexão", "persistente", "info"), m("Autenticação", "IAM ou Lambda", "info"), m("GraphQL", "AppSync", "dim")],
      },
    },
    {
      title: "Sem gateway: ALB",
      short: "ALB",
      tag: "ideia",
      body: [
        "Se a sua API roda em contêineres e você só precisa balancear, um <b>Application Load Balancer</b> resolve: roteia por caminho e host, faz health checks e pode autenticar com OIDC ou Cognito.",
        "O ALB não oferece usage plans nem transformação de requisição. Muitos times usam os dois: o API Gateway na frente e um ALB privado atrás, ligado por <b>VPC link</b>.",
      ],
      idea: "ALB para balancear; API Gateway para gerenciar a API.",
      scene: {
        nodes: { gw: null, fn: null },
        add: [{ id: "alb", kind: "lb", label: "ALB", x: 390, y: 220, badge: "caminho + host" }],
        flows: [f("client", "alb", "HTTPS", "req", 2), f("alb", "app", "health check", "req", 2)],
        metrics: [m("Balanceamento", "sim", "ok"), m("Usage plans", "não", "warn"), m("Auth OIDC / Cognito", "sim", "info")],
      },
    },
    {
      title: "Resumo: como decidir",
      short: "Decisão",
      tag: "resumo",
      body: [
        "<b>REST API</b> quando precisar de WAF, cache, API keys, validação ou endpoint privado. <b>HTTP API</b> para o essencial com custo menor. <b>WebSocket</b> para tempo real. <b>ALB</b> para balancear contêineres, sozinho ou atrás do gateway.",
        "Liste primeiro os recursos obrigatórios e só então compare preços. Migrar de uma opção para outra depois custa mais do que escolher com calma agora.",
      ],
      idea: "Decida pelos recursos obrigatórios, não pelo nome do serviço.",
      scene: {
        nodes: { gw: { badge: "REST ou HTTP" } },
        flows: [line("client", "gw"), line("gw", "fn"), line("gw", "app")],
        metrics: [m("Passo 1", "listar requisitos", "info"), m("Passo 2", "comparar recursos", "info"), m("Passo 3", "estimar custo", "info")],
      },
    },
  ],
};
