import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const kongConceitos: Lesson = {
  slug: "kong-conceitos",
  module: "kong",
  title: "Kong Gateway: services, routes e plugins",
  summary: "Os blocos do Kong: como uma requisição vira uma rota, um service e um upstream, com plugins no caminho.",
  level: "Iniciante",
  minutes: 10,
  keywords: ["kong", "gateway", "service", "route", "plugin", "upstream", "target", "consumer", "admin api", "proxy"],
  learn: [
    "Por que usar um gateway em vez de repetir lógica em cada API",
    "Service e Route: como o Kong decide para onde ir",
    "Upstreams e targets: balanceamento e health checks",
    "Plugins e seus escopos",
    "Consumers: quem está chamando",
  ],
  baseNodes: [
    { id: "client", kind: "client", label: "Cliente", x: 100, y: 220 },
    { id: "kong", kind: "gateway", label: "Kong Gateway", x: 390, y: 220 },
    { id: "a1", kind: "server", label: "Pedidos A", x: 680, y: 130 },
    { id: "a2", kind: "server", label: "Pedidos B", x: 680, y: 330 },
    { id: "admin", kind: "doc", label: "Admin API", x: 390, y: 60 },
  ],
  steps: [
    {
      title: "Cada API repete tudo",
      short: "Problema",
      tag: "problema",
      body: [
        "Cinco times, cinco APIs, e cada uma implementa autenticação, rate limiting, CORS e logs do seu jeito. Uma correção de segurança vira cinco pull requests, e uma delas sempre fica para trás.",
        "O <b>Kong Gateway</b> concentra essas preocupações transversais num único ponto de entrada, configurável sem alterar o código das APIs.",
      ],
      scene: {
        nodes: { admin: null, kong: null, a2: { label: "Pagamentos", badge: "auth própria" }, a1: { label: "Pedidos", badge: "auth própria" } },
        flows: [f("client", "a1", "GET /pedidos", "req", 1), f("client", "a2", "POST /pagar", "req", 1)],
        metrics: [m("Implementações de auth", "5 diferentes", "bad"), m("Correção", "5 deploys", "warn")],
      },
    },
    {
      title: "Kong na frente",
      short: "Gateway",
      tag: "solução",
      body: [
        "O Kong recebe o tráfego no <b>proxy</b> (portas padrão <code>8000</code> HTTP e <code>8443</code> HTTPS), aplica os plugins e encaminha para a API correta. A configuração é feita pela <b>Admin API</b> (porta <code>8001</code> por padrão), que nunca deve ficar exposta à internet.",
        "A API de pedidos não sabe que o Kong existe. Para ela, chega apenas uma requisição já autenticada e limitada.",
      ],
      watch: "A Admin API controla o gateway inteiro. Exponha-a apenas para a rede de administração.",
      scene: {
        nodes: { a2: null, kong: { badge: "proxy :8000 / :8443" }, admin: { badge: "interna :8001" } },
        flows: [f("client", "kong", "GET /pedidos", "req", 2), f("kong", "a1", undefined, "req", 2), line("admin", "kong")],
        metrics: [m("Ponto de entrada", "único", "ok"), m("Mudança de configuração", "sem deploy", "ok")],
      },
    },
    {
      title: "Service e Route",
      short: "Service, Route",
      tag: "ideia",
      body: [
        "Um <b>Service</b> descreve o backend (host, porta, protocolo e path). Uma <b>Route</b> descreve <i>quais requisições</i> pertencem a ele: por <code>paths</code>, <code>hosts</code>, <code>methods</code> ou headers. Um service pode ter várias routes.",
        "Exemplo: a route <code>/pedidos</code> aponta para o service <code>pedidos-api</code>. Por padrão, o Kong remove o prefixo da rota antes de encaminhar (<code>strip_path</code>), o que muda o caminho que o backend recebe.",
      ],
      idea: "Route diz o que entra. Service diz para onde vai.",
      scene: {
        nodes: { a2: null, admin: null, kong: { badge: "route → service" }, a1: { badge: "service pedidos-api" } },
        flows: [f("client", "kong", "/pedidos/42", "req", 2), f("kong", "a1", "/42 (strip_path)", "req", 2)],
        metrics: [m("Route", "paths: /pedidos", "info"), m("Service", "pedidos-api", "info"), m("strip_path", "ativo", "warn")],
      },
    },
    {
      title: "Upstream e targets",
      short: "Upstream",
      tag: "ideia",
      body: [
        "Quando o service aponta para um <b>Upstream</b>, o Kong passa a balancear entre vários <b>targets</b> (as instâncias), com algoritmos como round-robin, least-connections e consistent-hashing.",
        "Com <b>health checks</b> ativos e passivos, o Kong tira do rodízio um target que falha e o recoloca quando ele se recupera, sem ninguém mexer na configuração.",
      ],
      scene: {
        nodes: { admin: null, kong: { badge: "upstream pedidos" }, a2: { tone: "bad", badge: "unhealthy" }, a1: { tone: "ok", badge: "healthy" } },
        flows: [f("client", "kong", undefined, "req", 2), f("kong", "a1", "todo o tráfego", "ok", 3), f("kong", "a2", "health check", "bad", 1)],
        metrics: [m("Targets", "2", "info"), m("Saudáveis", "1", "warn"), m("Erros ao cliente", "0", "ok")],
      },
    },
    {
      title: "Plugins e escopos",
      short: "Plugins",
      tag: "ideia",
      body: [
        "<b>Plugins</b> acrescentam comportamento: autenticação, rate limiting, CORS, transformação, logs. Podem ser aplicados <b>globalmente</b> ou a um <b>service</b>, a uma <b>route</b> ou a um <b>consumer</b>. Quando há mais de uma configuração, a mais específica prevalece.",
        "É assim que <code>/login</code> recebe um limite bem mais apertado que o resto da API, sem mudar nada nos backends.",
      ],
      idea: "Configure uma vez e aplique no escopo certo.",
      scene: {
        nodes: { admin: null, a2: null, kong: { badge: "key-auth · rate-limiting" } },
        flows: [f("client", "kong", "requisição", "req", 2), f("kong", "a1", "já validada", "ok", 2)],
        metrics: [m("Global", "CORS, logs", "info"), m("Route /login", "limite 5/min", "warn"), m("Mais específico", "vence", "info")],
      },
    },
    {
      title: "Resumo: Consumers",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Um <b>Consumer</b> representa quem chama (um app, um parceiro, um time) e recebe credenciais como <code>key-auth</code> ou JWT. É ele que permite limites e permissões por cliente, e aparece nos logs.",
        "Em uma frase: <b>Route</b> escolhe o service, <b>Upstream</b> escolhe a instância, <b>Plugins</b> aplicam as regras e <b>Consumer</b> diz quem está chamando.",
      ],
      idea: "Route, service, upstream, plugin, consumer: cinco palavras que descrevem todo o Kong.",
      scene: {
        nodes: { admin: { badge: "config" }, kong: { badge: "consumer: app-mobile" } },
        flows: [line("client", "kong"), line("kong", "a1"), line("kong", "a2"), line("admin", "kong")],
        metrics: [m("Route", "o que entra", "info"), m("Service / Upstream", "para onde", "info"), m("Plugin / Consumer", "regras e quem", "info")],
      },
    },
  ],
};
