import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const awsLambdaProxy: Lesson = {
  slug: "aws-lambda-proxy",
  module: "aws",
  title: "Lambda atrás da API: evento, resposta e limites",
  summary: "O que o API Gateway entrega para a função, o que ela precisa devolver e como evitar timeouts, cold start e erros 502.",
  level: "Intermediário",
  minutes: 12,
  keywords: ["lambda", "proxy", "payload", "formato 2.0", "502", "cold start", "provisioned concurrency", "timeout", "idempotência", "powertools", "api gateway", "serverless"],
  learn: [
    "O evento que a Lambda recebe do API Gateway",
    "O formato de resposta que evita o erro 502",
    "REST (1.0) e HTTP API (2.0): diferenças no payload",
    "Cold start, concorrência reservada e provisionada",
    "Timeouts em cadeia e idempotência",
  ],
  baseNodes: [
    { id: "client", kind: "client", label: "Cliente", x: 100, y: 220 },
    { id: "gw", kind: "gateway", label: "API Gateway", x: 390, y: 220 },
    { id: "fn", kind: "server", label: "Lambda", x: 680, y: 120 },
    { id: "db", kind: "db", label: "DynamoDB", x: 680, y: 340 },
  ],
  steps: [
    {
      title: "Um 502 sem explicação",
      short: "Problema",
      tag: "problema",
      body: [
        "A função funciona no teste do console, mas, pela API, o cliente recebe <b>502 Bad Gateway</b>. O log da Lambda mostra que ela retornou normalmente, sem erro.",
        "Com a integração proxy, o gateway espera um formato de resposta específico. Se a função devolve um objeto qualquer, o gateway não consegue montar a resposta HTTP, e responde 502.",
      ],
      watch: "502 com a Lambda sem erro quase sempre significa resposta fora do formato esperado.",
      scene: {
        nodes: { db: null, fn: { badge: "retornou { ok: true }", tone: "warn" } },
        flows: [f("client", "gw", "GET /pedidos/7", "req", 1), f("gw", "fn", "invoca", "req", 1), f("fn", "gw", "{ ok: true }", "bad", 1), f("gw", "client", "502", "bad", 2)],
        metrics: [m("Status", "502", "bad"), m("Erro na Lambda", "nenhum", "info"), m("Causa", "formato da resposta", "warn")],
      },
    },
    {
      title: "O evento recebido",
      short: "Evento",
      tag: "ideia",
      body: [
        "Na integração <b>aws_proxy</b>, o gateway empacota a requisição em um evento: método, caminho, <code>pathParameters</code>, <code>queryStringParameters</code>, <code>headers</code>, o <code>body</code> (sempre texto, às vezes em base64) e o <code>requestContext</code>, com a identidade vinda do authorizer.",
        "Dois cuidados: o corpo chega como <b>string</b>, e é preciso fazer o parse e validar. E os dados de identidade do <code>requestContext</code> são confiáveis (vêm do gateway), enquanto o que veio nos headers e no corpo é entrada do cliente.",
      ],
      idea: "Identidade: use o requestContext. O resto é entrada não confiável.",
      scene: {
        nodes: { db: null, fn: { badge: "recebe o evento" } },
        flows: [f("client", "gw", "requisição", "req", 1), f("gw", "fn", "evento: path, query, body, requestContext", "ok", 2)],
        metrics: [m("body", "string (parse e validação)", "warn"), m("requestContext", "identidade do authorizer", "ok"), m("headers e query", "entrada do cliente", "info")],
      },
    },
    {
      title: "O formato da resposta",
      short: "Resposta",
      tag: "solução",
      body: [
        "A função precisa devolver um objeto com <code>statusCode</code>, <code>headers</code> e <code>body</code> (como <b>string</b>), e, se for binário, <code>isBase64Encoded</code>. Com esse formato, o gateway monta a resposta HTTP sem erro.",
        "Na <b>HTTP API com payload 2.0</b>, há um atalho: se a função devolver só um objeto JSON, o gateway o serializa e responde 200. Mesmo assim, devolver o formato explícito é mais claro e funciona em qualquer versão.",
      ],
      idea: "Devolva sempre statusCode, headers e body em texto. É o contrato entre o gateway e a função.",
      scene: {
        nodes: { db: null, fn: { badge: "{ statusCode, headers, body }", tone: "ok" } },
        flows: [f("fn", "gw", "{ statusCode: 200, body: \"…\" }", "ok", 2), f("gw", "client", "200 + JSON", "res", 2)],
        metrics: [m("Status", "200", "ok"), m("body", "string", "info"), m("isBase64Encoded", "para binários", "info")],
      },
    },
    {
      title: "REST (1.0) e HTTP API (2.0)",
      short: "Payload 1.0/2.0",
      tag: "ideia",
      body: [
        "A <b>REST API</b> usa o payload <b>1.0</b>. A <b>HTTP API</b> aceita <b>1.0 ou 2.0</b>, e o 2.0 é mais enxuto: os cookies vêm em uma lista, os headers em minúsculas, o caminho em <code>rawPath</code> e há suporte a respostas simplificadas.",
        "Isso importa na hora de trocar o tipo de API: o código da função que lê o evento muda. Quem migra de REST para HTTP API deve usar o 1.0 primeiro, para não mexer no código, e adotar o 2.0 depois.",
      ],
      watch: "Trocar de REST para HTTP API sem olhar o formato do evento é uma fonte comum de bugs.",
      scene: {
        nodes: { db: null, fn: { badge: "lê o evento" }, gw: { badge: "payload 1.0 ou 2.0" } },
        flows: [f("gw", "fn", "versão do payload", "req", 2)],
        metrics: [m("REST API", "1.0", "info"), m("HTTP API", "1.0 ou 2.0", "info"), m("2.0", "cookies em lista, rawPath", "info")],
      },
    },
    {
      title: "Cold start e concorrência",
      short: "Cold start",
      tag: "ideia",
      body: [
        "Quando não há instância da função pronta, a Lambda precisa criar uma: o <b>cold start</b>. Ele acrescenta de dezenas de milissegundos a alguns segundos, conforme o runtime e o tamanho do pacote. Em rotas de latência crítica, isso aparece no p99.",
        "A <b>provisioned concurrency</b> mantém instâncias prontas, com custo fixo. A <b>reserved concurrency</b> faz outra coisa: <i>limita</i> quantas execuções simultâneas a função pode ter, o que protege o banco e as outras funções de um pico.",
      ],
      idea: "Provisionada: instâncias aquecidas. Reservada: um teto que protege o resto.",
      scene: {
        nodes: { db: { badge: "protegido" }, fn: { badge: "reservada: 50" } },
        flows: [f("client", "gw", "pico", "req", 3), f("gw", "fn", "até 50 simultâneas", "ok", 2), f("fn", "db", "carga limitada", "ok", 1)],
        metrics: [m("Cold start", "no p99", "warn"), m("Provisionada", "instâncias prontas", "ok"), m("Reservada", "teto de concorrência", "ok")],
      },
    },
    {
      title: "Timeouts e idempotência",
      short: "Timeouts",
      tag: "resumo",
      body: [
        "O API Gateway tem um limite de integração de <b>29 segundos</b> por padrão, e a Lambda, um timeout próprio (até 15 minutos). Se a função demorar mais do que o gateway espera, o cliente recebe 504, mas a função <b>continua rodando</b>. Ajuste o timeout da função para ficar abaixo do limite do gateway.",
        "Como o cliente repete a chamada depois de um 504, a operação precisa ser <b>idempotente</b>: use uma chave de idempotência (a biblioteca Powertools tem um utilitário pronto) e, para trabalhos longos, responda <b>202</b> e processe de forma assíncrona.",
      ],
      idea: "Timeout da função menor que o do gateway, operação idempotente e trabalho longo em segundo plano.",
      scene: {
        nodes: { db: { badge: "chave de idempotência" }, fn: { badge: "timeout menor que o gateway" } },
        flows: [f("client", "gw", "repete após 504", "req", 2), f("gw", "fn", "mesma chave", "ok", 1), f("fn", "db", "já processada", "ok", 1)],
        metrics: [m("Limite do gateway", "29 s (padrão)", "info"), m("Timeout da função", "menor", "ok"), m("Trabalho longo", "202 + fila", "ok")],
      },
    },
  ],
};
