import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const observabilidade: Lesson = {
  slug: "observabilidade",
  module: "confiabilidade",
  title: "Observabilidade",
  summary: "Saiba o que está acontecendo por dentro com logs, métricas, traces e SLOs.",
  level: "Intermediário",
  minutes: 10,
  keywords: ["logs", "métricas", "traces", "opentelemetry", "slo", "sli", "orçamento de erro", "alertas", "golden signals"],
  learn: [
    "Logs, métricas e traces e para que serve cada um",
    "Os quatro sinais de ouro",
    "Como um trace segue uma requisição entre serviços",
    "SLO e orçamento de erro",
    "Alertas que acordam a pessoa certa pelo motivo certo",
  ],
  baseNodes: [
    { id: "user", kind: "user", label: "Usuário", x: 90, y: 320 },
    { id: "api", kind: "server", label: "API", x: 330, y: 320 },
    { id: "db", kind: "db", label: "Banco", x: 600, y: 320 },
    { id: "obs", kind: "monitor", label: "Observabilidade", x: 330, y: 90 },
  ],
  steps: [
    {
      title: "\"Está lento.\" Por quê?",
      short: "O problema",
      tag: "problema",
      body: [
        "Chega a mensagem: a API está lenta. Sem dados, você só consegue <b>adivinhar</b>: o banco? a rede? uma nova versão? Cada hipótese custa tempo, e o usuário continua esperando.",
        "Observabilidade é conseguir responder perguntas novas sobre o sistema sem precisar mexer no código.",
      ],
      scene: {
        nodes: { obs: null, api: { tone: "warn" }, db: { tone: "warn" } },
        flows: [f("user", "api", "lento?", "low", 1), f("api", "db", "?", "low", 1)],
        metrics: [m("Causa", "desconhecida", "warn"), m("Tempo para achar", "horas", "bad")],
      },
    },
    {
      title: "Logs: o que aconteceu",
      short: "Logs",
      tag: "ideia",
      body: [
        "<b>Logs</b> são registros de eventos, com contexto. Prefira o formato estruturado (JSON), com campos como <code>nivel</code>, <code>rota</code>, <code>status</code>, <code>duracao_ms</code> e um <code>request_id</code>.",
        "Bons logs respondem \"o que aconteceu com esta requisição?\". Cuidado: nunca registre senhas, tokens ou dados pessoais.",
      ],
      watch: "Token no log é vazamento. Mascare Authorization, cookies e dados sensíveis.",
      scene: {
        flows: [f("api", "obs", "{\"rota\":\"/pedidos\",\"status\":200,\"ms\":912}", "res", 2)],
        metrics: [m("Formato", "JSON estruturado", "info"), m("Campo-chave", "request_id", "info")],
      },
    },
    {
      title: "Métricas: como está agora",
      short: "Métricas",
      tag: "ideia",
      body: [
        "<b>Métricas</b> são números agregados no tempo, baratos de guardar e ótimos para dashboards e alertas. Os quatro <b>sinais de ouro</b>:",
        "<b>Latência</b> (use percentis, p95 e p99, não só a média), <b>tráfego</b>, <b>erros</b> e <b>saturação</b> (CPU, fila, conexões).",
      ],
      idea: "A média esconde a cauda. O p99 mostra quem está sofrendo.",
      scene: {
        flows: [f("api", "obs", "contadores e histogramas", "res", 2), f("db", "obs", "saturação", "res", 1)],
        metrics: [m("Latência p95", "910 ms", "warn"), m("Tráfego", "820 req/s", "info"), m("Erros", "0,4%", "ok"), m("Saturação (banco)", "88%", "bad")],
      },
    },
    {
      title: "Traces: por onde a requisição passou",
      short: "Traces",
      tag: "ideia",
      body: [
        "Um <b>trace</b> segue uma requisição por vários serviços. Cada trecho é um <b>span</b> com tempo de início e duração, ligados por um <code>trace_id</code> que viaja nos headers (padrão W3C <code>traceparent</code>).",
        "Com OpenTelemetry você descobre que dos 912 ms, 840 foram numa única consulta ao banco.",
      ],
      scene: {
        nodes: { db: { tone: "bad", badge: "840 ms" }, api: { badge: "70 ms" } },
        flows: [f("user", "api", "trace 7f3a", "req", 1), f("api", "db", "span: SELECT pedidos", "bad", 1), f("api", "obs", "spans", "res", 1)],
        metrics: [m("Trace", "7f3a", "info"), m("Total", "912 ms", "warn"), m("Gargalo", "SELECT pedidos", "bad")],
      },
    },
    {
      title: "SLO e orçamento de erro",
      short: "SLO",
      tag: "ideia",
      body: [
        "Um <b>SLI</b> mede algo que importa ao usuário (por exemplo, % de requisições com sucesso em menos de 500 ms). O <b>SLO</b> é a meta: 99,9% em 30 dias.",
        "O que sobra é o <b>orçamento de erro</b>: 0,1% de falhas permitidas. Se ele está sobrando, dá para lançar mais rápido. Se acabou, a prioridade vira estabilidade.",
      ],
      idea: "SLO transforma confiabilidade numa decisão de negócio, não numa briga de opiniões.",
      scene: {
        nodes: { api: { tone: "ok" }, db: { tone: "ok" } },
        flows: [line("api", "obs"), line("db", "obs")],
        metrics: [m("SLO (30 dias)", "99,9%", "info"), m("Atual", "99,94%", "ok"), m("Orçamento restante", "62%", "ok")],
      },
    },
    {
      title: "Alertas que merecem acordar alguém",
      short: "Alertas",
      tag: "solução",
      body: [
        "Alerte sobre <b>sintomas que o usuário sente</b> (taxa de erro, latência, queima do orçamento), não sobre toda causa possível (CPU a 80%). Cada alerta deve ter dono e um passo seguinte claro, de preferência com um runbook.",
        "Alertas demais viram ruído e as pessoas passam a ignorá-los.",
      ],
      watch: "Se um alerta dispara e ninguém age, remova ou ajuste. Fadiga de alerta mata a resposta a incidentes.",
      scene: {
        nodes: { obs: { tone: "warn", badge: "queima de orçamento 10x" } },
        flows: [f("obs", "user", "página para o plantão", "low", 1)],
        metrics: [m("Alerta", "erro > 2% por 5 min", "warn"), m("Dono", "time de pedidos", "info"), m("Runbook", "link no alerta", "ok")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "<b>Logs</b> contam o que aconteceu, <b>métricas</b> mostram como está, <b>traces</b> mostram por onde passou. Juntos, com SLOs e alertas bem escolhidos, transformam \"está lento\" em \"a consulta X do serviço Y\" em minutos.",
      ],
      idea: "Instrumente antes do incidente. Depois é tarde.",
      scene: {
        flows: [line("user", "api"), line("api", "db"), line("api", "obs"), line("db", "obs")],
        metrics: [m("Tempo para achar a causa", "minutos", "ok"), m("Sinais", "logs + métricas + traces", "ok")],
      },
    },
  ],
};
