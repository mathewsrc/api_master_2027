import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const loadBalancer: Lesson = {
  slug: "load-balancer",
  module: "escala",
  title: "Load balancer",
  summary: "Espalhe o tráfego entre várias máquinas e tire do ar as que falham, sem o usuário perceber.",
  level: "Iniciante",
  minutes: 10,
  keywords: ["balanceador", "round robin", "least connections", "health check", "sticky session", "escala horizontal"],
  learn: [
    "Por que uma máquina só vira gargalo e ponto de falha",
    "Escala vertical e horizontal",
    "Como o load balancer escolhe o destino",
    "Health checks e failover",
    "Por que sessões presas atrapalham a escala",
  ],
  baseNodes: [
    { id: "users", kind: "user", label: "Usuários", x: 100, y: 220 },
    { id: "lb", kind: "lb", label: "Load balancer", x: 340, y: 220 },
    { id: "s1", kind: "server", label: "Servidor 1", x: 620, y: 90 },
    { id: "s2", kind: "server", label: "Servidor 2", x: 620, y: 220 },
    { id: "s3", kind: "server", label: "Servidor 3", x: 620, y: 350 },
  ],
  steps: [
    {
      title: "Um servidor só não aguenta",
      short: "O problema",
      tag: "problema",
      body: [
        "Sua API roda em <b>uma máquina</b>. Num dia de promoção o tráfego sobe, a CPU encosta em 100% e as respostas começam a falhar.",
        "Pior: se essa máquina cair, a API inteira cai junto.",
      ],
      idea: "Uma máquina é limite de capacidade e também ponto único de falha.",
      scene: {
        nodes: { lb: null, s2: null, s3: null, s1: { tone: "bad", load: 98, badge: "sobrecarregado" } },
        flows: [f("users", "s1", "5.000 req/s", "bad", 4)],
        metrics: [m("Tráfego", "5.000 req/s", "info"), m("CPU", "98%", "bad"), m("Erros", "31%", "bad")],
      },
    },
    {
      title: "Mais máquinas, um endereço só",
      short: "Escalar",
      tag: "ideia",
      body: [
        "Você pode comprar uma máquina maior (<b>escala vertical</b>) ou adicionar várias iguais (<b>escala horizontal</b>). A vertical tem teto e continua com ponto único de falha. A horizontal cresce quase sem limite.",
        "Mas surge uma pergunta: com três servidores, para qual deles o cliente envia o pedido?",
      ],
      idea: "Escala horizontal exige alguém que distribua o tráfego.",
      scene: {
        nodes: { lb: null },
        flows: [line("users", "s1", "low"), line("users", "s2", "low"), line("users", "s3", "low")],
        metrics: [m("Servidores", "3", "info"), m("Quem escolhe?", "ninguém", "warn")],
      },
    },
    {
      title: "Entra o load balancer",
      short: "Distribuir",
      tag: "solução",
      body: [
        "O <b>load balancer</b> fica na frente, com um endereço único. Cada requisição que chega é enviada a uma das instâncias saudáveis.",
        "Para o cliente nada muda: ele continua falando com um único endereço.",
      ],
      idea: "O load balancer esconde quantas máquinas existem atrás dele.",
      scene: {
        nodes: { s1: { load: 33 }, s2: { load: 33 }, s3: { load: 34 } },
        flows: [f("users", "lb", "5.000 req/s", "req", 4), f("lb", "s1", undefined, "req", 2), f("lb", "s2", undefined, "req", 2), f("lb", "s3", undefined, "req", 2)],
        metrics: [m("Tráfego", "5.000 req/s", "info"), m("CPU por servidor", "33%", "ok"), m("Erros", "0%", "ok")],
      },
    },
    {
      title: "Como ele escolhe?",
      short: "Algoritmos",
      tag: "ideia",
      body: [
        "<b>Round robin</b> reveza entre os servidores em ordem. É simples e funciona bem quando as requisições custam parecido.",
        "<b>Least connections</b> envia para quem tem menos conexões abertas: melhor quando há chamadas lentas e rápidas misturadas. <b>Hash</b> por IP ou por chave mantém o mesmo cliente no mesmo servidor.",
      ],
      idea: "Escolha o algoritmo pelo formato da sua carga, não pelo nome.",
      scene: {
        nodes: { lb: { badge: "least connections" }, s1: { load: 72, badge: "40 conexões" }, s2: { load: 55, badge: "28 conexões" }, s3: { load: 20, badge: "9 conexões" } },
        flows: [f("users", "lb"), f("lb", "s1", undefined, "req", 1), f("lb", "s2", undefined, "req", 2), f("lb", "s3", "próximo", "req", 4)],
        metrics: [m("Algoritmo", "least conn.", "info"), m("Mais ocioso", "Servidor 3", "ok")],
      },
    },
    {
      title: "Health checks e failover",
      short: "Health check",
      tag: "solução",
      body: [
        "O load balancer testa cada servidor periodicamente, por exemplo <code>GET /saude</code>. Se um falha algumas vezes seguidas, ele sai da rotação.",
        "Os usuários continuam sendo atendidos pelas outras instâncias, e o servidor volta quando passar a responder de novo.",
      ],
      watch: "Um health check que só devolve 200 sem testar o banco esconde falhas reais. Teste o que importa, com cuidado para não derrubar tudo por uma dependência opcional.",
      scene: {
        nodes: { s2: { tone: "bad", badge: "falhou", load: 0 }, s1: { load: 50 }, s3: { load: 50 } },
        flows: [f("users", "lb"), f("lb", "s1", undefined, "req", 2), { ...line("lb", "s2", "bad"), label: "GET /saude ✗" }, f("lb", "s3", undefined, "req", 2)],
        metrics: [m("Instâncias saudáveis", "2 de 3", "warn"), m("Erros", "0%", "ok"), m("CPU por servidor", "50%", "ok")],
      },
    },
    {
      title: "Caso: a sessão que ficou na memória",
      short: "Sessão presa",
      tag: "caso",
      body: [
        "O login guarda a sessão na memória do Servidor 1. Na próxima requisição o balanceador envia o usuário ao Servidor 2, que não conhece a sessão, e o app pede login de novo.",
        "Há dois caminhos: <b>sticky sessions</b> (prender o usuário a um servidor, o que limita a escala e piora o failover) ou <b>tornar os servidores stateless</b>, com a sessão num armazenamento compartilhado ou num token.",
      ],
      idea: "Servidores stateless podem ser criados e destruídos livremente. É isso que viabiliza autoscaling.",
      scene: {
        nodes: { s1: { badge: "sessão aqui", tone: "warn" }, s2: { badge: "sem a sessão", tone: "bad" } },
        flows: [f("users", "lb"), f("lb", "s2", "401 sem sessão", "bad", 2), line("lb", "s1", "low")],
        metrics: [m("Logins repetidos", "42%", "bad"), m("Causa", "estado local", "warn")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Um load balancer dá <b>capacidade</b> (distribui carga) e <b>disponibilidade</b> (tira instâncias doentes do ar). Para isso funcionar, as instâncias precisam ser intercambiáveis.",
        "Lembre que o próprio balanceador também precisa de redundância, senão você só moveu o ponto único de falha de lugar.",
      ],
      idea: "Distribuir, verificar, e manter os servidores sem estado.",
      scene: {
        nodes: { s1: { load: 33 }, s2: { load: 33 }, s3: { load: 34 }, lb: { badge: "redundante" } },
        flows: [f("users", "lb"), f("lb", "s1"), f("lb", "s2"), f("lb", "s3")],
        metrics: [m("Capacidade", "3x", "ok"), m("Disponibilidade", "↑", "ok"), m("Erros", "0%", "ok")],
      },
    },
  ],
};
