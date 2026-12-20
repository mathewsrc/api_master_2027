import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const githubActionsFundamentos: Lesson = {
  slug: "github-actions-fundamentos",
  module: "cicd",
  title: "GitHub Actions: workflows de API do commit ao deploy",
  summary: "Eventos, jobs, runners, cache e segurança básica de um workflow que testa e entrega uma API.",
  level: "Iniciante",
  minutes: 11,
  keywords: ["github actions", "workflow", "job", "runner", "ci", "cd", "pipeline", "matrix", "cache", "secrets", "permissions", "environment", "reusable workflow", "pull request"],
  learn: [
    "Eventos, workflows, jobs e steps",
    "Pull request como portão: testes e lint antes do merge",
    "Matrix, cache e artefatos",
    "Secrets, environments e aprovação",
    "Permissões mínimas do GITHUB_TOKEN e actions fixadas por SHA",
  ],
  baseNodes: [
    { id: "dev", kind: "user", label: "Pessoa dev", x: 100, y: 120 },
    { id: "repo", kind: "doc", label: "Repositório", x: 390, y: 120 },
    { id: "wf", kind: "bot", label: "Workflow", x: 680, y: 120 },
    { id: "runner", kind: "server", label: "Runner", x: 680, y: 330 },
    { id: "env", kind: "shield", label: "Environment prod", x: 390, y: 330 },
    { id: "api", kind: "gateway", label: "API em produção", x: 100, y: 330 },
  ],
  steps: [
    {
      title: "Deploy na mão, na sexta",
      short: "Problema",
      tag: "problema",
      body: [
        "Alguém roda os testes na própria máquina, às vezes esquece, e publica a API com um script. Cada pessoa tem uma versão de ferramentas, e o que passou na máquina de uma falha na de outra.",
        "Sem um processo automático, não há registro de quem publicou o quê, e nenhuma etapa impede um commit quebrado de ir para produção.",
      ],
      watch: "Processo que depende de memória e de máquina pessoal falha no pior dia.",
      scene: {
        nodes: { wf: null, runner: null, env: null, api: { tone: "warn", badge: "versão sem teste" } },
        flows: [f("dev", "api", "script manual", "bad", 2)],
        metrics: [m("Testes", "se lembrar", "warn"), m("Registro", "nenhum", "bad"), m("Ambiente", "a máquina de cada um", "warn")],
      },
    },
    {
      title: "Evento, workflow, job, step",
      short: "Anatomia",
      tag: "ideia",
      body: [
        "Um <b>workflow</b> é um arquivo YAML em <code>.github/workflows/</code>. O <code>on:</code> define o <b>evento</b> (<code>pull_request</code>, <code>push</code>, <code>workflow_dispatch</code>, <code>schedule</code>). Cada <b>job</b> roda em um <b>runner</b> limpo, e cada job tem <b>steps</b>.",
        "Jobs rodam em paralelo por padrão. Use <code>needs:</code> para ordenar (teste antes de publicar). Cada job começa do zero: o que um produz e o outro precisa passa por <b>artefatos</b> ou cache.",
      ],
      idea: "Evento dispara o workflow, jobs rodam em runners limpos, e needs ordena.",
      scene: {
        nodes: { env: null, api: null, wf: { badge: "on: pull_request" }, runner: { badge: "job: test" } },
        flows: [f("dev", "repo", "abre o PR", "req", 1), f("repo", "wf", "dispara", "ok", 1), f("wf", "runner", "executa os jobs", "ok", 2)],
        metrics: [m("Evento", "pull_request", "info"), m("Jobs", "paralelos", "info"), m("Ordem", "needs", "info")],
      },
    },
    {
      title: "O PR como portão",
      short: "PR portão",
      tag: "solução",
      body: [
        "No pull request, rode lint, testes e a validação do contrato. Em seguida, marque esses jobs como <b>checks obrigatórios</b> na proteção da branch: sem verde, não há merge.",
        "Use <b>matrix</b> para testar várias versões do runtime ao mesmo tempo, e <b>cache</b> das dependências para reduzir o tempo. Um CI lento é um CI que as pessoas contornam.",
      ],
      idea: "Checks obrigatórios na branch main: vermelho não entra.",
      scene: {
        nodes: { env: null, api: null, wf: { badge: "lint + test + contrato" }, runner: { badge: "matrix: node 20, 22" } },
        flows: [f("wf", "runner", "jobs em paralelo", "ok", 3), f("runner", "repo", "check verde", "ok", 1)],
        metrics: [m("Checks obrigatórios", "sim", "ok"), m("Matrix", "2 versões", "info"), m("Cache", "dependências", "ok")],
      },
    },
    {
      title: "Segredos e environments",
      short: "Segredos",
      tag: "ideia",
      body: [
        "Segredos ficam em <b>secrets</b> do repositório ou, melhor, de um <b>environment</b>. O environment <code>producao</code> pode exigir <b>aprovação</b> de revisores e limitar quais branches o usam. O job de deploy declara <code>environment: producao</code> e só roda depois da aprovação.",
        "Mas o melhor segredo é o que não existe: para a nuvem, use <b>OIDC</b> em vez de chaves de longa duração (próxima lição). E nunca imprima um segredo no log: a máscara do GitHub cobre só o valor exato.",
      ],
      watch: "Secrets do repositório ficam disponíveis a qualquer workflow que rode lá. Environment protegido restringe.",
      scene: {
        nodes: { api: null, wf: { badge: "deploy: needs test" }, env: { badge: "aprovação obrigatória" } },
        flows: [f("wf", "env", "pede aprovação", "req", 1), f("env", "runner", "libera os segredos", "ok", 1)],
        metrics: [m("Aprovação", "revisores", "ok"), m("Segredos", "do environment", "ok"), m("Chaves longas", "evitar (OIDC)", "warn")],
      },
    },
    {
      title: "Permissões mínimas e supply chain",
      short: "Supply chain",
      tag: "solução",
      body: [
        "Declare <code>permissions:</code> no workflow com o mínimo (<code>contents: read</code>) e eleve só no job que precisa. O <code>GITHUB_TOKEN</code> padrão pode ser amplo demais.",
        "As actions de terceiros são código que roda no seu pipeline. <b>Fixe pelo SHA do commit</b> (e não por tag móvel como <code>@v3</code>), deixe o Dependabot atualizar, e trate o <code>pull_request_target</code> com cuidado, porque ele roda com segredos sobre código de fork.",
      ],
      idea: "Menor permissão no token, actions fixadas por SHA e cuidado com pull_request_target.",
      scene: {
        nodes: { env: null, api: null, wf: { badge: "permissions: contents: read" }, runner: { badge: "actions por SHA" } },
        flows: [f("wf", "runner", "token mínimo", "ok", 2)],
        metrics: [m("GITHUB_TOKEN", "só leitura", "ok"), m("Actions", "fixadas por SHA", "ok"), m("pull_request_target", "só com cuidado", "warn")],
      },
    },
    {
      title: "Reaproveitar e entregar",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Com vários serviços, copiar o mesmo YAML vira dívida. Um <b>reusable workflow</b> (<code>workflow_call</code>) concentra o padrão da empresa: lint, testes, varredura de segurança e deploy, e cada repositório o chama em poucas linhas.",
        "O resumo: PR com checks obrigatórios, deploy por environment aprovado, token mínimo, actions fixadas e um workflow reutilizável para a equipe toda.",
      ],
      idea: "Um workflow reutilizável é o caminho pavimentado que todo serviço segue.",
      scene: {
        nodes: { runner: null, dev: { badge: "chama o reutilizável" }, wf: { badge: "workflow_call" }, env: { badge: "aprova" }, api: { badge: "deploy" } },
        flows: [line("dev", "repo"), line("repo", "wf"), line("wf", "env"), line("env", "api")],
        metrics: [m("Padrão", "central", "ok"), m("Aprovação", "produção", "ok"), m("Cópias de YAML", "poucas", "ok")],
      },
    },
  ],
};
