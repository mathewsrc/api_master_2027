import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const githubActionsOidcAws: Lesson = {
  slug: "github-actions-oidc-aws",
  module: "cicd",
  title: "Deploy na AWS sem chaves: OIDC do GitHub Actions",
  summary: "Trocar chaves de acesso de longa duração por credenciais temporárias, com uma trust policy que limita repositório, branch e environment.",
  level: "Avançado",
  minutes: 12,
  keywords: ["oidc", "github actions", "aws", "iam", "sts", "assumerolewithwebidentity", "trust policy", "sub", "aud", "role-to-assume", "id-token", "credenciais temporárias", "federação"],
  learn: [
    "Por que chaves de acesso em secrets são um risco",
    "O fluxo OIDC entre GitHub e AWS",
    "Trust policy: aud, sub e o que cada condição protege",
    "Workflow com id-token: write e role-to-assume",
    "Um papel por ambiente com permissões mínimas",
  ],
  baseNodes: [
    { id: "wf", kind: "bot", label: "Workflow", x: 100, y: 120 },
    { id: "gh", kind: "auth", label: "Emissor OIDC do GitHub", x: 390, y: 60 },
    { id: "sts", kind: "key", label: "AWS STS", x: 680, y: 120 },
    { id: "role", kind: "shield", label: "Papel IAM do deploy", x: 680, y: 330 },
    { id: "secret", kind: "key", label: "Chave em secret", x: 100, y: 330 },
    { id: "api", kind: "gateway", label: "API Gateway", x: 390, y: 330 },
  ],
  steps: [
    {
      title: "A chave que nunca expira",
      short: "Problema",
      tag: "problema",
      body: [
        "Para publicar na AWS, a equipe criou um usuário IAM e colocou a <code>AWS_ACCESS_KEY_ID</code> e a <code>AWS_SECRET_ACCESS_KEY</code> nos secrets. A chave não expira, ninguém lembra de rotacioná-la, e qualquer workflow com acesso ao secret a usa.",
        "Se vazar por um log, um fork ou uma action maliciosa, o atacante terá acesso com a mesma força do pipeline, por tempo indeterminado.",
      ],
      watch: "Chave de longa duração em secret é uma credencial roubável que vale por anos.",
      scene: {
        nodes: { gh: null, sts: null, role: null, secret: { tone: "warn", badge: "nunca expira" } },
        flows: [f("secret", "wf", "lida pelo workflow", "bad", 2), f("wf", "api", "deploy com chave fixa", "bad", 2)],
        metrics: [m("Validade", "indefinida", "bad"), m("Rotação", "ninguém faz", "warn"), m("Se vazar", "acesso total ao deploy", "bad")],
      },
    },
    {
      title: "O fluxo OIDC",
      short: "Fluxo OIDC",
      tag: "ideia",
      body: [
        "Em cada execução, o GitHub emite um <b>token OIDC</b> assinado para o job, com claims como o repositório, a branch e o environment. O workflow o apresenta ao <b>AWS STS</b> (<code>AssumeRoleWithWebIdentity</code>), que o valida com o provedor de identidade cadastrado e devolve <b>credenciais temporárias</b> do papel.",
        "As credenciais duram cerca de uma hora e só existem naquele job. Não há nenhum segredo guardado, só uma relação de confiança configurada na AWS.",
      ],
      idea: "O job prova quem é com um token assinado e recebe credenciais que expiram sozinhas.",
      scene: {
        nodes: { secret: null, wf: { badge: "id-token: write" } },
        flows: [f("wf", "gh", "pede o token", "req", 1), f("wf", "sts", "AssumeRoleWithWebIdentity", "req", 1), f("sts", "role", "credenciais temporárias", "ok", 2), f("role", "api", "deploy", "ok", 2)],
        metrics: [m("Segredo guardado", "nenhum", "ok"), m("Validade", "cerca de 1 h", "ok"), m("Prova de identidade", "token assinado", "info")],
      },
    },
    {
      title: "A trust policy",
      short: "Trust policy",
      tag: "ideia",
      body: [
        "O papel IAM tem uma <b>trust policy</b> com o principal federado <code>token.actions.githubusercontent.com</code> e duas condições: <code>aud</code> igual a <code>sts.amazonaws.com</code> e <code>sub</code> igual a algo como <code>repo:org/api:environment:producao</code>.",
        "O <code>sub</code> é o que importa. Se ele for <code>repo:org/*</code>, <b>qualquer repositório da organização</b> assume o papel. Fixe o repositório e, melhor ainda, o environment ou a branch.",
      ],
      watch: "Trust policy sem a condição de sub deixa qualquer repositório do GitHub assumir o seu papel.",
      scene: {
        nodes: { secret: null, wf: null, role: { badge: "sub: repo:org/api:environment:producao" } },
        flows: [f("sts", "role", "confere aud e sub", "ok", 1)],
        metrics: [m("aud", "sts.amazonaws.com", "info"), m("sub", "repositório + environment", "ok"), m("Curinga no sub", "evitar", "bad")],
      },
    },
    {
      title: "O workflow",
      short: "Workflow",
      tag: "solução",
      body: [
        "No workflow, declare <code>permissions: id-token: write</code> (para pedir o token) e <code>contents: read</code>. Depois use a action oficial <code>aws-actions/configure-aws-credentials</code> com <code>role-to-assume</code> e a região.",
        "Declarar o <code>environment: producao</code> no job é o que coloca esse valor no <code>sub</code> e aciona a aprovação. Os passos seguintes (<code>aws cloudformation deploy</code>, <code>terraform apply</code>) usam as credenciais temporárias sem nada mais.",
      ],
      idea: "id-token: write, role-to-assume e environment no job, e mais nada.",
      scene: {
        nodes: { secret: null, role: null, wf: { badge: "environment: producao" }, gh: { badge: "sub inclui o environment" } },
        flows: [f("wf", "sts", "role-to-assume", "ok", 2), f("sts", "api", "credenciais no job", "ok", 2)],
        metrics: [m("permissions", "id-token: write", "info"), m("Action", "configure-aws-credentials", "info"), m("Segredos", "zero", "ok")],
      },
    },
    {
      title: "Um papel por ambiente",
      short: "Papéis",
      tag: "solução",
      body: [
        "Crie <b>um papel por ambiente</b>: o de homologação confia na branch <code>main</code> e no environment de homologação, e o de produção só no environment <code>producao</code> (com aprovação). Cada papel tem as permissões mínimas: criar o deployment na API e atualizar as funções deste serviço, e nada de <code>*</code>.",
        "Assim, mesmo se um pull request alterar o workflow, ele não consegue assumir o papel de produção, porque o <code>sub</code> não casa. O blast radius de um incidente fica contido.",
      ],
      idea: "Papel de produção só para o environment de produção, e permissões só do serviço.",
      scene: {
        nodes: { secret: null, gh: null, role: { badge: "permissões mínimas" }, wf: { badge: "PR: não casa o sub" } },
        flows: [f("wf", "sts", "de um PR", "bad", 1), f("sts", "role", "recusado", "low", 1)],
        metrics: [m("Papéis", "um por ambiente", "ok"), m("PR em produção", "recusado", "ok"), m("Permissões", "só deste serviço", "ok")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Sem chaves: OIDC, credenciais temporárias, trust policy com <code>aud</code> e <code>sub</code> restritos, papel por ambiente e permissões mínimas. O que sobra a revisar é o código do workflow, que passa por pull request.",
        "O mesmo princípio vale para o Google Cloud e o Azure: federação de identidade da carga de trabalho em vez de chave estática.",
      ],
      idea: "Identidade federada no lugar de segredo estático, com a confiança restrita ao mínimo.",
      scene: {
        nodes: { secret: null, wf: { badge: "OIDC" }, gh: { badge: "token assinado" }, sts: { badge: "temporário" }, role: { badge: "mínimo" }, api: { badge: "deploy" } },
        flows: [line("wf", "gh"), line("wf", "sts"), line("sts", "role"), line("role", "api")],
        metrics: [m("Chaves", "0", "ok"), m("Escopo", "repo + environment", "ok"), m("Validade", "curta", "ok")],
      },
    },
  ],
};
