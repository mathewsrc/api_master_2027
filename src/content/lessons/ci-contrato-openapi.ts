import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const ciContratoOpenapi: Lesson = {
  slug: "ci-contrato-openapi",
  module: "cicd",
  title: "CI do contrato: lint, breaking changes e testes",
  summary: "Jobs que protegem o contrato OpenAPI: Spectral, oasdiff, testes de contrato com mock e geração de SDK.",
  level: "Intermediário",
  minutes: 12,
  keywords: ["spectral", "lint", "oasdiff", "breaking change", "contract test", "prism", "mock", "sdk", "openapi", "ci", "pipeline", "schemathesis", "governança"],
  learn: [
    "Lint do OpenAPI com regras da empresa (Spectral)",
    "Detectar breaking changes comparando com a main (oasdiff)",
    "Testes de contrato: mock com Prism e testes gerados com Schemathesis",
    "Gerar SDK e documentação a partir do mesmo arquivo",
    "Ordem e portões dos jobs",
  ],
  baseNodes: [
    { id: "pr", kind: "doc", label: "PR com openapi.yaml", x: 100, y: 120 },
    { id: "lint", kind: "shield", label: "Spectral", x: 390, y: 60 },
    { id: "diff", kind: "monitor", label: "oasdiff", x: 390, y: 220 },
    { id: "test", kind: "bot", label: "Teste de contrato", x: 390, y: 380 },
    { id: "sdk", kind: "server", label: "SDK e docs", x: 690, y: 120 },
    { id: "main", kind: "gateway", label: "main", x: 690, y: 330 },
  ],
  steps: [
    {
      title: "O breaking change que passou",
      short: "Problema",
      tag: "problema",
      body: [
        "Em um pull request, alguém renomeou <code>valor</code> para <code>amount</code> na resposta. Os testes unitários passaram, a revisão leu o diff de código e aprovou. Na produção, três clientes quebraram.",
        "O contrato é a parte da API que mais importa para quem consome, e costuma ser a menos verificada automaticamente.",
      ],
      watch: "Sem comparação automática com a versão publicada, uma mudança incompatível passa despercebida.",
      scene: {
        nodes: { lint: null, test: null, sdk: null, diff: null, pr: { badge: "valor → amount" }, main: { tone: "warn", badge: "clientes quebram" } },
        flows: [f("pr", "main", "merge sem checagem", "bad", 2)],
        metrics: [m("Testes unitários", "verdes", "info"), m("Contrato", "não verificado", "bad"), m("Clientes", "3 quebrados", "bad")],
      },
    },
    {
      title: "Lint com Spectral",
      short: "Spectral",
      tag: "solução",
      body: [
        "O <b>Spectral</b> aplica regras ao OpenAPI: <code>operationId</code> obrigatório e único, descrições nas operações, <code>security</code> declarada, paginação nas listas, nomes em um padrão. As regras ficam em um arquivo versionado (<code>.spectral.yaml</code>) e podem ser as da empresa.",
        "O job falha o PR quando uma regra de severidade <i>error</i> é violada. Assim, a revisão deixa de discutir estilo e foca no desenho.",
      ],
      idea: "As regras de governança viram um job: o estilo é decidido pela máquina.",
      scene: {
        nodes: { diff: null, test: null, sdk: null, main: null, lint: { badge: "regras da empresa" } },
        flows: [f("pr", "lint", "valida", "req", 2), f("lint", "pr", "falha: sem operationId", "bad", 1)],
        metrics: [m("Regras", ".spectral.yaml", "info"), m("Erro", "bloqueia o PR", "ok"), m("Aviso", "só comenta", "info")],
      },
    },
    {
      title: "Breaking changes com oasdiff",
      short: "oasdiff",
      tag: "solução",
      body: [
        "Um job baixa o <code>openapi.yaml</code> da <b>main</b> e o compara com o do PR usando o <b>oasdiff</b> (<code>oasdiff breaking base.yaml pr.yaml --fail-on ERR</code>). Ele reconhece a remoção de campos, a mudança de tipo, um parâmetro novo obrigatório e uma resposta removida.",
        "Se há uma quebra intencional, o caminho é uma nova versão da API (<code>/v2</code>) ou um processo explícito de depreciação, e não um merge silencioso. O job também pode gerar o <b>changelog</b> da mudança.",
      ],
      idea: "Compare o contrato do PR com o da main e bloqueie o que quebra os clientes.",
      scene: {
        nodes: { lint: null, test: null, sdk: null, main: { badge: "contrato publicado" }, diff: { badge: "breaking: campo removido" } },
        flows: [f("main", "diff", "versão base", "res", 1), f("pr", "diff", "versão do PR", "req", 1), f("diff", "pr", "bloqueia", "bad", 1)],
        metrics: [m("Campo removido", "breaking", "bad"), m("Parâmetro novo opcional", "compatível", "ok"), m("Saída", "changelog", "info")],
      },
    },
    {
      title: "Testes de contrato",
      short: "Testes",
      tag: "ideia",
      body: [
        "Lint e diff olham só o arquivo. Os <b>testes de contrato</b> verificam se a implementação respeita o arquivo. O <b>Prism</b> sobe um mock do contrato para os testes do cliente. O <b>Schemathesis</b> gera requisições a partir do schema (inclusive casos de borda) e confere se as respostas obedecem ao contrato.",
        "Rode contra um ambiente efêmero ou de homologação. Quando a API devolve um campo não declarado ou um status fora do contrato, o teste falha, e o contrato continua sendo verdadeiro.",
      ],
      idea: "Contrato e implementação não podem divergir: um teste gerado confere os dois.",
      scene: {
        nodes: { lint: null, sdk: null, diff: null, main: { badge: "ambiente efêmero" }, test: { badge: "Schemathesis" } },
        flows: [f("test", "main", "requisições do schema", "req", 3), f("main", "test", "respostas conferidas", "res", 3)],
        metrics: [m("Casos gerados", "centenas", "info"), m("Resposta fora do contrato", "falha", "ok"), m("Mock (Prism)", "para os clientes", "info")],
      },
    },
    {
      title: "SDK e documentação",
      short: "SDK e docs",
      tag: "ideia",
      body: [
        "Depois que o contrato passou, o pipeline gera os <b>SDKs</b> (openapi-generator ou similar) e a documentação (Redoc, Scalar) a partir do mesmo arquivo. No merge para a main, publica os pacotes e o portal.",
        "Como tudo vem do contrato verificado, o SDK não diverge da API real, e os clientes tipados recebem os campos novos junto com a versão.",
      ],
      idea: "Uma fonte, vários produtos: SDK, docs e mocks vêm do contrato verificado.",
      scene: {
        nodes: { lint: null, test: null, diff: null, main: null, sdk: { badge: "gerados no merge" } },
        flows: [f("pr", "sdk", "contrato verificado", "ok", 2)],
        metrics: [m("SDK", "gerado", "ok"), m("Documentação", "gerada", "ok"), m("Divergência", "nenhuma", "ok")],
      },
    },
    {
      title: "Ordem dos jobs",
      short: "Resumo",
      tag: "resumo",
      body: [
        "A ordem sugerida: lint (rápido) → breaking changes → testes de contrato → geração de SDK/docs (só na main). Os dois primeiros, rápidos, rodam em paralelo e dão feedback em segundos. Os testes mais lentos só rodam se os anteriores passarem (<code>needs</code>).",
        "Marque os três primeiros como checks obrigatórios. O contrato passa a ter portões, como o código tem.",
      ],
      idea: "Rápido primeiro, lento depois, e tudo obrigatório antes do merge.",
      scene: {
        nodes: { main: null, pr: { badge: "PR" }, lint: { badge: "1" }, diff: { badge: "2" }, test: { badge: "3" }, sdk: { badge: "4 (main)" } },
        flows: [line("pr", "lint"), line("pr", "diff"), line("lint", "test"), line("diff", "test"), line("test", "sdk")],
        metrics: [m("Feedback do lint", "segundos", "ok"), m("Checks obrigatórios", "3", "ok"), m("SDK", "só na main", "info")],
      },
    },
  ],
};
