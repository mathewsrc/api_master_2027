import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const rateLimiting: Lesson = {
  slug: "rate-limiting",
  module: "confiabilidade",
  title: "Rate limiting",
  summary: "Dê a cada cliente um orçamento justo, para que um script descontrolado não derrube todo mundo.",
  level: "Intermediário",
  minutes: 11,
  keywords: ["rate limit", "throttling", "429", "retry-after", "token bucket", "sliding window", "cota", "tenant", "load shedding"],
  learn: [
    "Por que um único cliente pode prejudicar todos",
    "Token bucket: rajadas permitidas, taxa sustentada",
    "Janela fixa e janela deslizante",
    "429, Retry-After e como o cliente reage",
    "Limites compartilhados entre várias instâncias",
  ],
  baseNodes: [
    { id: "users", kind: "user", label: "Usuários reais", x: 100, y: 110 },
    { id: "script", kind: "client", label: "Script", x: 100, y: 330, badge: "com bug" },
    { id: "gw", kind: "gateway", label: "Gateway", x: 390, y: 220 },
    { id: "api", kind: "server", label: "API", x: 680, y: 220 },
    { id: "redis", kind: "cache", label: "Contador (Redis)", x: 390, y: 60 },
  ],
  steps: [
    {
      title: "Um script, todo mundo sofre",
      short: "Descontrole",
      tag: "problema",
      body: [
        "O script de um cliente tem um bug e chama sua API em loop: 5.000 requisições por segundo. A API gasta quase toda a capacidade com ele.",
        "As requisições dos usuários reais ficam enfileiradas e estouram o timeout. Ninguém atacou: um cliente só levou mais do que a sua parte.",
      ],
      watch: "Capacidade compartilhada precisa de uma regra de justiça. Sem ela, quem faz mais barulho ganha.",
      scene: {
        nodes: { redis: null, api: { tone: "bad", load: 99 } },
        flows: [f("script", "gw", "5.000 req/s", "bad", 4), f("users", "gw", "200 req/s", "req", 1), f("gw", "api", undefined, "bad", 3)],
        metrics: [m("Script", "5.000 req/s", "bad"), m("Usuários atendidos", "61%", "bad"), m("CPU da API", "99%", "bad"), m("Rejeitadas (429)", "0/s", "dim")],
      },
    },
    {
      title: "Um limite por cliente",
      short: "Limite",
      tag: "solução",
      body: [
        "O gateway passa a contar as requisições <b>por cliente</b> (pela API key ou pelo token) e rejeita o que exceder, por exemplo 100 por segundo.",
        "A resposta é <code>429 Too Many Requests</code>. O script continua barulhento, mas só consome a própria cota. A API volta a respirar.",
      ],
      idea: "O limite protege os outros clientes e a própria API.",
      scene: {
        nodes: { redis: null, gw: { badge: "100 req/s por cliente" }, api: { load: 28 } },
        flows: [f("script", "gw", "5.000 req/s", "bad", 4), f("gw", "script", "429", "bad", 2), f("users", "gw", undefined, "req", 1), f("gw", "api", "100 + 200 req/s", "req", 2)],
        metrics: [m("Script", "100 req/s", "warn"), m("Usuários atendidos", "100%", "ok"), m("CPU da API", "28%", "ok"), m("Rejeitadas (429)", "4.900/s", "info")],
      },
    },
    {
      title: "Token bucket",
      short: "Token bucket",
      tag: "ideia",
      body: [
        "Imagine um balde que guarda até <b>10 fichas</b> e recebe <b>2 fichas por segundo</b>. Cada requisição gasta uma. Balde cheio permite uma <b>rajada</b> de 10 de uma vez, e depois a taxa se estabiliza em 2 por segundo. Balde vazio: <code>429</code>.",
        "Dois números, duas decisões: a <b>capacidade</b> define a rajada tolerada e a <b>recarga</b> define a taxa sustentada.",
      ],
      idea: "Token bucket tolera rajadas curtas e ainda limita a média.",
      scene: {
        nodes: { redis: null, gw: { badge: "balde 10 · +2/s" }, script: { badge: "rajada de 10" } },
        flows: [f("script", "gw", "10 de uma vez", "req", 4), f("gw", "api", "10 passam", "ok", 3)],
        metrics: [m("Capacidade", "10 fichas", "info"), m("Recarga", "2/s", "info"), m("Rajada aceita", "10", "ok")],
      },
    },
    {
      title: "Outros algoritmos",
      short: "Algoritmos",
      tag: "ideia",
      body: [
        "<b>Janela fixa:</b> conta por minuto fechado. É simples, mas permite <i>o dobro</i> na virada: 100 no fim de uma janela e mais 100 no começo da seguinte.",
        "<b>Janela deslizante:</b> olha os últimos 60 segundos a partir de agora. É mais justa e custa mais memória. <b>Leaky bucket</b> suaviza a saída num ritmo constante.",
      ],
      watch: "Com janela fixa, um cliente esperto aproveita o instante da virada para dobrar o próprio limite.",
      scene: {
        nodes: { redis: null, gw: { badge: "janela deslizante" } },
        flows: [f("script", "gw", "últimos 60 s", "req", 2), f("gw", "api", undefined, "ok", 2)],
        metrics: [m("Janela fixa", "até 2x na virada", "warn"), m("Janela deslizante", "justa", "ok"), m("Token bucket", "rajada + média", "ok")],
      },
    },
    {
      title: "Diga ao cliente o que fazer",
      short: "Headers",
      tag: "ideia",
      body: [
        "Um bom <code>429</code> informa quando tentar de novo: <code>Retry-After: 3</code>. Vários provedores também enviam o saldo: <code>RateLimit-Limit</code>, <code>RateLimit-Remaining</code> e <code>RateLimit-Reset</code> (ou o clássico <code>X-RateLimit-*</code>).",
        "Clientes bem escritos obedecem o <code>Retry-After</code> e usam backoff. Sem essas informações, eles tentam de novo imediatamente e pioram a situação.",
      ],
      scene: {
        nodes: { redis: null },
        flows: [f("script", "gw", "GET /pedidos", "req", 2), f("gw", "script", "429 · Retry-After: 3", "bad", 1)],
        metrics: [m("Status", "429", "warn"), m("Retry-After", "3 s", "info"), m("Restante", "0", "warn")],
      },
    },
    {
      title: "Várias instâncias do gateway",
      short: "Compartilhado",
      tag: "ideia",
      body: [
        "Com três gateways, cada um contando sozinho, o cliente pode fazer três vezes o limite. O contador precisa ser <b>compartilhado</b>, normalmente num Redis com incremento atômico.",
        "Em troca você paga um salto de rede por requisição. Para sistemas enormes, aceita-se limite aproximado: contagem local com sincronização periódica.",
      ],
      watch: "Decida o que fazer se o Redis cair: liberar tudo (fail open) ou bloquear tudo (fail closed). Cada escolha tem custo.",
      scene: {
        nodes: { gw: { badge: "3 instâncias" } },
        flows: [f("script", "gw", undefined, "req", 3), f("gw", "redis", "INCR cliente:42", "req", 2), f("redis", "gw", "98/100", "res", 1)],
        metrics: [m("Contador", "compartilhado", "ok"), m("Custo", "+1 salto", "warn"), m("Limite real", "100 req/s", "ok")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Escolha a <b>chave</b> do limite (cliente, usuário, rota), o <b>algoritmo</b> (token bucket costuma servir) e comunique com <code>429</code> e <code>Retry-After</code>. Considere cotas diferentes por plano ou tenant.",
        "Para sobrecarga global, adicione <b>load shedding</b>: descarte primeiro o tráfego menos importante para manter o essencial funcionando.",
      ],
      idea: "Limites justos mantêm o serviço previsível para todos.",
      scene: {
        nodes: { gw: { badge: "limite por cliente" }, api: { load: 30 } },
        flows: [line("script", "gw", "low"), line("users", "gw"), line("gw", "api"), line("gw", "redis")],
        metrics: [m("Justiça", "por cliente", "ok"), m("Informação", "429 + Retry-After", "ok"), m("Proteção", "API estável", "ok")],
      },
    },
  ],
};
