import type { Lesson } from "../types";
import { f, m } from "./helpers";

export const awsResiliencia: Lesson = {
  slug: "aws-resiliencia",
  module: "aws",
  title: "Observabilidade e resiliência na AWS",
  summary: "CloudWatch, X-Ray, timeouts, SQS e DLQ: enxergue o que quebra e não deixe uma chamada lenta derrubar a API.",
  level: "Avançado",
  minutes: 12,
  keywords: ["cloudwatch", "x-ray", "sqs", "dlq", "timeout", "504", "502", "lambda", "observabilidade", "aws", "assíncrono"],
  learn: [
    "Métricas e logs de acesso do API Gateway",
    "Tracing com X-Ray",
    "Timeouts em camadas e o erro 504",
    "Processamento assíncrono com SQS",
    "DLQ e alarmes para não perder mensagens",
  ],
  baseNodes: [
    { id: "client", kind: "client", label: "Cliente", x: 100, y: 220 },
    { id: "gw", kind: "gateway", label: "API Gateway", x: 390, y: 220 },
    { id: "fn", kind: "service", label: "Lambda", x: 680, y: 220 },
    { id: "cw", kind: "monitor", label: "CloudWatch", x: 390, y: 70 },
    { id: "q", kind: "queue", label: "SQS", x: 390, y: 370 },
    { id: "dlq", kind: "queue", label: "DLQ", x: 680, y: 370 },
  ],
  steps: [
    {
      title: "Erro 504 sem pista",
      short: "Problema",
      tag: "problema",
      body: [
        "Clientes reclamam de <code>504</code> à noite. Os logs da Lambda estão limpos, o gateway não mostra nada e ninguém sabe se o problema é a Lambda, o banco ou a rede.",
        "Sem métricas, logs de acesso e traces ligados <b>antes</b> do incidente, a investigação vira adivinhação.",
      ],
      watch: "Observabilidade se liga antes do problema. Depois, só resta olhar para dados que não existem.",
      scene: {
        nodes: { cw: null, q: null, dlq: null, fn: { tone: "warn", badge: "lenta?" } },
        flows: [f("client", "gw", "GET /relatorio", "req", 2), f("gw", "fn", undefined, "req", 2), f("gw", "client", "504", "bad", 2)],
        metrics: [m("Erros 504", "8%", "bad"), m("Causa", "desconhecida", "warn"), m("Dados", "insuficientes", "bad")],
      },
    },
    {
      title: "CloudWatch: métricas e logs",
      short: "CloudWatch",
      tag: "ideia",
      body: [
        "O API Gateway publica métricas no CloudWatch: <code>Count</code>, <code>4XXError</code>, <code>5XXError</code>, <code>Latency</code> (tempo total) e <code>IntegrationLatency</code> (tempo do backend). A diferença entre as duas latências mostra se o tempo foi gasto no gateway ou atrás dele.",
        "Ative os <b>access logs</b> do stage em formato JSON com request id, rota, status, latência e identidade do chamador. Crie <b>alarmes</b> para taxa de 5XX e latência p99.",
      ],
      idea: "Latency menos IntegrationLatency é o custo do próprio gateway.",
      scene: {
        nodes: { q: null, dlq: null, cw: { badge: "alarme: 5XX > 1%" } },
        flows: [f("gw", "cw", "métricas + logs", "res", 2), f("gw", "fn", undefined, "req", 1), f("client", "gw", undefined, "req", 1)],
        metrics: [m("Latency", "9.800 ms", "bad"), m("IntegrationLatency", "9.700 ms", "bad"), m("Conclusão", "o backend é lento", "info")],
      },
    },
    {
      title: "X-Ray: siga a requisição",
      short: "X-Ray",
      tag: "ideia",
      body: [
        "Com o <b>AWS X-Ray</b>, cada requisição recebe um trace id que atravessa o gateway, a Lambda e as chamadas a banco e a outros serviços. O mapa mostra qual segmento consumiu os 9 segundos.",
        "No API Gateway, o X-Ray está disponível na <b>REST API</b>. Registre também o trace id nos logs para cruzar tudo na mesma busca.",
      ],
      scene: {
        nodes: { q: null, dlq: null, cw: { kind: "monitor", label: "X-Ray", badge: "trace id" }, fn: { badge: "banco: 9,3 s" } },
        flows: [f("client", "gw", "trace id", "req", 1), f("gw", "fn", undefined, "req", 1), f("gw", "cw", "segmentos", "res", 2)],
        metrics: [m("Gateway", "12 ms", "ok"), m("Lambda", "9,6 s", "bad"), m("Consulta ao banco", "9,3 s", "bad")],
      },
    },
    {
      title: "Timeouts em camadas",
      short: "Timeouts",
      tag: "ideia",
      body: [
        "O API Gateway espera pelo backend no máximo cerca de <b>29 segundos</b> numa REST API (30 s numa HTTP API) por padrão. Passou disso, o cliente recebe <code>504</code>. A Lambda tem o próprio timeout, configurado por você.",
        "A regra é <b>timeouts decrescentes</b>: o cliente espera mais que o gateway, o gateway mais que a Lambda, a Lambda mais que o banco. Assim a falha acontece no lugar certo e com uma mensagem útil.",
      ],
      watch: "Um relatório de 40 segundos nunca cabe numa chamada síncrona. Mude o modelo, não o timeout.",
      scene: {
        nodes: { cw: null, q: null, dlq: null, fn: { tone: "bad", badge: "timeout 25 s" }, gw: { badge: "limite ~29 s" } },
        flows: [f("client", "gw", "timeout 30 s", "req", 1), f("gw", "fn", "espera ≤ 29 s", "req", 1), f("gw", "client", "504", "bad", 1)],
        metrics: [m("Cliente", "30 s", "info"), m("Gateway", "~29 s", "info"), m("Lambda", "25 s", "info")],
      },
    },
    {
      title: "Assíncrono com SQS",
      short: "SQS",
      tag: "solução",
      body: [
        "Para trabalho longo, o gateway grava um pedido numa fila <b>SQS</b> (integração direta com serviços AWS, sem Lambda no meio) e responde na hora <code>202 Accepted</code> com um id de consulta. Um worker processa depois, no ritmo que aguenta.",
        "O cliente consulta <code>GET /relatorios/{id}</code> ou recebe um webhook. A fila também absorve picos: se a carga explode, as mensagens esperam em vez de derrubar o backend.",
      ],
      idea: "Responda rápido, processe depois. A fila protege o backend.",
      scene: {
        nodes: { cw: null, dlq: null, fn: { label: "Worker", badge: "consome em lote" }, q: { badge: "fila" } },
        flows: [f("client", "gw", "POST /relatorios", "req", 1), f("gw", "client", "202 + id", "ok", 1), f("gw", "q", "SendMessage", "req", 2), f("q", "fn", "lote", "req", 2)],
        metrics: [m("Resposta ao cliente", "~80 ms", "ok"), m("Pico", "absorvido pela fila", "ok"), m("504", "0", "ok")],
      },
    },
    {
      title: "DLQ e alarmes",
      short: "DLQ",
      tag: "resumo",
      body: [
        "Se o worker falha na mesma mensagem várias vezes (veneno, bug, dado inválido), ela volta à fila para sempre. Configure uma <b>dead-letter queue</b>: depois de um número de recebimentos (<code>maxReceiveCount</code>), a mensagem vai para a DLQ para ser inspecionada.",
        "Crie um <b>alarme</b> na quantidade de mensagens da DLQ e deixe o worker <b>idempotente</b>, porque o SQS padrão entrega ao menos uma vez e pode repetir mensagens. Resumo: métricas e traces para enxergar, timeouts coerentes para falhar bem, filas para desacoplar, DLQ para não perder nada.",
      ],
      idea: "Toda fila precisa de uma DLQ e de um alarme que alguém vê.",
      scene: {
        nodes: { fn: { label: "Worker", badge: "falhou 5 vezes" }, cw: { badge: "alarme DLQ > 0" } },
        flows: [f("q", "fn", undefined, "bad", 2), f("fn", "q", "volta à fila", "bad", 1), f("q", "dlq", "maxReceiveCount", "bad", 2), f("dlq", "cw", "alarme", "res", 1)],
        metrics: [m("Mensagem-veneno", "isolada na DLQ", "ok"), m("Fila principal", "segue fluindo", "ok"), m("Alarme", "dispara", "info")],
      },
    },
  ],
};
