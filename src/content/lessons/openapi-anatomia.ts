import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const openapiAnatomia: Lesson = {
  slug: "openapi-anatomia",
  module: "openapi",
  title: "Anatomia de uma definição OpenAPI",
  summary: "Do arquivo YAML à documentação interativa: info, servers, paths, parâmetros, corpo, respostas, schemas reutilizáveis e segurança.",
  level: "Iniciante",
  minutes: 11,
  keywords: ["openapi", "swagger", "yaml", "paths", "operationId", "parameters", "requestBody", "responses", "components", "$ref", "servers", "tags", "swagger editor"],
  learn: [
    "O que é OpenAPI e qual é a diferença para o Swagger",
    "A estrutura mínima de uma definição",
    "Operações, parâmetros, corpo e respostas",
    "Reutilizar schemas com components e $ref",
    "Segurança e documentação gerada",
  ],
  baseNodes: [
    { id: "yaml", kind: "doc", label: "openapi.yaml", x: 100, y: 220 },
    { id: "ed", kind: "browser", label: "Editor + validação", x: 390, y: 110 },
    { id: "docs", kind: "monitor", label: "Documentação", x: 680, y: 110 },
    { id: "mock", kind: "service", label: "Mock server", x: 680, y: 330 },
    { id: "sdk", kind: "server", label: "SDK / testes", x: 390, y: 330 },
  ],
  steps: [
    {
      title: "Um idioma para descrever APIs",
      short: "O que é",
      tag: "problema",
      body: [
        "Cada API é descrita de um jeito: um PDF aqui, uma página wiki ali, um exemplo no Slack. Os consumidores adivinham e o código, a documentação e os testes divergem.",
        "O <b>OpenAPI</b> é uma especificação para descrever APIs HTTP em um arquivo (YAML ou JSON) que máquinas e pessoas leem. <b>Swagger</b> é o nome do conjunto de ferramentas em torno dele (Swagger Editor, Swagger UI) e o nome antigo da especificação.",
      ],
      scene: {
        nodes: { ed: null, docs: null, mock: null, sdk: null },
        metrics: [m("Antes", "PDF, wiki e exemplos soltos", "bad"), m("Depois", "um arquivo legível por máquinas", "ok")],
      },
    },
    {
      title: "A definição mínima",
      short: "Mínimo",
      tag: "ideia",
      body: [
        "Uma definição válida precisa de três coisas: a versão (<code>openapi: 3.0.3</code>), o bloco <code>info</code> (<code>title</code> e <code>version</code> da API) e <code>paths</code>. Adicione <code>servers</code> para dizer onde a API roda e <code>tags</code> para agrupar operações.",
        "Um editor como o Swagger Editor valida enquanto você digita e mostra a documentação ao lado. Erros de estrutura aparecem na hora.",
      ],
      idea: "Comece pelo menor arquivo válido e vá crescendo.",
      scene: {
        nodes: { mock: null, sdk: null, ed: { badge: "valida ao digitar" }, docs: { badge: "prévia ao vivo" } },
        flows: [f("yaml", "ed", "openapi · info · paths", "req", 2), f("ed", "docs", "renderiza", "ok", 2)],
        metrics: [m("openapi", "3.0.3", "info"), m("info", "title + version", "info"), m("paths", "as rotas", "info")],
      },
    },
    {
      title: "Operações e parâmetros",
      short: "Operações",
      tag: "ideia",
      body: [
        "Cada caminho em <code>paths</code> tem operações por método HTTP (<code>get</code>, <code>post</code>, <code>put</code>...). Cada operação tem <code>summary</code>, <code>description</code> (aceita Markdown), um <code>operationId</code> único e <code>tags</code>.",
        "Os <b>parâmetros</b> dizem onde viajam (<code>in: path</code>, <code>query</code>, <code>header</code>) e qual o schema. Um parâmetro de path é sempre obrigatório e casa com o <code>{id}</code> da URL. O <code>operationId</code> vira o nome de função nos SDKs gerados.",
      ],
      scene: {
        nodes: { mock: null, sdk: { badge: "operationId → função" }, docs: null },
        flows: [f("yaml", "ed", "GET /reviews/{reviewId}", "req", 2), f("ed", "sdk", "getReview()", "ok", 1)],
        metrics: [m("Local", "path · query · header", "info"), m("Path", "sempre obrigatório", "warn"), m("operationId", "único", "info")],
      },
    },
    {
      title: "Corpo e respostas",
      short: "Respostas",
      tag: "ideia",
      body: [
        "Quem cria recursos usa <code>requestBody</code>, com o tipo de mídia (<code>application/json</code>) e o schema do corpo. Cada operação lista suas <code>responses</code> por código de status (<code>200</code>, <code>201</code>, <code>400</code>, <code>404</code>) e, para cada uma, o tipo de mídia e o schema.",
        "Descreva também os <b>erros</b>, não só o caminho feliz. Para o consumidor, saber o que acontece em um <code>404</code> ou um <code>422</code> vale tanto quanto o <code>200</code>.",
      ],
      watch: "Uma documentação que só mostra o sucesso esconde metade do comportamento da API.",
      scene: {
        nodes: { mock: null, sdk: null, ed: { badge: "POST /reviews" }, docs: { badge: "201 · 400 · 422" } },
        flows: [f("yaml", "ed", "requestBody + schema", "req", 2), f("ed", "docs", "respostas por status", "ok", 2)],
        metrics: [m("requestBody", "JSON + schema", "info"), m("responses", "um bloco por status", "info"), m("Erros", "também descritos", "ok")],
      },
    },
    {
      title: "components e $ref",
      short: "Reutilizar",
      tag: "solução",
      body: [
        "O mesmo schema aparece em várias operações. Em vez de repetir, defina-o uma vez em <code>components/schemas</code> e aponte com <code>$ref: '#/components/schemas/Review'</code>. Mudou o schema, mudou em todo lugar.",
        "Também vão em <code>components</code> os parâmetros, respostas e exemplos reutilizáveis. Isso mantém a definição pequena, consistente e fácil de revisar.",
      ],
      idea: "Defina uma vez, referencie sempre.",
      scene: {
        nodes: { docs: null, mock: null, sdk: null, ed: { badge: "components/schemas" } },
        flows: [f("yaml", "ed", "$ref: Review", "req", 2)],
        metrics: [m("Schema Review", "definido uma vez", "ok"), m("Usado em", "GET, POST, PUT", "info")],
      },
    },
    {
      title: "Segurança declarada",
      short: "Segurança",
      tag: "ideia",
      body: [
        "Em <code>components/securitySchemes</code> você declara como autenticar (API key, HTTP Bearer/JWT, OAuth2, OpenID Connect) e, em <code>security</code>, quais operações exigem qual esquema. Operações públicas ficam com a lista vazia.",
        "Declarar segurança no contrato permite ao Swagger UI pedir o token, aos testes mandarem o header e às ferramentas de lint avisarem quando uma rota <i>esqueceu</i> de declarar autenticação.",
      ],
      scene: {
        nodes: { mock: null, sdk: null, docs: { badge: "botão Authorize" }, ed: { badge: "securitySchemes" } },
        flows: [f("yaml", "ed", "bearerAuth", "req", 1), f("ed", "docs", "exige token", "ok", 1)],
        metrics: [m("Esquemas", "apiKey · http · oauth2 · OIDC", "info"), m("Rota pública", "security: []", "warn")],
      },
    },
    {
      title: "Resumo: um arquivo, vários usos",
      short: "Resumo",
      tag: "resumo",
      body: [
        "A partir de um único arquivo saem a <b>documentação</b> interativa, um <b>mock server</b> para o frontend começar antes do backend, <b>SDKs</b> e esqueletos de servidor, e <b>testes de contrato</b>. É útil para quem <b>consome</b> a API, para quem a <b>produz</b> e para quem a <b>desenha</b>.",
        "O próximo passo é descrever bem os dados: JSON Schema, composição e validação avançada.",
      ],
      idea: "O contrato é a fonte da verdade e o resto é gerado.",
      scene: {
        flows: [f("yaml", "ed", "valida", "ok", 1), f("yaml", "sdk", "gera", "ok", 1), line("ed", "docs"), line("yaml", "mock")],
        metrics: [m("Documentação", "gerada", "ok"), m("Mock", "pronto antes do backend", "ok"), m("SDK e testes", "gerados", "ok")],
      },
    },
  ],
};
