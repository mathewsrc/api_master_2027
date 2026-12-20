import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const awsThrottlingEPlanos: Lesson = {
  slug: "aws-throttling-e-planos",
  module: "aws",
  title: "Stages, throttling e usage plans",
  summary: "Separe ambientes com stages e dê a cada cliente uma cota, usando o limite do próprio API Gateway.",
  level: "Intermediário",
  minutes: 10,
  keywords: ["stage", "throttling", "usage plan", "api key", "quota", "429", "burst", "token bucket", "aws"],
  learn: [
    "O que é um stage e para que serve",
    "Throttling com taxa e burst (token bucket)",
    "Usage plans e API keys por cliente",
    "A ordem em que os limites são aplicados",
    "Por que API key não é autenticação",
  ],
  baseNodes: [
    { id: "free", kind: "client", label: "Cliente grátis", x: 100, y: 110 },
    { id: "pro", kind: "client", label: "Cliente pago", x: 100, y: 330 },
    { id: "gw", kind: "gateway", label: "API Gateway", x: 390, y: 220 },
    { id: "fn", kind: "service", label: "Lambda", x: 680, y: 220 },
    { id: "plan", kind: "doc", label: "Usage plan", x: 390, y: 60 },
  ],
  steps: [
    {
      title: "Um cliente leva tudo",
      short: "Abuso",
      tag: "problema",
      body: [
        "Um cliente do plano grátis roda um script em loop. A capacidade da conta é compartilhada, e as chamadas do cliente pago começam a receber erros.",
        "Sem um limite por cliente, a regra de fato é: quem manda mais, consome mais.",
      ],
      watch: "O limite padrão da conta protege a AWS e a sua conta, não a justiça entre os seus clientes.",
      scene: {
        nodes: { plan: null, fn: { load: 95, tone: "bad" } },
        flows: [f("free", "gw", "3.000 req/s", "bad", 4), f("pro", "gw", "50 req/s", "req", 1), f("gw", "fn", undefined, "bad", 3)],
        metrics: [m("Grátis", "3.000 req/s", "bad"), m("Pago atendido", "70%", "bad"), m("Lambda", "sobrecarregada", "bad")],
      },
    },
    {
      title: "Stages: um ambiente por vez",
      short: "Stages",
      tag: "ideia",
      body: [
        "Um <b>stage</b> é uma versão implantada da API, como <code>dev</code>, <code>homolog</code> e <code>prod</code>. Cada stage tem a própria URL, as próprias configurações de logs e throttling, e pode apontar para backends diferentes por <b>stage variables</b>.",
        "Na REST API a implantação é um passo explícito, o que permite canary release. Na HTTP API, a implantação automática publica cada mudança.",
      ],
      idea: "Stage é onde você liga logs, cache e limites sem mexer na definição da API.",
      scene: {
        nodes: { plan: null, gw: { badge: "stage: prod" } },
        flows: [f("pro", "gw", "/prod/pedidos", "req", 2), f("gw", "fn", undefined, "req", 2)],
        metrics: [m("Stages", "dev · homolog · prod", "info"), m("Configuração", "por stage", "ok")],
      },
    },
    {
      title: "Throttling: taxa e burst",
      short: "Throttling",
      tag: "ideia",
      body: [
        "O API Gateway usa o algoritmo <b>token bucket</b>. A <b>taxa</b> é quantos tokens entram por segundo, e o <b>burst</b> é a capacidade do balde. Cada requisição gasta um token.",
        "Quando o balde esvazia, o cliente recebe <code>429 Too Many Requests</code> e deve tentar de novo com backoff. Você pode definir limites por método em cada stage.",
      ],
      scene: {
        nodes: { plan: null, gw: { badge: "taxa + burst" } },
        flows: [f("free", "gw", "rajada", "req", 4), f("gw", "free", "429", "bad", 2), f("gw", "fn", "dentro do limite", "ok", 2)],
        metrics: [m("Taxa", "tokens por segundo", "info"), m("Burst", "tamanho do balde", "info"), m("Excesso", "429", "warn")],
      },
    },
    {
      title: "Usage plan e API key",
      short: "Usage plan",
      tag: "solução",
      body: [
        "Um <b>usage plan</b> define limites e uma <b>cota</b> (por dia, semana ou mês) para um conjunto de <b>API keys</b>. Você cria o plano <i>Grátis</i> com limite baixo e o <i>Pago</i> com limite alto, e associa a key de cada cliente.",
        "O gateway identifica o cliente pela key (header <code>x-api-key</code>) e aplica o limite do plano dele. O script do plano grátis bate no teto sem afetar o plano pago.",
      ],
      idea: "Usage plan transforma o limite em produto: um plano para cada tipo de cliente.",
      scene: {
        nodes: { plan: { badge: "grátis · pago" }, fn: { load: 30 } },
        flows: [f("free", "gw", "x-api-key", "bad", 3), f("gw", "free", "429", "bad", 1), f("pro", "gw", "x-api-key", "req", 2), f("gw", "fn", undefined, "ok", 2), line("gw", "plan")],
        metrics: [m("Grátis", "limitado ao plano", "warn"), m("Pago atendido", "100%", "ok"), m("Lambda", "30%", "ok")],
      },
    },
    {
      title: "Qual limite vale primeiro?",
      short: "Ordem",
      tag: "ideia",
      body: [
        "Os limites são aplicados em camadas: primeiro o <b>por cliente e método</b> do usage plan, depois o <b>por método</b> do stage, depois o limite da <b>conta na Região</b>, e por fim o limite regional da AWS.",
        "O limite por cliente não pode passar do limite da conta. Sem acompanhar a soma dos limites de todos os clientes, você pode prometer mais do que a conta aguenta.",
      ],
      watch: "Confira os valores atuais em Service Quotas. Os padrões variam por Região e podem ser aumentados por solicitação.",
      scene: {
        nodes: { plan: { badge: "1º por cliente" }, gw: { badge: "2º stage · 3º conta" } },
        flows: [line("pro", "gw"), line("gw", "plan"), line("gw", "fn")],
        metrics: [m("1º", "usage plan", "info"), m("2º", "método no stage", "info"), m("3º", "conta na Região", "info")],
      },
    },
    {
      title: "Resumo: key não é login",
      short: "Resumo",
      tag: "resumo",
      body: [
        "A API key serve para <b>identificar e medir</b> um cliente, não para autenticá-lo. Ela vive em logs, planilhas e repositórios. Combine usage plan com um authorizer (Cognito, JWT ou Lambda) para saber <i>quem</i> chama.",
        "Use stages para separar ambientes, limites por método para proteger rotas caras e usage plans para dar cotas diferentes por cliente. Monitore os 429 para ajustar os números.",
      ],
      idea: "Key mede, authorizer autentica. Use os dois juntos.",
      scene: {
        nodes: { plan: { badge: "mede o uso" }, gw: { badge: "authorizer: quem é?" } },
        flows: [line("free", "gw", "low"), line("pro", "gw"), line("gw", "fn"), line("gw", "plan")],
        metrics: [m("Key", "identifica e mede", "info"), m("Authorizer", "autentica", "ok"), m("Limites", "por plano", "ok")],
      },
    },
  ],
};
