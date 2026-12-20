import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const harnessEstrategiasDeploy: Lesson = {
  slug: "harness-estrategias-deploy",
  module: "cicd",
  title: "Harness: estratégias de deploy, verificação e rollback",
  summary: "Rolling, blue-green e canário; aprovações; Continuous Verification; rollback automático e feature flags.",
  level: "Avançado",
  minutes: 13,
  keywords: ["harness", "canary", "canário", "blue-green", "rolling", "continuous verification", "rollback", "aprovação", "feature flag", "deploy", "slo", "health check", "strategy", "sto"],
  learn: [
    "Rolling, blue-green e canário: o que cada um troca por quê",
    "Aprovações manuais e portões de política",
    "Continuous Verification: decidir pelas métricas e logs",
    "Rollback automático e quando ele é seguro",
    "Feature flags para separar deploy de release",
  ],
  baseNodes: [
    { id: "lb", kind: "lb", label: "Roteamento", x: 100, y: 220 },
    { id: "v1", kind: "server", label: "Versão atual", x: 400, y: 80 },
    { id: "v2", kind: "server", label: "Versão nova", x: 400, y: 360 },
    { id: "cv", kind: "monitor", label: "Continuous Verification", x: 690, y: 360 },
    { id: "ap", kind: "user", label: "Aprovação", x: 690, y: 80 },
  ],
  steps: [
    {
      title: "Deploy que derruba tudo de uma vez",
      short: "Problema",
      tag: "problema",
      body: [
        "A versão nova substitui todas as instâncias ao mesmo tempo. Se há um erro, 100% dos usuários o veem, e voltar exige um novo deploy, que leva minutos que parecem horas.",
        "A estratégia de deploy decide <b>quanto risco</b> você expõe, e por quanto tempo, antes de saber se a versão é boa.",
      ],
      watch: "Quanto mais rápido a troca total, mais caro o erro.",
      scene: {
        nodes: { cv: null, ap: null, v1: { tone: "dim", badge: "removida" }, v2: { tone: "warn", badge: "100% do tráfego" } },
        flows: [f("lb", "v2", "todo o tráfego", "bad", 3)],
        metrics: [m("Usuários expostos", "100%", "bad"), m("Detecção", "pelo suporte", "warn"), m("Volta", "novo deploy", "warn")],
      },
    },
    {
      title: "Rolling e blue-green",
      short: "Rolling / BG",
      tag: "ideia",
      body: [
        "<b>Rolling</b> troca as instâncias em lotes: simples e sem custo extra, mas as duas versões convivem e o rollback é outra troca em lotes. <b>Blue-green</b> mantém dois ambientes completos: a versão nova sobe ao lado, é testada e o roteamento muda de uma vez. O rollback é voltar o roteamento, quase instantâneo, ao custo de dobrar a capacidade por um tempo.",
        "Atenção a mudanças de banco de dados: as duas versões podem coexistir com o mesmo banco, então o esquema precisa ser compatível (expandir e depois contrair).",
      ],
      idea: "Rolling é barato e gradual; blue-green troca o roteamento e volta rápido.",
      scene: {
        nodes: { cv: null, ap: null, v1: { badge: "blue (atual)" }, v2: { badge: "green (testada)" } },
        flows: [f("lb", "v1", "tráfego atual", "ok", 3), f("lb", "v2", "troca o roteamento", "req", 1)],
        metrics: [m("Rolling", "em lotes, sem custo extra", "info"), m("Blue-green", "troca de roteamento", "info"), m("Banco", "esquema compatível", "warn")],
      },
    },
    {
      title: "Canário",
      short: "Canário",
      tag: "solução",
      body: [
        "No <b>canário</b>, a versão nova recebe uma fração pequena do tráfego (5%, depois 25%, 50%, 100%), em fases. Entre as fases, o pipeline <b>pausa</b> para uma aprovação ou, melhor, para uma verificação automática.",
        "O custo do erro é limitado pela fração: um problema atinge 5% e é detectado nas métricas antes de chegar aos demais. É a estratégia mais indicada para APIs de alto tráfego.",
      ],
      idea: "Aumente o tráfego em fases e confira as métricas entre elas.",
      scene: {
        nodes: { ap: null, cv: null, v1: { badge: "95%" }, v2: { badge: "canário 5%" } },
        flows: [f("lb", "v1", "95%", "ok", 3), f("lb", "v2", "5%", "req", 1)],
        metrics: [m("Fases", "5% → 25% → 50% → 100%", "info"), m("Exposição inicial", "5%", "ok"), m("Entre fases", "verificação", "ok")],
      },
    },
    {
      title: "Aprovações e políticas",
      short: "Aprovações",
      tag: "ideia",
      body: [
        "Para produção, o pipeline pode ter um step de <b>aprovação</b> (pessoas ou grupos, com a janela de tempo e o registro de quem aprovou) e <b>portões de política</b> (política como código): só publica se a imagem foi escaneada, se o ticket de mudança está aprovado, se não é sexta à noite.",
        "A aprovação humana não substitui a verificação automática: ela decide o <i>quando</i>, e as métricas decidem se a versão está saudável.",
      ],
      watch: "Aprovação sem o contexto (o que mudou, o resultado dos testes) vira um clique cego.",
      scene: {
        nodes: { cv: null, lb: null, ap: { badge: "aprova com o contexto" }, v1: null, v2: { badge: "pronta" } },
        flows: [f("v2", "ap", "resultado dos testes e diff", "req", 1), f("ap", "v2", "liberado", "ok", 1)],
        metrics: [m("Registro", "quem e quando", "ok"), m("Política", "scan, ticket, janela", "ok"), m("Aprovação sozinha", "não basta", "warn")],
      },
    },
    {
      title: "Continuous Verification e rollback",
      short: "Verificação",
      tag: "solução",
      body: [
        "O <b>Continuous Verification</b> compara, durante o deploy, as métricas (APM, Prometheus, Datadog...) e os logs da versão nova com a anterior: taxa de erros, latência p99, novos tipos de erro. Se há uma regressão, o step <b>falha</b> e aciona a <b>estratégia de falha</b>: rollback automático.",
        "O rollback é seguro quando a versão antiga ainda funciona com o estado atual (esquema do banco, mensagens na fila). Por isso o desenho do deploy também é o desenho das migrações.",
      ],
      idea: "Métricas decidem: regressão na versão nova leva ao rollback automático.",
      scene: {
        nodes: { ap: null, v1: { badge: "baseline" }, v2: { tone: "warn", badge: "p99 e erros 5xx subiram" }, cv: { badge: "compara com o baseline" } },
        flows: [f("v2", "cv", "métricas", "req", 2), f("v1", "cv", "baseline", "res", 2), f("cv", "lb", "rollback", "bad", 1)],
        metrics: [m("Erros 5xx", "acima do baseline", "bad"), m("Ação", "rollback automático", "ok"), m("Usuários afetados", "só o canário", "ok")],
      },
    },
    {
      title: "Feature flags: deploy não é release",
      short: "Feature flags",
      tag: "resumo",
      body: [
        "<b>Deploy</b> é colocar o código em produção. <b>Release</b> é ligá-lo para os usuários. Com <b>feature flags</b>, a funcionalidade nova chega desligada, e é ligada para 1%, depois para um grupo, depois para todos, sem novo deploy. Desligar é um clique.",
        "O resumo: canário para a infraestrutura, verificação contínua para as métricas, aprovação para a janela e flags para a funcionalidade. Camadas diferentes, o mesmo objetivo: limitar o dano de uma mudança ruim.",
      ],
      idea: "Canário protege o deploy; a flag protege a release; as métricas decidem as duas.",
      scene: {
        nodes: { ap: { badge: "janela" }, lb: null, v1: null, v2: { badge: "flag: desligada" }, cv: { badge: "métricas" } },
        flows: [line("v2", "cv"), line("cv", "ap")],
        metrics: [m("Deploy", "sem expor", "ok"), m("Release", "gradual por flag", "ok"), m("Desligar", "um clique", "ok")],
      },
    },
  ],
};
