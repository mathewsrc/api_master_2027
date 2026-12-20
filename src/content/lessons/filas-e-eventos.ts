import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const filasEEventos: Lesson = {
  slug: "filas-e-eventos",
  module: "comunicacao",
  title: "Filas e eventos",
  summary: "Responda rápido, processe depois e sobreviva a picos sem perder trabalho.",
  level: "Intermediário",
  minutes: 10,
  keywords: ["fila", "queue", "mensageria", "worker", "dlq", "dead letter", "at least once", "idempotência", "pub sub", "assíncrono"],
  learn: [
    "Por que tirar trabalho lento do caminho da requisição",
    "Produtor, fila e consumidores",
    "Como a fila absorve picos",
    "Entrega pelo menos uma vez e duplicatas",
    "Mensagens venenosas e dead letter queue",
  ],
  baseNodes: [
    { id: "user", kind: "user", label: "Usuário", x: 110, y: 340 },
    { id: "api", kind: "server", label: "API", x: 390, y: 340 },
    { id: "queue", kind: "queue", label: "Fila", x: 390, y: 110 },
    { id: "w1", kind: "service", label: "Worker 1", x: 650, y: 50 },
    { id: "w2", kind: "service", label: "Worker 2", x: 650, y: 170 },
    { id: "dlq", kind: "queue", label: "DLQ", x: 650, y: 330 },
  ],
  steps: [
    {
      title: "Trabalho lento no caminho da requisição",
      short: "O problema",
      tag: "problema",
      body: [
        "Ao criar um pedido a API cobra o cartão, gera a nota fiscal, envia e-mail e atualiza o estoque, tudo antes de responder. O usuário espera mais de quatro segundos.",
        "Se o serviço de e-mail estiver fora, o pedido inteiro falha por causa de algo que poderia esperar.",
      ],
      scene: {
        nodes: { queue: null, w1: null, w2: null, dlq: null, api: { tone: "warn", load: 90, badge: "faz tudo sozinha" } },
        flows: [f("user", "api", "POST /pedidos", "req", 2), f("api", "user", "após 4,2 s", "low", 1)],
        metrics: [m("Tempo de resposta", "4,2 s", "bad"), m("Acoplamento", "alto", "warn")],
      },
    },
    {
      title: "Responda rápido, trabalhe depois",
      short: "Assíncrono",
      tag: "solução",
      body: [
        "A API valida o pedido, coloca uma mensagem na <b>fila</b> e responde <code>202 Accepted</code>. O trabalho pesado fica com consumidores separados.",
        "O usuário recebe a resposta em milissegundos, e falhas nas etapas lentas deixam de derrubar o pedido.",
      ],
      idea: "A fila separa quem produz trabalho de quem o executa.",
      scene: {
        nodes: { w1: null, w2: null, dlq: null },
        flows: [f("user", "api", "POST /pedidos", "req", 2), f("api", "queue", "pedido #41", "req", 2), f("api", "user", "202 Accepted", "res", 2)],
        metrics: [m("Tempo de resposta", "80 ms", "ok"), m("Na fila", "1", "info")],
      },
    },
    {
      title: "Workers consomem a fila",
      short: "Consumidores",
      tag: "ideia",
      body: [
        "Os <b>workers</b> retiram mensagens, processam e confirmam (<b>ack</b>). Se um worker cai no meio, a mensagem volta para a fila e outro a pega.",
        "Para processar mais depressa, basta subir mais workers: eles competem pela mesma fila.",
      ],
      scene: {
        nodes: { w2: null, dlq: null, w1: { load: 40 } },
        flows: [f("queue", "w1", "pedido #41", "req", 2), f("w1", "queue", "ack", "ok", 1)],
        metrics: [m("Processadas/s", "120", "ok"), m("Na fila", "3", "info")],
      },
    },
    {
      title: "Pico de tráfego",
      short: "Pico",
      tag: "ideia",
      body: [
        "Numa promoção chegam 10 vezes mais pedidos do que os workers conseguem processar. Sem fila, a API cairia. Com ela, as mensagens se acumulam e são processadas assim que há capacidade.",
        "Você escala os workers pelo <b>tamanho do backlog</b> e o sistema se recupera sozinho.",
      ],
      watch: "Observe a idade da mensagem mais antiga. Uma fila crescendo sem parar significa que os consumidores não dão conta.",
      scene: {
        nodes: { dlq: null, queue: { tone: "warn", badge: "12.000 na fila" }, w1: { load: 90 }, w2: { load: 90 } },
        flows: [f("api", "queue", "pico", "bad", 4), f("queue", "w1", undefined, "req", 2), f("queue", "w2", undefined, "req", 2)],
        metrics: [m("Entrando/s", "1.200", "warn"), m("Processando/s", "240", "info"), m("Mais antiga", "50 s", "warn")],
      },
    },
    {
      title: "Entregue pelo menos uma vez",
      short: "Duplicatas",
      tag: "ideia",
      body: [
        "O worker processa a mensagem #41, mas a confirmação se perde na rede. A fila entende que ela não foi tratada e <b>entrega de novo</b>. O pedido corre o risco de ser cobrado duas vezes.",
        "A maioria das filas garante entrega <b>pelo menos uma vez</b>, não exatamente uma. A defesa é o consumidor ser <b>idempotente</b>: guardar o id da mensagem e ignorar repetições.",
      ],
      idea: "Se a entrega pode duplicar, o processamento precisa tolerar duplicatas.",
      scene: {
        nodes: { dlq: null, w2: null, queue: { badge: "reentrega da #41" }, w1: { tone: "warn", badge: "já processei #41?" } },
        flows: [f("queue", "w1", "#41", "req", 1), f("w1", "queue", "ack perdido ✗", "bad", 1)],
        metrics: [m("Mensagem", "#41", "info"), m("Entregas", "2", "warn"), m("Cobranças", "1 (com dedup)", "ok")],
      },
    },
    {
      title: "Caso: a mensagem venenosa",
      short: "Veneno",
      tag: "caso",
      body: [
        "Uma mensagem malformada faz o worker quebrar. Ela volta para a fila, outro worker pega, quebra também, e o ciclo continua enquanto o backlog cresce. Reiniciar os workers não ajuda.",
        "A solução é limitar tentativas e enviar a mensagem para uma <b>dead letter queue</b> (DLQ), onde alguém investiga sem travar o resto.",
      ],
      watch: "Alerte sobre mensagens na DLQ. Uma DLQ esquecida é perda silenciosa de dados.",
      scene: {
        nodes: { w1: { tone: "bad", badge: "crash", load: 100 }, w2: { tone: "bad", badge: "crash", load: 100 }, dlq: { tone: "warn", badge: "1 mensagem" } },
        flows: [f("queue", "w1", "#99 ✗", "bad", 1), f("queue", "w2", "#99 ✗", "bad", 1), f("queue", "dlq", "após 5 falhas", "low", 2)],
        metrics: [m("Tentativas da #99", "5", "bad"), m("Na DLQ", "1", "warn"), m("Fila destravada", "sim", "ok")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Filas dão <b>desacoplamento</b>, <b>absorção de picos</b> e <b>resiliência</b>. Em troca, você lida com processamento assíncrono: duplicatas, ordem e acompanhamento.",
        "Quando vários serviços precisam saber do mesmo fato, o padrão <b>pub/sub</b> publica o evento uma vez e cada interessado recebe a sua cópia.",
      ],
      idea: "Ack, idempotência, backoff e DLQ são o kit mínimo.",
      scene: {
        nodes: { dlq: { badge: "monitorada" }, w1: { load: 40 }, w2: { load: 40 } },
        flows: [line("user", "api"), line("api", "queue"), line("queue", "w1"), line("queue", "w2"), line("queue", "dlq", "low")],
        metrics: [m("Resposta", "80 ms", "ok"), m("Backlog", "0", "ok"), m("DLQ", "monitorada", "ok")],
      },
    },
  ],
};
