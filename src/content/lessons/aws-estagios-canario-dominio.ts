import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const awsEstagiosCanarioDominio: Lesson = {
  slug: "aws-estagios-canario-dominio",
  module: "aws",
  title: "Deployments, canário e domínio personalizado",
  summary: "Como uma versão chega ao tráfego: deployments, stages, release canário, variáveis de stage e domínio próprio.",
  level: "Avançado",
  minutes: 12,
  keywords: ["deployment", "stage", "canary", "canário", "stage variables", "custom domain", "base path mapping", "api mapping", "cache", "rollback", "api gateway", "certificado"],
  learn: [
    "Mudar a API não muda o tráfego: o papel do deployment",
    "Stages e variáveis de stage",
    "Release canário: parte do tráfego na versão nova",
    "Domínio personalizado, certificado e base path mapping",
    "Cache do stage e rollback",
  ],
  baseNodes: [
    { id: "dev", kind: "user", label: "Time de API", x: 100, y: 120 },
    { id: "api", kind: "doc", label: "Definição da API", x: 390, y: 120 },
    { id: "dep", kind: "gateway", label: "Deployment", x: 680, y: 120 },
    { id: "prod", kind: "server", label: "Stage prod", x: 680, y: 330 },
    { id: "dom", kind: "cdn", label: "api.exemplo.com", x: 390, y: 330 },
    { id: "client", kind: "client", label: "Clientes", x: 100, y: 330 },
  ],
  steps: [
    {
      title: "Salvei e nada mudou",
      short: "Problema",
      tag: "problema",
      body: [
        "Você altera uma rota na API e testa pelo URL de produção. Nada mudou. No REST API Gateway, editar a <b>definição</b> não publica nada: o stage continua servindo o último <b>deployment</b>.",
        "O oposto também acontece: alguém cria um deployment direto em produção com uma mudança não revisada, e todos os clientes recebem a alteração ao mesmo tempo.",
      ],
      watch: "Definição e deployment são coisas diferentes. O tráfego só vê a mudança quando um deployment a leva ao stage.",
      scene: {
        nodes: { dom: null, client: null, api: { badge: "rota nova (rascunho)" }, prod: { badge: "deployment antigo" } },
        flows: [f("dev", "api", "edita", "req", 1), f("api", "prod", "sem deployment", "low", 1)],
        metrics: [m("Definição", "alterada", "info"), m("Stage prod", "deployment antigo", "warn"), m("Quem publica", "o deployment", "info")],
      },
    },
    {
      title: "Deployment e stage",
      short: "Stages",
      tag: "ideia",
      body: [
        "Um <b>deployment</b> é uma foto da definição da API. Um <b>stage</b> (dev, homologação, prod) aponta para um deployment e tem a sua própria configuração: logs, throttling, cache e <b>variáveis de stage</b>.",
        "As variáveis permitem que a mesma definição aponte, por exemplo, para a função <code>pedidos:${stageVariables.versao}</code> ou para backends diferentes por ambiente. Elas não são segredos: não guarde senhas nelas.",
      ],
      idea: "Mesma definição, vários stages, cada um com a sua configuração e variáveis.",
      scene: {
        nodes: { dom: null, client: null, prod: { badge: "variáveis do stage" }, dep: { badge: "foto da definição" } },
        flows: [f("api", "dep", "cria deployment", "ok", 1), f("dep", "prod", "stage aponta para ele", "ok", 1)],
        metrics: [m("Deployment", "foto da API", "info"), m("Stage", "ambiente com config", "info"), m("Variáveis", "não são segredo", "warn")],
      },
    },
    {
      title: "Release canário",
      short: "Canário",
      tag: "solução",
      body: [
        "Em um stage de produção, você pode ativar o <b>canary release</b>: um novo deployment recebe só uma <b>porcentagem</b> do tráfego (por exemplo, 10%), enquanto o restante continua na versão estável. Os logs e as métricas do canário ficam separados.",
        "Se as métricas estão boas, você <b>promove</b> o canário (ele vira 100%). Se não, <b>cancela</b> e o stage continua como estava. O risco de um erro fica limitado a uma fração dos usuários.",
      ],
      idea: "Teste em produção com pouca gente, decida pelas métricas e promova ou cancele.",
      scene: {
        nodes: { dom: null, api: null, dev: null, dep: { badge: "canário 10%" }, prod: { badge: "estável 90%" } },
        flows: [f("client", "prod", "90% do tráfego", "ok", 3), f("client", "dep", "10% do tráfego", "req", 1)],
        metrics: [m("Canário", "10%", "info"), m("Erros do canário", "medidos à parte", "ok"), m("Decisão", "promover ou cancelar", "info")],
      },
    },
    {
      title: "Domínio personalizado",
      short: "Domínio",
      tag: "ideia",
      body: [
        "O URL padrão do gateway (<code>abc123.execute-api...</code>) não deve ser o endereço dos clientes. Crie um <b>domínio personalizado</b>, com um certificado do <b>ACM</b>, e aponte o DNS (Route 53) para ele.",
        "O <b>base path mapping</b> (nas REST APIs) ou o <b>API mapping</b> (nas HTTP APIs) liga um caminho do domínio a um stage: <code>api.exemplo.com/v1</code> pode apontar para o stage <code>prod</code>. Com isso, trocar o backend não muda o endereço que os clientes usam.",
      ],
      watch: "Mantenha o endpoint padrão desabilitado quando só quiser o domínio próprio, ou ele continua sendo um caminho paralelo.",
      scene: {
        nodes: { api: null, dev: null, dep: null, dom: { badge: "certificado ACM" }, prod: { badge: "/v1 → prod" } },
        flows: [f("client", "dom", "api.exemplo.com/v1", "req", 2), f("dom", "prod", "mapping para o stage", "ok", 2)],
        metrics: [m("Certificado", "ACM", "ok"), m("Mapping", "/v1 → prod", "info"), m("Endpoint padrão", "desabilitar se possível", "warn")],
      },
    },
    {
      title: "Cache do stage",
      short: "Cache",
      tag: "ideia",
      body: [
        "O REST API Gateway pode ligar um <b>cache</b> no stage, com um TTL (o padrão é 300 segundos). Para as rotas de leitura, isso evita chamar o backend. As chaves de cache vêm dos parâmetros que você declarar em <code>cacheKeyParameters</code>.",
        "Cuidado com o cache de dados pessoais: se a chave não inclui o usuário, ou o header <code>Authorization</code>, alguém pode receber a resposta de outra pessoa. Para dados por usuário, desligue o cache ou inclua a identidade na chave.",
      ],
      watch: "Cache sem a identidade na chave é um vazamento entre usuários.",
      scene: {
        nodes: { api: null, dev: null, dep: null, dom: null, prod: { badge: "cache 300 s" } },
        flows: [f("client", "prod", "GET /catalogo", "req", 2), f("prod", "client", "cache hit", "res", 2)],
        metrics: [m("TTL padrão", "300 s", "info"), m("Chave", "cacheKeyParameters", "info"), m("Dado pessoal", "fora do cache", "warn")],
      },
    },
    {
      title: "Rollback e boas práticas",
      short: "Resumo",
      tag: "resumo",
      body: [
        "O deployment é uma foto: o <b>rollback</b> é apontar o stage para o deployment anterior. Isso só funciona se você <b>não perder o histórico</b> e se o pipeline guardar o identificador de cada versão.",
        "A rotina: mudar a definição por pull request, criar o deployment pelo pipeline, começar com canário, acompanhar as métricas e promover. Nunca crie deployments à mão em produção.",
      ],
      idea: "Mudança por PR, deployment pelo pipeline, canário com métricas e rollback para o deployment anterior.",
      scene: {
        nodes: { api: { badge: "revisada por PR" }, dev: null, dep: { badge: "pipeline" }, dom: null, prod: { badge: "rollback: deployment anterior" } },
        flows: [f("api", "dep", "pipeline", "ok", 1), f("dep", "prod", "promove", "ok", 1)],
        metrics: [m("Rollback", "apontar para o anterior", "ok"), m("Histórico", "guardar", "info"), m("Deploy manual", "evitar", "warn")],
      },
    },
  ],
};
