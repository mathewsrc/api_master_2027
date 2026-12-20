import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const kongRateLimiting: Lesson = {
  slug: "kong-rate-limiting",
  module: "kong",
  title: "Rate limiting e proteção no Kong",
  summary: "O plugin rate-limiting, suas políticas (local, cluster, redis) e os plugins que completam a proteção.",
  level: "Intermediário",
  minutes: 11,
  keywords: ["kong", "rate-limiting", "429", "redis", "policy", "local", "cluster", "ip-restriction", "request-size-limiting", "bot-detection"],
  learn: [
    "Como configurar janelas e a chave do limite",
    "Os headers e o status 429",
    "Políticas local, cluster e redis: o que muda",
    "Limites mais apertados por rota",
    "Plugins complementares de proteção",
  ],
  baseNodes: [
    { id: "client", kind: "client", label: "Cliente", x: 100, y: 220 },
    { id: "kong", kind: "gateway", label: "Kong", x: 390, y: 220 },
    { id: "api", kind: "server", label: "API", x: 680, y: 220 },
    { id: "redis", kind: "cache", label: "Redis", x: 390, y: 60 },
    { id: "kong2", kind: "gateway", label: "Kong 2", x: 390, y: 380 },
  ],
  steps: [
    {
      title: "Sem limite, sem justiça",
      short: "Problema",
      tag: "problema",
      body: [
        "Um cliente com bug dispara milhares de requisições por segundo. A API gasta a capacidade com ele, e os demais clientes sofrem timeouts.",
        "O plugin <code>rate-limiting</code> do Kong resolve isso na borda, sem tocar no código da API.",
      ],
      scene: {
        nodes: { redis: null, kong2: null, api: { tone: "bad", load: 98 } },
        flows: [f("client", "kong", "5.000 req/s", "bad", 4), f("kong", "api", undefined, "bad", 3)],
        metrics: [m("Cliente abusivo", "5.000 req/s", "bad"), m("CPU da API", "98%", "bad")],
      },
    },
    {
      title: "O plugin",
      short: "Plugin",
      tag: "solução",
      body: [
        "Você define o limite por janela: <code>second</code>, <code>minute</code>, <code>hour</code>, <code>day</code>, <code>month</code> ou <code>year</code>, e pode combinar várias. Sem autenticação, o Kong identifica o cliente pelo <b>IP</b>; com ela, pelo <b>consumer</b> ou credencial.",
        "Quando o limite estoura, a resposta é <code>429</code> com <code>Retry-After</code> e os headers <code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code> e <code>RateLimit-Reset</code> (e variantes <code>X-RateLimit-*</code> por janela).",
      ],
      watch: "Atrás de um proxy ou load balancer, configure o IP real do cliente. Senão, todos parecem o mesmo IP.",
      scene: {
        nodes: { redis: null, kong2: null, kong: { badge: "10 req/s" }, api: { load: 25 } },
        flows: [f("client", "kong", "5.000 req/s", "bad", 4), f("kong", "client", "429 + Retry-After", "bad", 2), f("kong", "api", "10 req/s", "ok", 1)],
        metrics: [m("Passam", "10 req/s", "ok"), m("Rejeitadas", "429", "info"), m("CPU da API", "25%", "ok")],
      },
    },
    {
      title: "Política local",
      short: "Local",
      tag: "ideia",
      body: [
        "Com <code>policy: local</code>, cada nó do Kong guarda o próprio contador em memória. É o mais rápido e não depende de nada, mas <b>cada nó conta sozinho</b>.",
        "Com três nós e um load balancer round-robin, um cliente com limite de 10 por segundo pode chegar perto de 30. Para proteger o backend de sobrecarga, isso costuma ser aceitável. Para limites contratuais, não.",
      ],
      watch: "Local é aproximado em escala. Um balanceamento consistente pelo cliente ajuda a aproximar do limite real.",
      scene: {
        nodes: { redis: null, kong: { badge: "contador local" }, kong2: { badge: "contador local" } },
        flows: [f("client", "kong", "10 req/s", "req", 2), f("client", "kong2", "10 req/s", "req", 2), f("kong", "api", undefined, "ok", 1), f("kong2", "api", undefined, "ok", 1)],
        metrics: [m("Limite configurado", "10 req/s", "info"), m("Passam de fato", "~20 req/s", "warn"), m("Custo", "mínimo", "ok")],
      },
    },
    {
      title: "Cluster e Redis",
      short: "Cluster, Redis",
      tag: "ideia",
      body: [
        "Com <code>policy: redis</code>, os nós compartilham o contador num Redis: o limite fica <b>exato</b>, ao custo de uma ida ao Redis por requisição. A política <code>cluster</code> usa o próprio datastore do Kong (o banco) e fica pesada em tráfego alto.",
        "Importante: <b>cluster não é suportada em hybrid mode nem no Konnect</b>, porque os data planes não têm banco. Nesses casos, use <code>redis</code>.",
      ],
      idea: "Precisão exige estado compartilhado. Estado compartilhado custa uma chamada a mais.",
      scene: {
        nodes: { kong: { badge: "policy: redis" }, kong2: { x: 560, y: 380, badge: "policy: redis" }, redis: { x: 560, y: 60, badge: "contador único" } },
        flows: [{ ...f("kong", "redis", "INCR", "req", 1), at: 0.4 }, { ...f("kong2", "redis", "INCR", "req", 1), at: 0.2 }, f("client", "kong", undefined, "req", 2), f("kong", "api", "10 req/s", "ok", 1)],
        metrics: [m("Limite real", "10 req/s", "ok"), m("Custo", "+1 ida ao Redis", "warn"), m("Hybrid / Konnect", "use redis", "info")],
      },
    },
    {
      title: "Mais apertado onde dói",
      short: "Por rota",
      tag: "ideia",
      body: [
        "Aplique o plugin em escopos diferentes: um limite generoso no <b>service</b> e um bem menor na route <code>/login</code> (por exemplo, 5 por minuto por IP) contra força bruta. O escopo mais específico prevalece.",
        "Para planos com cotas diferentes por grupo de consumers, a edição Enterprise oferece o <code>rate-limiting-advanced</code>. Na open source, você pode ter um plugin por consumer.",
      ],
      scene: {
        nodes: { redis: null, kong2: null, kong: { badge: "/login 5/min" }, api: { badge: "service 100/s" } },
        flows: [f("client", "kong", "POST /login", "bad", 3), f("kong", "client", "429", "bad", 2), f("kong", "api", "demais rotas", "ok", 1)],
        metrics: [m("Rota /login", "5 por minuto", "warn"), m("Demais rotas", "100 por segundo", "ok"), m("Força bruta", "contida", "ok")],
      },
    },
    {
      title: "Resumo: outros plugins",
      short: "Resumo",
      tag: "resumo",
      body: [
        "O limite de taxa é uma peça. Complete com <code>request-size-limiting</code> (barra corpos gigantes), <code>ip-restriction</code> (allow e deny por IP ou CIDR), <code>bot-detection</code> (user agents conhecidos) e <code>cors</code> (origens permitidas).",
        "Escolha a política pelo risco: <b>local</b> para proteção barata, <b>redis</b> para exatidão e hybrid. E meça os 429: se ninguém recebe, o limite está folgado demais; se todos recebem, está apertado demais.",
      ],
      idea: "Camadas pequenas e específicas protegem melhor que uma regra grande.",
      scene: {
        nodes: { redis: { badge: "exatidão" }, kong2: null, kong: { badge: "limites + plugins" } },
        flows: [line("client", "kong"), line("kong", "redis"), line("kong", "api")],
        metrics: [m("Taxa", "rate-limiting", "ok"), m("Tamanho", "request-size-limiting", "ok"), m("Origem", "ip-restriction", "ok")],
      },
    },
  ],
};
