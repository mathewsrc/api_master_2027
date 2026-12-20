import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const awsIntegracaoServicos: Lesson = {
  slug: "aws-integracao-servicos",
  module: "aws",
  title: "Sem Lambda: integrar direto com SQS, DynamoDB e Step Functions",
  summary: "O API Gateway chama serviços da AWS sem função no meio, usando papel IAM e templates, e quando isso vale a pena.",
  level: "Avançado",
  minutes: 12,
  keywords: ["integração de serviço", "sqs", "dynamodb", "step functions", "vtl", "mapping template", "credentials", "iam", "api gateway", "aws", "sem lambda", "assíncrono"],
  learn: [
    "Por que uma Lambda só repassando para o SQS é custo desnecessário",
    "Integração do tipo aws com uri de serviço e papel IAM",
    "Mapping templates em VTL para montar a chamada",
    "Tratar respostas e erros do serviço",
    "Quando a integração direta é a escolha certa, e quando não é",
  ],
  baseNodes: [
    { id: "client", kind: "client", label: "Cliente", x: 100, y: 220 },
    { id: "gw", kind: "gateway", label: "API Gateway", x: 380, y: 220 },
    { id: "fn", kind: "server", label: "Lambda", x: 380, y: 60 },
    { id: "iam", kind: "key", label: "Papel IAM", x: 380, y: 380 },
    { id: "sqs", kind: "queue", label: "SQS", x: 690, y: 100 },
    { id: "ddb", kind: "db", label: "DynamoDB", x: 690, y: 330 },
  ],
  steps: [
    {
      title: "A Lambda que só repassa",
      short: "Problema",
      tag: "problema",
      body: [
        "Uma rota recebe um pedido, valida e coloca uma mensagem no SQS. A Lambda no meio só chama <code>SendMessage</code>. Cada chamada paga a invocação, ganha latência e traz cold start, por um trabalho que não exige código.",
        "Além disso, é uma peça a mais para manter, versionar, monitorar e proteger. Quando a função não faz nada de especial, ela é só um intermediário caro.",
      ],
      watch: "Lambda que apenas repassa uma chamada para outro serviço da AWS é candidata a ser removida.",
      scene: {
        nodes: { iam: null, ddb: null, fn: { tone: "warn", badge: "só repassa" } },
        flows: [f("client", "gw", "POST /pedidos", "req", 2), f("gw", "fn", "invoca", "req", 2), f("fn", "sqs", "SendMessage", "req", 2)],
        metrics: [m("Custo", "invocação + gateway", "warn"), m("Latência extra", "dezenas de ms", "warn"), m("Peças para manter", "mais uma", "warn")],
      },
    },
    {
      title: "type: aws e a uri do serviço",
      short: "type: aws",
      tag: "ideia",
      body: [
        "Com <code>type: aws</code>, a <code>uri</code> deixa de ser uma função e passa a ser a <b>ação de um serviço</b>, no formato <code>arn:aws:apigateway:regiao:sqs:path/conta/fila</code> (ou <code>:action/SendMessage</code>). O gateway chama a API do serviço em nome do cliente.",
        "A função de autorização é o campo <code>credentials</code>: o ARN de um <b>papel IAM</b> que o gateway assume. Esse papel deve ter só a permissão necessária, como <code>sqs:SendMessage</code> nessa fila, e nada além.",
      ],
      idea: "O gateway assume um papel IAM mínimo e chama o serviço direto, sem código no meio.",
      scene: {
        nodes: { fn: null, ddb: null, gw: { badge: "type: aws" }, iam: { badge: "sqs:SendMessage" } },
        flows: [f("gw", "iam", "assume", "ok", 1), f("gw", "sqs", "SendMessage", "ok", 2)],
        metrics: [m("uri", "arn do serviço e da ação", "info"), m("credentials", "papel IAM", "info"), m("Permissão", "só SendMessage", "ok")],
      },
    },
    {
      title: "Templates em VTL",
      short: "Templates",
      tag: "ideia",
      body: [
        "O SQS espera um corpo específico (<code>Action=SendMessage&MessageBody=...</code> no estilo de formulário). O cliente envia JSON. A ponte é um <b>mapping template</b> em <b>VTL</b> (Velocity), em <code>requestTemplates</code>, que lê o corpo com <code>$input.json('$')</code> e monta a chamada.",
        "Também é preciso o header <code>Content-Type: application/x-www-form-urlencoded</code> na integração, definido em <code>requestParameters</code>. E cuidado com injeção: use <code>$util.escapeJavaScript</code> ou encode ao inserir valores do cliente no template.",
      ],
      watch: "Valor do cliente colado em um template sem escapar é uma injeção: ele pode alterar a chamada ao serviço.",
      scene: {
        nodes: { fn: null, ddb: null, iam: null, gw: { badge: "template VTL" } },
        flows: [f("client", "gw", "JSON do cliente", "req", 2), f("gw", "sqs", "Action=SendMessage&MessageBody=…", "ok", 2)],
        metrics: [m("Entrada", "JSON", "info"), m("Saída", "formulário do SQS", "info"), m("Escapar valores", "obrigatório", "warn")],
      },
    },
    {
      title: "Respostas e erros",
      short: "Respostas",
      tag: "solução",
      body: [
        "O serviço responde no formato dele (XML no SQS, JSON no DynamoDB). Em <code>responses</code>, você traduz: um padrão <code>2\\\\d{2}</code> vira o status <code>202</code> com um corpo simples, e <code>default</code> vira <code>502</code> ou <code>500</code>, sem vazar detalhes internos.",
        "Para uma ingestão assíncrona, responder <b>202 Accepted</b> é o certo: o pedido foi aceito e entrará na fila, mas ainda não foi processado. O cliente não deve achar que está pronto.",
      ],
      idea: "Traduza as respostas do serviço para o contrato da sua API e esconda os detalhes da AWS.",
      scene: {
        nodes: { fn: null, ddb: null, iam: null },
        flows: [f("sqs", "gw", "XML do SQS", "res", 1), f("gw", "client", "202 Accepted", "res", 2)],
        metrics: [m("Sucesso", "202", "ok"), m("Erro do serviço", "502, sem detalhes", "ok"), m("Corpo", "traduzido", "info")],
      },
    },
    {
      title: "Também o DynamoDB",
      short: "DynamoDB",
      tag: "ideia",
      body: [
        "O mesmo padrão serve para o <b>DynamoDB</b>: uma rota <code>GET /itens/{id}</code> pode chamar <code>GetItem</code> direto, com um template que monta a chave a partir do parâmetro de caminho, e outro que converte o formato do DynamoDB (<code>{\"S\": \"...\"}</code>) em um JSON limpo.",
        "Há ainda integrações com o <b>Step Functions</b> (iniciar uma execução) e outros serviços. Nas <b>HTTP APIs</b>, existem as <code>integrationSubtype</code> prontas, que dispensam o VTL para SQS, Step Functions, EventBridge e outras.",
      ],
      watch: "Sem tratar o formato do DynamoDB na resposta, o cliente recebe tipos como S e N nos campos.",
      scene: {
        nodes: { fn: null, sqs: null, iam: { badge: "dynamodb:GetItem" } },
        flows: [f("client", "gw", "GET /itens/7", "req", 1), f("gw", "ddb", "GetItem", "ok", 2), f("ddb", "gw", "{ S: … }", "res", 1), f("gw", "client", "JSON limpo", "res", 1)],
        metrics: [m("Sem Lambda", "menos custo", "ok"), m("Template de resposta", "limpa o formato", "info"), m("HTTP API", "integrationSubtype", "info")],
      },
    },
    {
      title: "Quando vale a pena",
      short: "Decisão",
      tag: "resumo",
      body: [
        "A integração direta compensa quando a rota é uma <b>tradução simples</b>: receber, validar com o schema do contrato e entregar ao serviço. Você ganha menos latência, menos custo e menos código para manter.",
        "Não compensa quando há <b>lógica de negócio</b>, regras de autorização por objeto ou transformações complexas. Templates em VTL são difíceis de testar e de depurar. Se a lógica cresce, volte para a Lambda, onde o código tem testes, tipos e observabilidade.",
      ],
      idea: "Tradução simples: direto. Regra de negócio: Lambda, com código testável.",
      scene: {
        nodes: { fn: { badge: "lógica de negócio" }, iam: { badge: "mínimo" }, ddb: null },
        flows: [f("gw", "sqs", "tradução simples", "ok", 2), f("gw", "fn", "regra de negócio", "ok", 2)],
        metrics: [m("Direto", "traduzir e entregar", "ok"), m("Lambda", "lógica e autorização", "ok"), m("VTL complexo", "difícil de testar", "warn")],
      },
    },
  ],
};
