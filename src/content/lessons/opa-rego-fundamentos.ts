import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const opaRegoFundamentos: Lesson = {
  slug: "opa-rego-fundamentos",
  module: "opa",
  title: "OPA e Rego: política separada do código",
  summary: "O que é o Open Policy Agent, como o Rego decide a partir de input e data, e como escrever e testar regras.",
  level: "Iniciante",
  minutes: 12,
  keywords: ["opa", "open policy agent", "rego", "policy as code", "input", "data", "allow", "deny", "default", "regra", "teste", "opa test", "decisão", "pdp"],
  learn: [
    "Por que tirar a regra de decisão do código da aplicação",
    "Input, data e a decisão: o modelo do OPA",
    "Regras em Rego: default, allow if e deny contains",
    "Iteração, comparação e o operador in",
    "Testar políticas com opa test",
  ],
  baseNodes: [
    { id: "app", kind: "server", label: "Aplicação", x: 100, y: 120 },
    { id: "opa", kind: "shield", label: "OPA", x: 400, y: 120 },
    { id: "pol", kind: "doc", label: "Política (Rego)", x: 690, y: 60 },
    { id: "data", kind: "db", label: "data (papéis, tenants)", x: 690, y: 220 },
    { id: "test", kind: "bot", label: "opa test", x: 400, y: 340 },
  ],
  steps: [
    {
      title: "if espalhado em todo serviço",
      short: "Problema",
      tag: "problema",
      body: [
        "A regra “só admin do tenant pode cancelar um pedido” aparece em cinco serviços, escrita de cinco formas, em três linguagens. Quando a regra muda, alguém esquece um serviço, e ninguém consegue responder o que a empresa permite hoje.",
        "Política embutida no código é difícil de auditar, de testar de forma isolada e de mudar sem um novo deploy de cada serviço.",
      ],
      watch: "Uma regra copiada em N lugares terá N versões em pouco tempo.",
      scene: {
        nodes: { opa: null, pol: null, data: null, test: null, app: { tone: "warn", badge: "if admin && tenant…" } },
        flows: [line("app", "app")],
        metrics: [m("Cópias da regra", "5, diferentes", "bad"), m("Auditoria", "ler 5 repositórios", "warn"), m("Mudar a regra", "5 deploys", "warn")],
      },
    },
    {
      title: "O modelo: input, data, decisão",
      short: "Modelo",
      tag: "ideia",
      body: [
        "O <b>OPA</b> é um motor de políticas de uso geral. A aplicação envia uma consulta com o <b>input</b> (JSON: quem, o quê, em qual recurso), o OPA avalia a política em <b>Rego</b> contra o <code>input</code> e o <code>data</code> (dados de apoio, como papéis) e devolve uma <b>decisão</b> (JSON: <code>true</code>, uma lista de violações, um objeto).",
        "O OPA <b>decide</b>, mas não <b>aplica</b>: quem aplica é o serviço que o consultou (o PEP). Essa separação entre decisão e aplicação é o ponto central do modelo.",
      ],
      idea: "A aplicação pergunta com um input; o OPA responde com uma decisão; a aplicação cumpre.",
      scene: {
        nodes: { test: null, app: { badge: "aplica (PEP)" }, opa: { badge: "decide (PDP)" } },
        flows: [f("app", "opa", "input: quem, o quê", "req", 2), f("pol", "opa", "regras", "res", 1), f("data", "opa", "dados", "res", 1), f("opa", "app", "allow: true/false", "ok", 2)],
        metrics: [m("Entrada", "input (JSON)", "info"), m("Saída", "decisão (JSON)", "info"), m("Quem aplica", "o serviço", "info")],
      },
    },
    {
      title: "Escrevendo regras",
      short: "Regras",
      tag: "solução",
      body: [
        "Na sintaxe atual do Rego: <code>default allow := false</code> garante o <b>negar por padrão</b>. <code>allow if { input.user.role == \"admin\"; input.user.tenant == input.resource.tenant }</code> concede o acesso quando <b>todas as condições do corpo</b> são verdadeiras (é um E lógico).",
        "Várias regras com o mesmo nome formam um <b>OU</b>: basta uma ser verdadeira. Para listar violações, use <code>deny contains msg if { ... }</code>, que acumula as mensagens em um conjunto.",
      ],
      watch: "Sem o default, uma regra que não casa deixa a decisão indefinida, e o chamador pode tratá-la como permitida.",
      scene: {
        nodes: { app: null, data: null, test: null, pol: { badge: "default allow := false" }, opa: { badge: "corpo = E; regras = OU" } },
        flows: [f("pol", "opa", "allow if { … }", "ok", 2)],
        metrics: [m("Padrão", "negar", "ok"), m("Condições no corpo", "E", "info"), m("Várias regras", "OU", "info")],
      },
    },
    {
      title: "Dados, iteração e in",
      short: "Dados",
      tag: "ideia",
      body: [
        "O Rego trabalha com coleções sem laços explícitos: <code>some p in input.user.permissions</code> itera, e <code>\"cancelar\" in input.user.permissions</code> testa a pertinência. Papéis e tenants ficam em <code>data</code>, e a política consulta <code>data.roles[input.user.role]</code>.",
        "Isso permite mudar quem tem qual papel carregando um novo <code>data</code>, sem tocar nas regras. Regra é lógica; <i>dados</i> são o que muda com frequência.",
      ],
      idea: "Regras ficam estáveis; os dados (papéis, tenants) mudam por fora.",
      scene: {
        nodes: { app: null, test: null, pol: { badge: "\"cancelar\" in permissões" }, data: { badge: "roles → permissões" } },
        flows: [f("data", "opa", "data.roles", "res", 2)],
        metrics: [m("Pertinência", "x in lista", "info"), m("Iteração", "some p in ...", "info"), m("Papéis", "em data", "ok")],
      },
    },
    {
      title: "Testar a política",
      short: "Testes",
      tag: "solução",
      body: [
        "Política é código e tem testes. Em arquivos <code>_test.rego</code>, as regras <code>test_*</code> definem um input e conferem a decisão (<code>allow with input as {...}</code>). O <code>opa test</code> roda no CI. Teste os casos de negação e os de borda: tenant diferente, papel ausente, input incompleto.",
        "Há ainda <code>opa fmt</code> para o formato e <code>opa check --strict</code> para erros e variáveis sem uso. Políticas sem testes viram um risco silencioso.",
      ],
      idea: "Teste o que deve ser permitido e, principalmente, o que deve ser negado.",
      scene: {
        nodes: { app: null, data: null, pol: null, opa: { badge: "allow with input as …" }, test: { badge: "opa test no CI" } },
        flows: [f("test", "opa", "inputs de teste", "req", 2), f("opa", "test", "decisões esperadas", "ok", 2)],
        metrics: [m("Casos de negação", "obrigatórios", "ok"), m("opa fmt / check", "no CI", "info"), m("Cobertura", "opa test --coverage", "info")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Política como código: a regra sai do código das aplicações, vive em um repositório, é revisada por pull request, testada no CI e distribuída para quem decide. O OPA decide com <code>input</code> e <code>data</code>, e o serviço aplica.",
        "As próximas lições mostram o OPA em duas frentes: autorizando requisições da API e bloqueando mudanças ruins no pipeline.",
      ],
      idea: "Uma política, versionada e testada, consultada por muitos serviços.",
      scene: {
        nodes: { app: { badge: "aplica" }, opa: { badge: "decide" }, pol: { badge: "no Git" }, data: null, test: { badge: "verde" } },
        flows: [line("pol", "opa"), line("app", "opa"), line("test", "pol")],
        metrics: [m("Regra", "um lugar", "ok"), m("Mudança", "pull request", "ok"), m("Teste", "no CI", "ok")],
      },
    },
  ],
};
