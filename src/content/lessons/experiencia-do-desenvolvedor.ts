import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const experienciaDoDesenvolvedor: Lesson = {
  slug: "experiencia-do-desenvolvedor",
  module: "dominio",
  title: "Experiência de quem consome a API",
  summary: "Uma API boa é fácil de começar a usar: consistência, erros que ajudam, documentação com exemplos, sandbox e SDKs.",
  level: "Iniciante",
  minutes: 10,
  keywords: ["developer experience", "dx", "documentação", "time to first call", "consistência", "sandbox", "sdk", "arazzo", "exemplos", "erros", "onboarding"],
  learn: [
    "Tempo até a primeira chamada com sucesso",
    "Consistência entre operações",
    "Erros que ajudam a resolver",
    "Documentação com exemplos e guias",
    "Sandbox, SDKs e fluxos de várias chamadas",
  ],
  baseNodes: [
    { id: "dev", kind: "user", label: "Quem consome", x: 110, y: 120 },
    { id: "docs", kind: "doc", label: "Documentação", x: 400, y: 120 },
    { id: "sandbox", kind: "service", label: "Sandbox", x: 690, y: 120 },
    { id: "api", kind: "gateway", label: "API consistente", x: 400, y: 320 },
    { id: "sdk", kind: "client", label: "SDK", x: 110, y: 320 },
    { id: "err", kind: "shield", label: "Erros úteis", x: 690, y: 320 },
  ],
  steps: [
    {
      title: "A primeira chamada",
      short: "1ª chamada",
      tag: "problema",
      body: [
        "Uma métrica simples mede a experiência: o <b>tempo até a primeira chamada com sucesso</b>. Quanto tempo uma pessoa nova leva, do zero, para receber um 200 da sua API?",
        "Cadastro confuso, documentação desatualizada e exemplos que não funcionam alongam esse tempo. Quem desiste na primeira hora nunca chega a usar o resto.",
      ],
      scene: {
        nodes: { sandbox: null, sdk: null, err: null, docs: { tone: "warn", badge: "desatualizada" }, api: { tone: "dim" } },
        flows: [f("dev", "docs", "tenta começar", "req", 1), f("docs", "api", "?", "bad", 1)],
        metrics: [m("Tempo até o primeiro 200", "horas", "bad"), m("Desistência", "alta", "warn")],
      },
    },
    {
      title: "Consistência",
      short: "Consistência",
      tag: "ideia",
      body: [
        "Quem aprende uma operação deveria adivinhar as outras. Use <b>o mesmo nome para o mesmo conceito</b>, o mesmo estilo de campos, as mesmas regras de paginação, ordenação e filtros, e o mesmo formato de datas (ISO 8601) em toda a API.",
        "A consistência vem de padrões escritos e de lint automático no contrato (por exemplo, com o Spectral), e não de boa vontade.",
      ],
      scene: {
        nodes: { docs: null, sandbox: null, sdk: null, err: null },
        flows: [f("dev", "api", "aprende uma, adivinha as outras", "ok", 2)],
        metrics: [m("Nomes", "iguais para o mesmo conceito", "ok"), m("Paginação, filtros, datas", "padronizados", "ok")],
      },
    },
    {
      title: "Erros que ajudam",
      short: "Erros",
      tag: "ideia",
      body: [
        "Uma mensagem de erro é a parte da documentação que a pessoa lê na hora em que mais precisa. Responda com <code>application/problem+json</code>: o <b>tipo</b> do erro, um <b>título</b>, o <b>detalhe</b> e <b>qual campo</b> falhou.",
        "Erro bom diz o que aconteceu e o que fazer. “Erro 400” não ajuda. “O campo <code>email</code> não é um endereço válido” ajuda.",
      ],
      scene: {
        nodes: { docs: null, sandbox: null, sdk: null },
        flows: [f("dev", "api", "e-mail inválido", "req", 1), f("api", "err", "422 + campo + motivo", "ok", 1)],
        metrics: [m("Erro", "tipo, título, detalhe, campo", "ok"), m("Resolve sozinho", "sem abrir chamado", "ok")],
      },
    },
    {
      title: "Documentação que funciona",
      short: "Docs",
      tag: "solução",
      body: [
        "Boa documentação tem quatro partes: um <b>guia de início rápido</b> (até a primeira chamada), <b>referência completa</b> (gerada do contrato, para não envelhecer), <b>exemplos reais</b> de requisição e resposta e <b>guias por tarefa</b>.",
        "Os exemplos precisam ser testados. Um exemplo que dá erro é pior do que nenhum, porque a pessoa passa a desconfiar do resto.",
      ],
      scene: {
        nodes: { sandbox: null, sdk: null, err: null },
        flows: [f("dev", "docs", "início rápido", "ok", 1), f("docs", "api", "exemplos que funcionam", "ok", 2)],
        metrics: [m("Referência", "gerada do contrato", "ok"), m("Exemplos", "testados no CI", "ok")],
      },
    },
    {
      title: "Sandbox, SDKs e fluxos",
      short: "Sandbox e SDK",
      tag: "solução",
      body: [
        "Um <b>sandbox</b> com dados de mentira deixa experimentar sem medo de afetar produção. <b>SDKs</b> geradas do contrato poupam o trabalho de montar requisições à mão, desde que sejam mantidas junto com a API.",
        "Algumas tarefas exigem várias chamadas em sequência (criar usuário, obter token, criar pedido). A especificação <b>Arazzo</b> descreve esses fluxos, e isso ajuda a documentá-los e testá-los.",
      ],
      scene: {
        nodes: { docs: null, err: null },
        flows: [f("dev", "sandbox", "testa sem risco", "ok", 1), f("dev", "sdk", "chama pelo SDK", "req", 1), f("sdk", "api", "requisição pronta", "ok", 1)],
        metrics: [m("Sandbox", "dados fictícios", "ok"), m("SDK", "gerado e mantido", "info")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "<b>Consistência</b>, <b>erros úteis</b>, <b>documentação testada</b>, <b>sandbox</b> e <b>SDKs</b> reduzem o tempo até a primeira chamada e o volume de suporte.",
        "Trate quem consome como cliente do seu produto. Meça o tempo até o primeiro 200, ouça as dúvidas mais frequentes e corrija a causa na API ou na documentação.",
      ],
      idea: "A melhor documentação é uma API que não precisa de explicação.",
      scene: {
        flows: [line("dev", "docs"), line("dev", "sandbox"), line("dev", "sdk"), line("sdk", "api"), line("api", "err")],
        metrics: [m("Primeira chamada", "em minutos", "ok"), m("Suporte", "menos chamados", "ok"), m("Adoção", "maior", "ok")],
      },
    },
  ],
};
