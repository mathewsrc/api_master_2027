import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const awsXExtensoes: Lesson = {
  slug: "aws-x-extensoes",
  module: "aws",
  title: "Outras extensões da AWS: authorizer, validators e importação",
  summary: "Autorização, validação de requisições, respostas de erro e a importação do contrato, tudo dentro do OpenAPI.",
  level: "Avançado",
  minutes: 13,
  keywords: ["x-amazon-apigateway-authorizer", "request-validator", "gateway-responses", "binary-media-types", "cors", "importar", "overwrite", "merge", "failonwarnings", "securitySchemes", "openapi", "api gateway"],
  learn: [
    "x-amazon-apigateway-authorizer dentro de securitySchemes",
    "Validar requisições no gateway com request validators",
    "Padronizar os erros do gateway com gateway responses",
    "CORS, tipos binários e outras extensões",
    "Importar com segurança: overwrite, merge e failOnWarnings",
  ],
  baseNodes: [
    { id: "spec", kind: "doc", label: "openapi.yaml", x: 100, y: 120 },
    { id: "gw", kind: "gateway", label: "API Gateway", x: 400, y: 120 },
    { id: "auth", kind: "auth", label: "Authorizer", x: 400, y: 330 },
    { id: "val", kind: "shield", label: "Validação", x: 690, y: 330 },
    { id: "app", kind: "server", label: "Backend", x: 690, y: 120 },
    { id: "client", kind: "client", label: "Cliente", x: 100, y: 330 },
  ],
  steps: [
    {
      title: "O resto da configuração",
      short: "Problema",
      tag: "problema",
      body: [
        "A integração resolve para onde a chamada vai. Mas um gateway faz mais: autentica, valida o corpo, formata os erros e trata CORS. Se isso ficar no console, o contrato continua incompleto.",
        "Pior: o contrato OpenAPI declara que a rota exige um token, mas o gateway, por falha de configuração, deixa passar. O documento promete uma segurança que não existe.",
      ],
      watch: "Segurança só no texto do contrato não protege nada. É a configuração do gateway que decide.",
      scene: {
        nodes: { auth: null, val: null, spec: { tone: "warn", badge: "diz exigir token" } },
        flows: [f("client", "gw", "sem token", "bad", 2), f("gw", "app", "passa", "bad", 2)],
        metrics: [m("Contrato", "exige token", "info"), m("Gateway", "não confere", "bad"), m("Resultado", "acesso aberto", "bad")],
      },
    },
    {
      title: "Authorizer no contrato",
      short: "Authorizer",
      tag: "solução",
      body: [
        "Em <code>components.securitySchemes</code>, o esquema recebe a extensão <code>x-amazon-apigateway-authorizer</code>. Nela você define o <code>type</code> (<code>request</code> para um Lambda authorizer, <code>jwt</code> em HTTP APIs com um emissor e audiências) e, para Lambda, o <code>authorizerUri</code>, o tempo de cache do resultado e a origem da identidade.",
        "As operações referenciam o esquema em <code>security</code>, como em qualquer OpenAPI. Como as duas partes estão no mesmo arquivo, o que o contrato <i>declara</i> é o que o gateway <i>aplica</i>.",
      ],
      idea: "O mesmo security do OpenAPI passa a ser executado de verdade pelo gateway.",
      scene: {
        nodes: { val: null, spec: { badge: "securitySchemes + x-amazon" }, auth: { badge: "request / jwt" } },
        flows: [f("spec", "gw", "importar", "ok", 2), f("client", "gw", "token", "req", 2), f("gw", "auth", "valida", "ok", 2), f("gw", "app", "autorizado", "ok", 1)],
        metrics: [m("security", "no contrato", "ok"), m("Quem aplica", "o gateway", "ok"), m("Cache do resultado", "configurável", "info")],
      },
    },
    {
      title: "Validar no gateway",
      short: "Validators",
      tag: "solução",
      body: [
        "Com <code>x-amazon-apigateway-request-validators</code> você declara validadores (por exemplo, um que valida o corpo e os parâmetros) e, na operação, escolhe qual usar com <code>x-amazon-apigateway-request-validator</code>. O gateway usa o <b>schema do próprio contrato</b> para recusar requisições inválidas com 400.",
        "Isso poupa invocações do backend e dinheiro: lixo nem chega à Lambda. Mas é uma primeira linha de defesa, e não a única, porque regras de negócio e autorização continuam sendo do serviço.",
      ],
      watch: "Validar no gateway não substitui validar no serviço. Outro caminho até o backend pode existir.",
      scene: {
        nodes: { auth: null, spec: { badge: "schema do corpo" }, val: { badge: "validator: corpo e parâmetros" } },
        flows: [f("client", "gw", "corpo inválido", "bad", 2), f("gw", "val", "valida", "req", 1), f("gw", "client", "400 · sem tocar no backend", "bad", 1)],
        metrics: [m("Corpo inválido", "barrado no gateway", "ok"), m("Invocações evitadas", "sim", "ok"), m("Regras de negócio", "no serviço", "info")],
      },
    },
    {
      title: "Gateway responses",
      short: "Respostas",
      tag: "solução",
      body: [
        "Alguns erros nascem no próprio gateway, antes de qualquer backend: 401, 403, 429, 400 de validação e 504. Por padrão, eles saem em um formato próprio da AWS, diferente do restante da API.",
        "Com <code>x-amazon-apigateway-gateway-responses</code>, você personaliza esses erros por tipo (<code>UNAUTHORIZED</code>, <code>THROTTLED</code>, <code>BAD_REQUEST_BODY</code> e outros), com o status, os headers (inclusive CORS) e um corpo padrão, como o <i>problem+json</i>.",
      ],
      idea: "O cliente recebe o mesmo formato de erro, venha ele do gateway ou do backend.",
      scene: {
        nodes: { auth: null, val: null, spec: { badge: "gateway-responses" }, app: { badge: "problem+json" } },
        flows: [f("client", "gw", "sem token", "bad", 2), f("gw", "client", "401 problem+json", "res", 2)],
        metrics: [m("Erros do gateway", "no formato da API", "ok"), m("CORS nos erros", "incluído", "ok"), m("Tipos", "UNAUTHORIZED, THROTTLED…", "info")],
      },
    },
    {
      title: "CORS, binários e mais",
      short: "Outras",
      tag: "ideia",
      body: [
        "Outras extensões completam o quadro: <code>x-amazon-apigateway-binary-media-types</code> lista os tipos tratados como binários (imagens, PDFs), <code>x-amazon-apigateway-endpoint-configuration</code> define se a API é regional, otimizada para borda ou privada, e <code>x-amazon-apigateway-minimum-compression-size</code> liga a compressão.",
        "Nas <b>HTTP APIs</b>, <code>x-amazon-apigateway-cors</code> configura o CORS de forma declarativa (origens, métodos, headers e idade do preflight). Nas REST APIs, o CORS exige uma operação OPTIONS com uma integração <code>mock</code> e os headers certos.",
      ],
      watch: "Allow-Origin com curinga junto de credenciais é uma configuração perigosa. Liste as origens permitidas.",
      scene: {
        nodes: { auth: null, val: null, spec: { badge: "x-amazon-…" }, client: { kind: "browser", label: "Navegador", badge: "preflight OPTIONS" } },
        flows: [f("client", "gw", "OPTIONS", "req", 1), f("gw", "client", "headers CORS", "res", 1)],
        metrics: [m("HTTP API", "x-amazon-apigateway-cors", "info"), m("REST API", "OPTIONS + mock", "info"), m("Binários", "lista de media types", "info")],
      },
    },
    {
      title: "Importar com cuidado",
      short: "Importação",
      tag: "resumo",
      body: [
        "Importar um arquivo pode <b>sobrescrever</b> a API. No modo <code>overwrite</code>, o gateway substitui tudo pelo arquivo. No <code>merge</code>, ele só atualiza o que o arquivo traz. Use <code>failOnWarnings</code> para que um aviso, como uma extensão desconhecida, interrompa a importação em vez de passar em silêncio.",
        "Depois de importar, é preciso <b>criar um deployment</b> no stage para as mudanças valerem. A boa prática: importe no pipeline, valide em um ambiente de teste, e só depois promova. Nunca edite o console por cima do que veio do contrato.",
      ],
      idea: "Contrato revisado, importado pelo pipeline, com falha em avisos e deployment explícito.",
      scene: {
        nodes: { auth: { badge: "no contrato" }, val: { badge: "no contrato" }, spec: { badge: "revisado" }, client: { label: "Pipeline", kind: "bot", badge: "importa" } },
        flows: [f("spec", "client", "PR aprovado", "ok", 1), f("client", "gw", "importar + deployment", "ok", 2), line("gw", "auth"), line("gw", "val")],
        metrics: [m("Modo", "overwrite ou merge", "info"), m("failOnWarnings", "recomendado", "ok"), m("Depois", "deployment no stage", "info")],
      },
    },
  ],
};
