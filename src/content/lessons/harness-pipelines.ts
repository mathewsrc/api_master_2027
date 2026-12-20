import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const harnessPipelines: Lesson = {
  slug: "harness-pipelines",
  module: "cicd",
  title: "Harness: pipelines de CI e CD",
  summary: "Como o Harness organiza stages, delegates, connectors, serviços e ambientes, e como a CI (build e testes) se liga à CD (entrega).",
  level: "Intermediário",
  minutes: 12,
  keywords: ["harness", "pipeline", "stage", "step", "delegate", "connector", "service", "environment", "infrastructure", "template", "trigger", "test intelligence", "ci", "cd", "secrets manager"],
  learn: [
    "Pipeline, stages e steps: a estrutura do YAML",
    "Delegate: o agente que roda dentro da sua rede",
    "Connectors e gerenciador de segredos",
    "Stage de CI e stage de CD: build, testes e entrega",
    "Service, Environment e Infrastructure; templates e triggers",
  ],
  baseNodes: [
    { id: "git", kind: "doc", label: "Repositório", x: 100, y: 120 },
    { id: "plat", kind: "gateway", label: "Plataforma Harness", x: 390, y: 60 },
    { id: "del", kind: "bot", label: "Delegate", x: 690, y: 120 },
    { id: "ci", kind: "server", label: "Stage de CI", x: 690, y: 330 },
    { id: "cd", kind: "server", label: "Stage de CD", x: 390, y: 330 },
    { id: "env", kind: "service", label: "Ambiente", x: 100, y: 330 },
  ],
  steps: [
    {
      title: "Pipelines que cada time monta do seu jeito",
      short: "Problema",
      tag: "problema",
      body: [
        "Cada equipe tem scripts de build e deploy próprios, com credenciais diferentes e sem trilha de auditoria comum. Para saber o que está em produção, é preciso perguntar.",
        "Uma plataforma de entrega padroniza o processo, com o controle de quem pode publicar onde e o registro de cada execução.",
      ],
      watch: "Sem um padrão, a plataforma de entrega vira mais um conjunto de scripts soltos.",
      scene: {
        nodes: { plat: null, del: null, ci: null, cd: null, env: { tone: "warn", badge: "ninguém sabe a versão" } },
        flows: [f("git", "env", "scripts próprios", "bad", 2)],
        metrics: [m("Padrão", "nenhum", "bad"), m("Auditoria", "dispersa", "warn"), m("Versão em produção", "perguntar", "warn")],
      },
    },
    {
      title: "Pipeline, stage, step",
      short: "Estrutura",
      tag: "ideia",
      body: [
        "Um <b>pipeline</b> tem <b>stages</b> (<code>type: CI</code> para build e testes, <code>type: Deployment</code> para entrega), e cada stage tem <b>steps</b> (<code>Run</code>, <code>BuildAndPushDockerRegistry</code>, <code>K8sRollingDeploy</code>...). Tudo é YAML versionável, com um editor visual opcional.",
        "O YAML tem <code>pipeline.stages[].stage.spec.execution.steps[].step</code>, cada um com <code>name</code>, <code>identifier</code>, <code>type</code> e <code>spec</code>. O <code>identifier</code> é a chave estável: não o altere sem necessidade.",
      ],
      idea: "Stages de CI e de CD em um mesmo pipeline, tudo em YAML.",
      scene: {
        nodes: { env: null, del: null, plat: { badge: "pipeline" }, ci: { badge: "type: CI" }, cd: { badge: "type: Deployment" } },
        flows: [f("git", "plat", "trigger", "req", 1), f("plat", "ci", "stage 1", "ok", 1), f("ci", "cd", "stage 2", "ok", 1)],
        metrics: [m("Stages", "CI → CD", "info"), m("Formato", "YAML", "info"), m("identifier", "estável", "warn")],
      },
    },
    {
      title: "Delegate e connectors",
      short: "Delegate",
      tag: "ideia",
      body: [
        "O <b>delegate</b> é um agente que roda dentro da sua infraestrutura (um pod no cluster, por exemplo) e executa as tarefas do pipeline. Ele abre uma conexão de saída para a plataforma, então você não precisa abrir portas de entrada na sua rede.",
        "Os <b>connectors</b> definem como acessar o Git, o registry, a nuvem e o cluster, e referenciam os segredos do <b>gerenciador de segredos</b> (Vault, AWS Secrets Manager). O pipeline cita o connector, e não a credencial.",
      ],
      watch: "O delegate tem as permissões da infraestrutura onde roda. Trate-o como um componente sensível.",
      scene: {
        nodes: { git: null, ci: null, cd: null, env: null, plat: { badge: "orquestra" }, del: { badge: "dentro da sua rede" } },
        flows: [f("del", "plat", "conexão de saída", "ok", 1), f("plat", "del", "tarefas", "res", 1)],
        metrics: [m("Portas de entrada", "nenhuma", "ok"), m("Connectors", "Git, registry, nuvem", "info"), m("Segredos", "no secrets manager", "ok")],
      },
    },
    {
      title: "CI: build e testes",
      short: "Stage de CI",
      tag: "solução",
      body: [
        "O stage de <b>CI</b> clona o código, compila, roda os testes e publica a imagem no registry. O <b>Test Intelligence</b> roda só os testes afetados pela mudança, e o <b>cache</b> de dependências e de camadas reduz o tempo.",
        "O que sai da CI é um <b>artefato imutável</b> identificado por tag ou digest. A CD vai publicar exatamente esse artefato, sem reconstruir.",
      ],
      idea: "Construa uma vez, teste, e promova o mesmo artefato por todos os ambientes.",
      scene: {
        nodes: { env: null, cd: null, del: null, ci: { badge: "build + testes + imagem" } },
        flows: [f("git", "ci", "clona", "req", 1), f("ci", "plat", "imagem v1.4.2", "ok", 1)],
        metrics: [m("Testes", "só os afetados", "ok"), m("Cache", "ligado", "ok"), m("Artefato", "imutável", "ok")],
      },
    },
    {
      title: "CD: service, environment, infrastructure",
      short: "Stage de CD",
      tag: "ideia",
      body: [
        "No stage de <b>CD</b>, você define o <b>service</b> (o que entregar: manifestos, a imagem, variáveis), o <b>environment</b> (onde: homologação, produção) e a <b>infrastructure definition</b> (o cluster ou a conta concretos). Separar os três permite reaproveitar: o mesmo serviço em vários ambientes.",
        "A <b>estratégia de deploy</b> (rolling, blue-green, canary) é escolhida no stage, e é o assunto da próxima lição.",
      ],
      idea: "O que (service), onde (environment), em qual infraestrutura, e como (estratégia).",
      scene: {
        nodes: { git: null, del: null, plat: null, ci: null, cd: { badge: "service + env + infra" }, env: { badge: "produção" } },
        flows: [f("cd", "env", "entrega a imagem v1.4.2", "ok", 2)],
        metrics: [m("Service", "o que", "info"), m("Environment", "onde", "info"), m("Estratégia", "como", "info")],
      },
    },
    {
      title: "Templates e triggers",
      short: "Templates",
      tag: "resumo",
      body: [
        "<b>Templates</b> de stage, step ou pipeline concentram o padrão (build, varredura, deploy), e os times os usam com poucos parâmetros. É o equivalente do workflow reutilizável do GitHub Actions. Os <b>triggers</b> iniciam o pipeline por webhook do Git, pelo registry ou por cron.",
        "Com os templates, a governança vira código: uma mudança no template chega a todos os pipelines, e as políticas (próxima lição do módulo OPA) podem exigir que o template seja usado.",
      ],
      idea: "O caminho pavimentado é um template; o time só preenche os parâmetros.",
      scene: {
        nodes: { del: null, env: null, git: { badge: "webhook" }, plat: { badge: "template padrão" }, ci: { badge: "do template" }, cd: { badge: "do template" } },
        flows: [line("git", "plat"), line("plat", "ci"), line("plat", "cd")],
        metrics: [m("Template", "padrão da empresa", "ok"), m("Trigger", "webhook, cron, registry", "info"), m("Mudança central", "chega a todos", "ok")],
      },
    },
  ],
};
