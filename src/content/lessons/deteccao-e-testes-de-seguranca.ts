import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const deteccaoETestesDeSeguranca: Lesson = {
  slug: "deteccao-e-testes-de-seguranca",
  module: "segdesign",
  title: "Detectar e testar: observabilidade para segurança",
  summary: "O que registrar para ver um ataque acontecendo e como testar o contrato, a implementação e o controle de acesso antes do atacante.",
  level: "Avançado",
  minutes: 13,
  keywords: ["observabilidade", "logs", "traces", "métricas", "opentelemetry", "fuzzing", "contract testing", "spectral", "api drift", "enumeração", "testes de acesso", "shadow endpoint"],
  learn: [
    "Logs, traces e métricas como sinais de segurança",
    "Detectar ataques de entrada e de abuso de endpoint",
    "Testar o contrato com lint (Spectral + OWASP)",
    "Fuzzing e testes de contrato contra o drift",
    "Automatizar testes de controle de acesso",
  ],
  baseNodes: [
    { id: "atk", kind: "attacker", label: "Atacante", x: 100, y: 220 },
    { id: "api", kind: "server", label: "API", x: 390, y: 220 },
    { id: "mon", kind: "monitor", label: "Observabilidade", x: 680, y: 110 },
    { id: "spec", kind: "doc", label: "Contrato OpenAPI", x: 680, y: 330 },
    { id: "ci", kind: "service", label: "Testes no CI", x: 390, y: 60 },
  ],
  steps: [
    {
      title: "Atacando sem ninguém ver",
      short: "Cegueira",
      tag: "problema",
      body: [
        "Em 2021, um pesquisador achou na API de uma fabricante de bicicletas ergométricas endpoints que não exigiam credencial e permitiam ler dados pessoais de outros usuários. Foi divulgado com responsabilidade, mas a pergunta fica: <b>a empresa teria percebido um atacante real?</b>",
        "Sem sinais de segurança registrados e analisados, o ataque se parece com tráfego normal até o dia em que vira notícia.",
      ],
      scene: {
        nodes: { ci: null, spec: null, mon: { tone: "warn", badge: "sem alertas" } },
        flows: [{ ...f("atk", "api", "busca/ana", "bad", 2), at: 0.3 }, { ...f("atk", "api", "busca/rui", "bad", 2), at: 0.7 }, f("api", "mon", "logs genéricos", "res", 1)],
        metrics: [m("Chamadas suspeitas", "milhares", "bad"), m("Alertas", "0", "bad")],
      },
    },
    {
      title: "Logs, traces e métricas",
      short: "Sinais",
      tag: "ideia",
      body: [
        "Os <b>sinais</b> do OpenTelemetry são três: <b>logs</b> (registros de eventos), <b>traces</b> (o caminho de uma requisição entre serviços) e <b>métricas</b> (números agregados no tempo). Para segurança, você os liga por um <b>identificador de correlação</b> e registra o contexto: rota, usuário, IP, status, latência e, com cuidado, trechos do corpo.",
        "Registre eventos de negócio específicos (login falhou, pedido cancelado, permissão negada) além de erros técnicos. Redija segredos e dados pessoais antes de gravar.",
      ],
      watch: "Log demais com dado sensível vira um novo vazamento.",
      scene: {
        nodes: { ci: null, spec: null, mon: { badge: "logs · traces · métricas" } },
        flows: [f("api", "mon", "evento + id de correlação", "res", 2), f("atk", "api", undefined, "req", 1)],
        metrics: [m("Logs", "o que aconteceu", "info"), m("Traces", "por onde passou", "info"), m("Métricas", "quanto e quando", "info")],
      },
    },
    {
      title: "Sinais de ataque",
      short: "Detectar",
      tag: "ideia",
      body: [
        "<b>Ataques de entrada</b> deixam rastros: muitos <code>400</code> e <code>422</code> de um mesmo cliente, caracteres de injeção (<code>' OR 1=1</code>) em parâmetros, latência anormal. <b>Ataques de abuso de endpoint</b> têm uma assinatura diferente: muitas chamadas ao mesmo endpoint, como a busca de usuários repetida para enumerar contas.",
        "Crie alertas por limiar (por exemplo, mais de N respostas <code>401</code>/<code>403</code> por minuto de um IP ou token) e por padrão (muitas consultas distintas ao mesmo endpoint de busca).",
      ],
      idea: "Cada ataque tem uma assinatura. Descubra a sua e crie o alerta.",
      scene: {
        nodes: { ci: null, spec: null, mon: { tone: "ok", badge: "alerta: enumeração" } },
        flows: [f("atk", "api", "busca ×500/min", "bad", 3), f("api", "mon", "mesmo endpoint, 1 token", "res", 2)],
        metrics: [m("Respostas 401/403", "pico", "warn"), m("Mesmo endpoint", "500 chamadas", "bad"), m("Alerta", "disparado", "ok")],
      },
    },
    {
      title: "Teste o contrato",
      short: "Lint do contrato",
      tag: "solução",
      body: [
        "A especificação é o primeiro artefato testável. O <b>Spectral</b> faz lint de contratos OpenAPI e tem um <b>ruleset OWASP</b> que avisa de falhas de design: campos sem limite, segurança não declarada, schemas abertos, respostas sem rate limit documentado.",
        "Rode isso no CI, a cada pull request. Você descobre falhas de design em minutos, sem implementar nada.",
      ],
      scene: {
        nodes: { mon: null, spec: { badge: "regras OWASP" }, ci: { badge: "spectral lint" } },
        flows: [{ ...f("spec", "ci", "contrato", "req", 1), at: 0.3 }, { ...f("ci", "spec", "sem maxLength", "bad", 1), at: 0.75 }],
        metrics: [m("Ferramenta", "Spectral + OWASP", "info"), m("Quando", "em todo PR", "ok"), m("Custo de achar", "mínimo", "ok")],
      },
    },
    {
      title: "Fuzzing, contrato e drift",
      short: "Fuzzing e drift",
      tag: "ideia",
      body: [
        "A causa mais comum de problemas é a <b>diferença entre o contrato e o servidor</b> (<b>API drift</b>). Endpoints documentados e não implementados são <i>órfãos</i>; endpoints implementados e não documentados são <i>shadow endpoints</i>, os mais perigosos.",
        "Ferramentas de <b>teste de contrato</b> e <b>fuzzing</b> usam o OpenAPI para gerar casos: valores limite, tipos errados, campos a mais, strings enormes. Se o servidor aceita o que o contrato proíbe, o teste falha.",
      ],
      idea: "O contrato vira o oráculo do teste: o que ele proíbe, o servidor tem de recusar.",
      scene: {
        nodes: { mon: null, spec: { badge: "maxLength 100" }, api: { badge: "aceita 10.000" }, ci: { tone: "bad", badge: "falhou" } },
        flows: [f("ci", "api", "texto de 10.000 caracteres", "bad", 2), f("api", "ci", "201 (deveria ser 422)", "bad", 1), line("spec", "ci")],
        metrics: [m("Contrato", "máx. 100", "info"), m("Servidor", "aceita 10.000", "bad"), m("Drift", "detectado no CI", "ok")],
      },
    },
    {
      title: "Resumo: testes de acesso",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Os testes de controle de acesso são os mais fáceis de escrever e dos que mais evitam incidentes. Automatize quatro grupos: <b>autenticação</b> (sem token, token expirado e adulterado), <b>BOLA</b> (o paciente A lê o dado do B?), <b>BFLA</b> (usuário comum chama a rota de admin?) e <b>BOPLA</b> (consegue escrever campos do servidor?).",
        "Some a isso testes de fluxos de negócio e observabilidade de segurança. A estratégia completa: <b>testar o design, testar a implementação, monitorar em produção</b>.",
      ],
      scene: {
        nodes: { mon: { badge: "monitora" }, ci: { tone: "ok", badge: "testes de acesso" }, spec: { badge: "design testado" } },
        flows: [line("ci", "api"), line("spec", "ci"), line("api", "mon")],
        metrics: [m("Autenticação", "testada", "ok"), m("BOLA / BFLA / BOPLA", "testadas", "ok"), m("Produção", "monitorada", "ok")],
      },
    },
  ],
};
