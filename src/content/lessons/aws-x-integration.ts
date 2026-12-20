import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const awsXIntegration: Lesson = {
  slug: "aws-x-integration",
  module: "aws",
  title: "OpenAPI na AWS: x-amazon-apigateway-integration",
  summary: "Como o contrato OpenAPI diz ao API Gateway para onde cada operação vai: Lambda, HTTP, serviços da AWS ou um mock.",
  level: "Avançado",
  minutes: 14,
  keywords: ["x-amazon-apigateway-integration", "openapi", "aws_proxy", "http_proxy", "mock", "uri", "passthroughBehavior", "requestParameters", "requestTemplates", "api gateway", "importar openapi", "integração"],
  learn: [
    "Por que o contrato e a configuração do gateway não devem ser dois documentos",
    "O objeto x-amazon-apigateway-integration: type, uri, httpMethod e credentials",
    "Os tipos aws_proxy, aws, http_proxy, http e mock",
    "Mapear parâmetros e respostas: requestParameters, requestTemplates e responses",
    "Mock e integração privada com VPC link",
  ],
  baseNodes: [
    { id: "spec", kind: "doc", label: "openapi.yaml", x: 100, y: 120 },
    { id: "gw", kind: "gateway", label: "API Gateway", x: 400, y: 120 },
    { id: "lambda", kind: "server", label: "Lambda", x: 690, y: 60 },
    { id: "http", kind: "service", label: "Backend HTTP", x: 690, y: 220 },
    { id: "aws", kind: "queue", label: "SQS / DynamoDB", x: 690, y: 380 },
    { id: "console", kind: "user", label: "Console", x: 100, y: 330 },
  ],
  steps: [
    {
      title: "Dois documentos que divergem",
      short: "Problema",
      tag: "problema",
      body: [
        "Sem nada além do OpenAPI padrão, o contrato descreve <i>o que</i> a API faz, mas não diz ao API Gateway <i>para onde</i> mandar cada chamada. Alguém abre o console e cria rotas e integrações à mão.",
        "Meses depois, o contrato diz uma coisa e o gateway faz outra. Uma rota nova existe só no console, e outra foi renomeada no contrato e quebrou. Ninguém sabe qual é a verdade.",
      ],
      watch: "Configuração feita à mão no console não tem revisão, histórico nem como ser repetida em outro ambiente.",
      scene: {
        nodes: { lambda: null, http: null, aws: null, spec: { tone: "warn", badge: "contrato" }, console: { badge: "config à mão" } },
        flows: [f("console", "gw", "rotas criadas à mão", "bad", 2), f("spec", "gw", "sem ligação", "low", 1)],
        metrics: [m("Fonte da verdade", "duas", "bad"), m("Revisão", "nenhuma", "bad"), m("Repetir em outro ambiente", "manual", "warn")],
      },
    },
    {
      title: "O contrato com a integração",
      short: "Extensão",
      tag: "ideia",
      body: [
        "O OpenAPI aceita <b>extensões</b>: campos que começam com <code>x-</code>. A AWS definiu várias, e a principal é <code>x-amazon-apigateway-integration</code>. Ela vai dentro de cada operação e descreve <b>o backend dessa operação</b>.",
        "Quando você <b>importa</b> o arquivo no API Gateway, ele cria os recursos, os métodos e as integrações de uma só vez. O mesmo arquivo serve de documentação, de contrato para o cliente e de configuração do gateway.",
      ],
      idea: "Um arquivo só: o contrato e a integração viajam juntos e passam por revisão, como o código.",
      scene: {
        nodes: { lambda: null, http: null, aws: null, console: null, spec: { badge: "paths + x-amazon-…" } },
        flows: [f("spec", "gw", "importar", "ok", 3)],
        metrics: [m("Fonte da verdade", "uma", "ok"), m("Revisão", "no pull request", "ok"), m("Ambientes", "repetíveis", "ok")],
      },
    },
    {
      title: "type, uri e httpMethod",
      short: "Campos",
      tag: "ideia",
      body: [
        "O objeto tem três campos centrais. <code>type</code> diz como o gateway conversa com o backend. <code>uri</code> diz <b>onde</b> ele está: para Lambda e serviços da AWS é um ARN, e para HTTP é a URL. <code>httpMethod</code> é o método usado <i>na chamada ao backend</i>, que pode ser diferente do método da operação.",
        "Atenção a um ponto clássico: para invocar uma Lambda, o <code>httpMethod</code> da integração é <b>sempre POST</b>, mesmo que a operação do contrato seja um GET. Outros campos úteis são <code>credentials</code> (o papel IAM que o gateway assume), <code>timeoutInMillis</code> e <code>passthroughBehavior</code>.",
      ],
      watch: "Um GET no contrato chamando uma Lambda com httpMethod GET falha. A invocação da Lambda é sempre POST.",
      scene: {
        nodes: { http: null, aws: null, console: null, spec: { badge: "get /pedidos/{id}" }, gw: { badge: "httpMethod: POST" } },
        flows: [f("spec", "gw", "operação GET", "req", 2), f("gw", "lambda", "POST /invocations", "ok", 2)],
        metrics: [m("Operação do contrato", "GET", "info"), m("Chamada à Lambda", "POST", "ok"), m("uri", "ARN da função", "info")],
      },
    },
    {
      title: "Os tipos de integração",
      short: "Tipos",
      tag: "ideia",
      body: [
        "<b>aws_proxy</b>: o gateway repassa a requisição inteira para a Lambda e devolve o que ela responder. É o mais comum e o mais simples. <b>http_proxy</b> faz o mesmo para um backend HTTP: repassa e devolve, sem transformar.",
        "<b>aws</b> e <b>http</b> (as versões <i>não proxy</i>) deixam o gateway <b>transformar</b> a requisição e a resposta com templates. Servem para chamar serviços da AWS, como SQS ou DynamoDB, ou para adaptar um backend legado. E <b>mock</b> responde sem chamar ninguém, útil para testes e protótipos.",
      ],
      idea: "Proxy: o gateway só repassa. Não proxy: o gateway transforma. Mock: o gateway responde sozinho.",
      scene: {
        nodes: { console: null, spec: { badge: "type: ?" } },
        flows: [f("gw", "lambda", "aws_proxy", "ok", 2), f("gw", "http", "http_proxy", "ok", 2), f("gw", "aws", "aws + templates", "req", 2)],
        metrics: [m("aws_proxy", "Lambda, repassa tudo", "ok"), m("http_proxy", "HTTP, repassa tudo", "ok"), m("aws / http", "transforma", "info"), m("mock", "sem backend", "info")],
      },
    },
    {
      title: "Mapear e transformar",
      short: "Mapeamento",
      tag: "solução",
      body: [
        "Nos tipos não proxy, você controla a tradução. <code>requestParameters</code> liga um parâmetro da requisição a um parâmetro da integração, como <code>integration.request.path.id: method.request.path.id</code>. <code>requestTemplates</code> reescreve o corpo com um <b>mapping template</b> (VTL), por tipo de conteúdo.",
        "Na volta, <code>responses</code> mapeia o resultado do backend para um código de resposta do contrato. A chave é um padrão (como <code>\"2\\\\d{2}\"</code> ou <code>default</code>), e cada entrada define <code>statusCode</code>, <code>responseParameters</code> e <code>responseTemplates</code>.",
      ],
      watch: "Todo código de status que a integração pode devolver precisa estar também em <code>responses</code> do contrato, ou o cliente recebe algo que o contrato não promete.",
      scene: {
        nodes: { lambda: null, http: null, console: null, spec: { badge: "requestTemplates" }, aws: { badge: "SQS" } },
        flows: [f("spec", "gw", "corpo do cliente", "req", 2), f("gw", "aws", "corpo reescrito (VTL)", "ok", 2), f("aws", "gw", "200 da AWS", "res", 1)],
        metrics: [m("requestParameters", "liga parâmetros", "info"), m("requestTemplates", "reescreve o corpo", "info"), m("responses", "mapeia o status", "info")],
      },
    },
    {
      title: "Mock e VPC link",
      short: "Mock e VPC",
      tag: "solução",
      body: [
        "Com <code>type: mock</code>, o gateway devolve uma resposta fixa, definida em <code>requestTemplates</code> e <code>responses</code>. É ótimo para o design-first: o time de front-end integra antes de o backend existir.",
        "Para um backend privado, use <code>connectionType: VPC_LINK</code> e o <code>connectionId</code> do link, com a <code>uri</code> apontando para o ALB ou NLB. O padrão é <code>INTERNET</code>. Assim o backend continua em uma sub-rede sem IP público.",
      ],
      idea: "O mesmo contrato pode começar com mock e terminar com um backend privado, trocando só a integração.",
      scene: {
        nodes: { lambda: null, aws: null, console: null, spec: { badge: "type: mock" }, http: { badge: "VPC_LINK" } },
        flows: [f("spec", "gw", "contrato", "req", 2), f("gw", "http", "connectionType: VPC_LINK", "ok", 2)],
        metrics: [m("mock", "front-end antes do back", "ok"), m("VPC_LINK", "backend privado", "ok"), m("Padrão", "INTERNET", "info")],
      },
    },
  ],
};
