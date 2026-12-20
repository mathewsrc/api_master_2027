import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const mocksEGeracaoDeCodigo: Lesson = {
  slug: "mocks-e-geracao-de-codigo",
  module: "dominio",
  title: "Mocks e geração de código a partir do contrato",
  summary: "Use o OpenAPI para subir um mock em minutos, gerar esqueletos de servidor e SDKs e validar entradas e saídas automaticamente.",
  level: "Intermediário",
  minutes: 12,
  keywords: ["prism", "mock", "swagger codegen", "openapi generator", "stubs", "sdk", "operationid", "validação", "prefer", "examples", "geração de código"],
  learn: [
    "Mock server a partir do contrato (Prism)",
    "Exemplos múltiplos e o header Prefer",
    "Validação de requisições e respostas",
    "Geração de stubs de servidor e SDKs de cliente",
    "Cuidados com o código gerado",
  ],
  baseNodes: [
    { id: "spec", kind: "doc", label: "openapi.yaml", x: 110, y: 120 },
    { id: "mock", kind: "service", label: "Mock (Prism)", x: 400, y: 120 },
    { id: "fe", kind: "browser", label: "Frontend", x: 690, y: 120 },
    { id: "gen", kind: "bot", label: "Gerador de código", x: 110, y: 320 },
    { id: "be", kind: "server", label: "Backend (stubs)", x: 400, y: 320 },
    { id: "val", kind: "shield", label: "Validação", x: 690, y: 320 },
  ],
  steps: [
    {
      title: "Um mock em um comando",
      short: "Mock",
      tag: "ideia",
      body: [
        "O <b>Prism</b> lê o OpenAPI e sobe um servidor que responde no formato descrito: <code>prism mock openapi.yaml</code>. O frontend passa a desenvolver contra ele antes de existir backend.",
        "O mock devolve os <code>example</code> do contrato ou, no modo dinâmico, dados gerados a partir dos schemas. Boas descrições e exemplos no contrato dão ao mock respostas mais úteis.",
      ],
      scene: {
        nodes: { gen: null, be: null, val: null },
        flows: [f("spec", "mock", "lê o contrato", "ok", 2), f("fe", "mock", "GET /jobs", "req", 2)],
        metrics: [m("Backend", "ainda não existe", "info"), m("Frontend", "já integra", "ok")],
      },
    },
    {
      title: "Escolha a resposta",
      short: "Exemplos",
      tag: "ideia",
      body: [
        "Com vários <code>examples</code> por resposta, o frontend escolhe qual cenário ver. O header <code>Prefer</code> do Prism seleciona o status (<code>Prefer: code=404</code>) ou o exemplo (<code>Prefer: example=semResultados</code>).",
        "Isso permite construir as telas de erro, de lista vazia e de carregamento sem precisar forçar essas situações em um backend real.",
      ],
      scene: {
        nodes: { gen: null, be: null, val: null, spec: null },
        flows: [f("fe", "mock", "Prefer: code=404", "req", 1), f("mock", "fe", "404 + problem+json", "bad", 1)],
        metrics: [m("Cenários", "sucesso, vazio, erro", "ok"), m("Controle", "header Prefer", "info")],
      },
    },
    {
      title: "O mock também valida",
      short: "Validação",
      tag: "solução",
      body: [
        "O Prism recusa requisições que violam o contrato, por exemplo, um campo obrigatório ausente ou um tipo errado. O erro aparece em desenvolvimento, e não na integração.",
        "No modo proxy (<code>prism proxy</code>), ele fica na frente do backend real e valida também as <b>respostas</b>. Se o backend devolve algo fora do contrato, você descobre na hora.",
      ],
      scene: {
        nodes: { gen: null, spec: null },
        flows: [f("fe", "mock", "corpo inválido", "req", 1), f("mock", "val", "confere o schema", "ok", 1), f("mock", "be", "proxy (respostas)", "ok", 1)],
        metrics: [m("Entrada fora do contrato", "422", "ok"), m("Saída fora do contrato", "detectada", "ok")],
      },
    },
    {
      title: "Gerar código",
      short: "Codegen",
      tag: "solução",
      body: [
        "Ferramentas como o <b>OpenAPI Generator</b> e o Swagger Codegen geram, a partir do contrato, <b>esqueletos de servidor</b> (rotas, modelos e validação) e <b>SDKs de cliente</b> em várias linguagens.",
        "O <code>operationId</code> de cada operação vira o nome do método gerado, e as <code>tags</code> agrupam controladores. Por isso, defina esses dois campos com cuidado.",
      ],
      scene: {
        nodes: { mock: null, fe: null, val: null },
        flows: [f("spec", "gen", "entrada", "ok", 1), f("gen", "be", "rotas e modelos", "ok", 2)],
        metrics: [m("operationId", "vira o nome do método", "info"), m("tags", "agrupam controladores", "info")],
      },
    },
    {
      title: "Validar entrada e saída",
      short: "Validar",
      tag: "ideia",
      body: [
        "Com o código gerado, o contrato passa a <b>validar as entradas</b> antes da lógica de negócio: tipos, formatos, tamanhos e campos obrigatórios. É a defesa de entrada que o design seguro pede.",
        "Nos testes, valide também as <b>saídas</b> contra o schema, para detectar campos a mais, a menos ou com o tipo errado. O contrato deixa de ser só documentação e vira teste.",
      ],
      idea: "O contrato executável pega o erro antes do usuário.",
      scene: {
        nodes: { mock: null, fe: null, spec: null },
        flows: [f("gen", "be", "stubs", "ok", 1), f("be", "val", "entrada e saída", "ok", 2)],
        metrics: [m("Entrada inválida", "recusada antes da lógica", "ok"), m("Saída fora do schema", "falha no teste", "ok")],
      },
    },
    {
      title: "Resumo e cuidados",
      short: "Resumo",
      tag: "resumo",
      body: [
        "<b>Mock</b> para destravar o frontend, <b>validação</b> para manter todos honestos e <b>geração</b> para tirar do caminho o trabalho repetitivo. Tudo parte do mesmo arquivo.",
        "Cuide de dois riscos: <b>não edite à mão</b> o código gerado (a próxima geração apaga a edição) e <b>mantenha a lógica de negócio fora dele</b>, em arquivos próprios que o gerador não sobrescreve.",
      ],
      watch: "Código gerado e editado à mão volta a divergir do contrato na próxima geração.",
      scene: {
        flows: [line("spec", "mock"), line("mock", "fe"), line("spec", "gen"), line("gen", "be"), line("be", "val")],
        metrics: [m("Mock", "frontend em paralelo", "ok"), m("Código gerado", "não editar", "warn"), m("Validação", "entrada e saída", "ok")],
      },
    },
  ],
};
