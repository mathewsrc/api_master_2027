import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const cache: Lesson = {
  slug: "cache",
  module: "escala",
  title: "Cache",
  summary: "Guarde respostas que se repetem e proteja o banco, sem servir dados velhos para sempre.",
  level: "Iniciante",
  minutes: 10,
  keywords: ["cache", "redis", "ttl", "invalidação", "cache aside", "stampede", "hit", "miss"],
  learn: [
    "Por que ler do banco toda vez é caro",
    "O padrão cache-aside, com hit e miss",
    "TTL e o preço do frescor",
    "Como invalidar quando o dado muda",
    "A avalanche de cache e como evitá-la",
  ],
  baseNodes: [
    { id: "users", kind: "user", label: "Usuários", x: 100, y: 220 },
    { id: "api", kind: "server", label: "API", x: 340, y: 220 },
    { id: "cache", kind: "cache", label: "Cache", x: 560, y: 90 },
    { id: "db", kind: "db", label: "Banco", x: 640, y: 340 },
  ],
  steps: [
    {
      title: "Toda leitura vai ao banco",
      short: "O problema",
      tag: "problema",
      body: [
        "A página de um produto popular é pedida milhares de vezes por minuto, e o resultado é quase sempre o mesmo. Mesmo assim a API consulta o banco em toda requisição.",
        "O banco, que é a parte mais difícil de escalar, fica saturado fazendo trabalho repetido.",
      ],
      idea: "Ler muito e escrever pouco é o cenário em que o cache mais compensa.",
      scene: {
        nodes: { cache: null, db: { tone: "bad", load: 92 }, api: { load: 55 } },
        flows: [f("users", "api", "GET /produtos/7", "req", 3), f("api", "db", "SELECT", "bad", 4)],
        metrics: [m("Latência p95", "480 ms", "warn"), m("CPU do banco", "92%", "bad"), m("Leituras repetidas", "88%", "info")],
      },
    },
    {
      title: "Cache-aside: primeiro pergunta ao cache",
      short: "Cache-aside",
      tag: "ideia",
      body: [
        "No padrão <b>cache-aside</b> a API pergunta ao cache primeiro. Se o dado não está lá (<b>miss</b>), busca no banco, devolve ao usuário e guarda uma cópia no cache para as próximas vezes.",
      ],
      idea: "Cache é uma cópia rápida e descartável. A fonte da verdade continua sendo o banco.",
      scene: {
        nodes: { db: { load: 30 }, cache: { badge: "vazio" } },
        flows: [f("api", "cache", "GET produto:7", "req"), f("cache", "api", "miss", "bad", 1), f("api", "db", "SELECT", "req"), f("api", "cache", "SET produto:7", "ok", 1)],
        metrics: [m("Resultado", "miss", "warn"), m("Latência", "120 ms", "warn")],
      },
    },
    {
      title: "Cache hit: o banco descansa",
      short: "Hit",
      tag: "solução",
      body: [
        "Da segunda requisição em diante o dado já está no cache. A resposta sai em poucos milissegundos e o banco nem é consultado.",
        "A métrica que importa é a <b>taxa de acertos</b> (hit rate): quanto maior, menos trabalho o banco faz.",
      ],
      scene: {
        nodes: { db: { tone: "dim", load: 14 }, cache: { badge: "produto:7" } },
        flows: [f("users", "api", "GET /produtos/7", "req", 3), f("api", "cache", "GET produto:7", "req", 2), f("cache", "api", "hit", "ok", 3)],
        metrics: [m("Latência p95", "45 ms", "ok"), m("CPU do banco", "14%", "ok"), m("Acertos", "85%", "ok")],
      },
    },
    {
      title: "TTL: por quanto tempo vale",
      short: "TTL",
      tag: "ideia",
      body: [
        "Toda entrada do cache ganha um <b>TTL</b> (time to live). Passado esse tempo ela expira e a próxima leitura busca de novo no banco.",
        "TTL curto deixa o dado mais fresco, mas reduz os acertos. TTL longo acerta mais, mas pode servir informação velha.",
      ],
      watch: "Escolha o TTL pela tolerância do negócio: preço de produto aceita 1 minuto; saldo bancário, quase nada.",
      scene: {
        nodes: { cache: { badge: "TTL 60 s" }, db: { tone: "dim", load: 14 } },
        flows: [f("api", "cache", "produto:7 (expira em 42 s)", "ok", 1)],
        metrics: [m("TTL", "60 s", "info"), m("Frescor máximo", "60 s", "info"), m("Acertos", "85%", "ok")],
      },
    },
    {
      title: "Invalidação: quando o dado muda",
      short: "Invalidar",
      tag: "ideia",
      body: [
        "O preço do produto mudou. Se você só atualizar o banco, o cache continuará entregando o preço antigo até o TTL acabar.",
        "A estratégia mais comum é <b>apagar a chave</b> do cache junto com a escrita. A próxima leitura repopula com o valor novo.",
      ],
      idea: "Há duas coisas difíceis em computação: nomear coisas e invalidar cache.",
      scene: {
        nodes: { db: { load: 20 }, cache: { badge: "produto:7 apagado" } },
        flows: [f("api", "db", "UPDATE preço", "req"), f("api", "cache", "DEL produto:7", "bad", 1)],
        metrics: [m("Escritas", "1", "info"), m("Cache de produto:7", "removido", "warn")],
      },
    },
    {
      title: "Caso: a avalanche de cache",
      short: "Avalanche",
      tag: "caso",
      body: [
        "Uma chave muito popular expira. No mesmo instante mil requisições dão miss e todas vão ao banco para recalcular o mesmo dado. É o <b>cache stampede</b>.",
        "Defesas: um <b>lock</b> para que só uma requisição recalcule, <b>TTL com jitter</b> para as chaves não expirarem juntas e <b>stale-while-revalidate</b> para servir o valor antigo enquanto atualiza.",
      ],
      watch: "Um banco que sobrevive ao tráfego normal pode cair quando todo o cache esfria de uma vez.",
      scene: {
        nodes: { db: { tone: "bad", load: 100, badge: "1.000 queries iguais" }, cache: { tone: "warn", badge: "expirou" } },
        flows: [f("users", "api", "1.000 req/s", "req", 4), f("api", "cache", "miss", "bad", 2), f("api", "db", "recalcular", "bad", 4)],
        metrics: [m("Acertos", "0%", "bad"), m("CPU do banco", "100%", "bad"), m("Erros", "18%", "bad")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Cache troca <b>frescor</b> por <b>velocidade e capacidade</b>. Use onde há leitura repetida, defina TTL, planeje a invalidação e proteja o banco contra a avalanche.",
        "Também existem caches de borda (CDN) e do navegador, controlados por headers como <code>Cache-Control</code> e <code>ETag</code>.",
      ],
      idea: "Cache aside, TTL, invalidação por escrita e proteção contra stampede.",
      scene: {
        nodes: { db: { load: 14 } },
        flows: [line("users", "api"), line("api", "cache"), line("api", "db", "low")],
        metrics: [m("Latência p95", "45 ms", "ok"), m("Acertos", "85%", "ok"), m("CPU do banco", "14%", "ok")],
      },
    },
  ],
};
