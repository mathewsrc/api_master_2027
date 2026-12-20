import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const awsIacEOpenapi: Lesson = {
  slug: "aws-iac-e-openapi",
  module: "aws",
  title: "APIs como código: OpenAPI com SAM, CDK e Terraform",
  summary: "Como manter uma única definição da API e implantá-la por infraestrutura como código, sem drift e sem redeploy esquecido.",
  level: "Avançado",
  minutes: 12,
  keywords: ["iac", "infraestrutura como código", "sam", "cdk", "terraform", "cloudformation", "openapi", "drift", "body", "definitionbody", "specrestapi", "redeployment", "api gateway"],
  learn: [
    "Por que clicar no console cria drift",
    "OpenAPI como a fonte única da API",
    "SAM, CDK e Terraform apontando para o contrato",
    "O deployment que ninguém lembra de recriar",
    "Revisar a mudança do contrato e da infraestrutura juntas",
  ],
  baseNodes: [
    { id: "spec", kind: "doc", label: "openapi.yaml", x: 100, y: 120 },
    { id: "iac", kind: "doc", label: "SAM / CDK / Terraform", x: 390, y: 120 },
    { id: "stack", kind: "gateway", label: "API Gateway + Lambda", x: 680, y: 120 },
    { id: "console", kind: "user", label: "Alteração no console", x: 100, y: 330 },
    { id: "pipe", kind: "bot", label: "Pipeline", x: 390, y: 330 },
    { id: "mon", kind: "monitor", label: "Detecção de drift", x: 680, y: 330 },
  ],
  steps: [
    {
      title: "O console que muda o que não devia",
      short: "Problema",
      tag: "problema",
      body: [
        "A API foi criada por código, mas, em uma emergência, alguém alterou o throttling no console. A próxima execução do pipeline desfaz a mudança, ou pior, falha porque o estado real é diferente do declarado. Isso é <b>drift</b>.",
        "Sem uma única fonte da verdade, cada ambiente se parece um pouco menos com os outros, e ninguém consegue reproduzir a produção.",
      ],
      watch: "Mudanças fora do código se perdem na próxima implantação ou quebram o pipeline.",
      scene: {
        nodes: { spec: null, iac: null, pipe: null, mon: null, stack: { tone: "warn", badge: "estado diferente do código" } },
        flows: [f("console", "stack", "muda o throttling", "bad", 2)],
        metrics: [m("Código", "diz 100 req/s", "info"), m("Produção", "diz 500 req/s", "warn"), m("Drift", "existe", "bad")],
      },
    },
    {
      title: "O contrato como fonte única",
      short: "Fonte única",
      tag: "ideia",
      body: [
        "Com o <b>OpenAPI com as extensões da AWS</b> como a definição da API, a infraestrutura como código só precisa dizer <i>onde está esse arquivo</i>. O contrato descreve rotas, schemas, segurança e integrações, e a ferramenta cria o gateway a partir dele.",
        "Assim, uma mudança de rota é uma mudança no arquivo, revisada em um pull request, e não um clique. O mesmo arquivo gera a documentação e as bibliotecas de cliente.",
      ],
      idea: "Uma definição só: o contrato manda, e a infraestrutura obedece.",
      scene: {
        nodes: { console: null, mon: null, spec: { badge: "fonte única" }, iac: { badge: "aponta para o arquivo" } },
        flows: [f("spec", "iac", "definição", "ok", 2), f("iac", "stack", "cria a API", "ok", 2)],
        metrics: [m("Fonte da verdade", "openapi.yaml", "ok"), m("Mudança de rota", "pull request", "ok"), m("Docs e SDKs", "do mesmo arquivo", "ok")],
      },
    },
    {
      title: "SAM, CDK e Terraform",
      short: "Ferramentas",
      tag: "ideia",
      body: [
        "No <b>SAM</b> (CloudFormation), o recurso <code>AWS::Serverless::Api</code> recebe <code>DefinitionBody</code> com o arquivo (via <code>AWS::Include</code>), e os ARNs das funções entram por substituição (<code>!Sub</code>). No <b>CDK</b>, a <code>SpecRestApi</code> recebe o arquivo como <code>apiDefinition</code>.",
        "No <b>Terraform</b>, o <code>aws_api_gateway_rest_api</code> recebe o texto no campo <code>body</code>, normalmente gerado com <code>templatefile()</code> para preencher os ARNs das Lambdas. Em todos, os valores que mudam por ambiente (contas, ARNs) entram como variáveis, e não escritos no contrato.",
      ],
      watch: "ARN de conta fixo dentro do openapi.yaml amarra o arquivo a um ambiente. Parametrize.",
      scene: {
        nodes: { console: null, mon: null, spec: { badge: "ARNs como variáveis" }, iac: { badge: "templatefile / Include / !Sub" } },
        flows: [f("spec", "iac", "com variáveis do ambiente", "ok", 2), f("iac", "stack", "dev, homolog, prod", "ok", 2)],
        metrics: [m("SAM", "DefinitionBody", "info"), m("CDK", "SpecRestApi", "info"), m("Terraform", "body + templatefile", "info")],
      },
    },
    {
      title: "O deployment esquecido",
      short: "Redeploy",
      tag: "problema",
      body: [
        "Você muda uma rota no arquivo, o <code>terraform apply</code> atualiza a definição, e a API em produção <b>continua igual</b>. O motivo é o que vimos antes: sem um novo <b>deployment</b>, o stage serve a versão anterior.",
        "O Terraform só recria o <code>aws_api_gateway_deployment</code> se algo nele mudar. A solução é um gatilho (<code>triggers</code> com o hash do <code>body</code>) e <code>create_before_destroy</code>. No SAM e no CDK, o deployment é recriado quando a definição muda.",
      ],
      watch: "A mudança foi aplicada e ninguém vê. Confira se o deployment é recriado quando o contrato muda.",
      scene: {
        nodes: { console: null, mon: null, spec: { badge: "rota alterada" }, iac: { badge: "apply ok" }, stack: { tone: "warn", badge: "stage no deployment antigo" } },
        flows: [f("iac", "stack", "atualiza a definição", "ok", 1), f("stack", "pipe", "mas o stage não mudou", "bad", 1)],
        metrics: [m("Definição", "atualizada", "ok"), m("Stage", "versão antiga", "bad"), m("Correção", "trigger com o hash do body", "info")],
      },
    },
    {
      title: "Revisar e detectar drift",
      short: "Revisão",
      tag: "solução",
      body: [
        "Um pipeline que roda <code>plan</code> (ou <code>cdk diff</code>, ou <code>sam validate</code>) em cada pull request mostra, no próprio PR, o que muda na infraestrutura junto com a mudança do contrato. O revisor vê as duas coisas juntas.",
        "Para o drift, rode a detecção de forma periódica (o <b>drift detection</b> do CloudFormation ou um <code>terraform plan</code> agendado) e alerte quando o estado real diferir. Restrinja as permissões de escrita no console: quem precisa mudar algo muda pelo código.",
      ],
      idea: "Plano no PR, detecção periódica de drift e o console só para leitura.",
      scene: {
        nodes: { console: { badge: "só leitura" }, spec: null, iac: { badge: "plan no PR" }, mon: { badge: "alerta de drift" } },
        flows: [f("iac", "pipe", "plan no pull request", "ok", 1), f("mon", "stack", "compara com o código", "ok", 1)],
        metrics: [m("Revisão", "contrato + infra", "ok"), m("Drift", "detectado e alertado", "ok"), m("Console", "somente leitura", "ok")],
      },
    },
    {
      title: "Resumo: o caminho do contrato",
      short: "Resumo",
      tag: "resumo",
      body: [
        "O caminho saudável: contrato com extensões da AWS no repositório, infraestrutura como código apontando para ele, deployment recriado a cada mudança, plano no pull request e detecção de drift.",
        "Em vez de duas verdades (o console e o arquivo), você tem uma, com histórico, revisão e a possibilidade de recriar qualquer ambiente do zero.",
      ],
      idea: "Contrato no repositório, IaC apontando para ele, pipeline validando e deployment sempre atualizado.",
      scene: {
        nodes: { console: null, spec: { badge: "no repositório" }, iac: { badge: "IaC" }, pipe: { badge: "valida e aplica" }, stack: { badge: "idêntica ao código" }, mon: { badge: "drift: 0" } },
        flows: [line("spec", "iac"), line("iac", "pipe"), line("pipe", "stack"), line("mon", "stack")],
        metrics: [m("Fonte da verdade", "uma", "ok"), m("Ambientes", "reproduzíveis", "ok"), m("Drift", "0", "ok")],
      },
    },
  ],
};
