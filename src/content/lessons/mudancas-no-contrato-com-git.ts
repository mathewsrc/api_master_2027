import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const mudancasNoContratoComGit: Lesson = {
  slug: "mudancas-no-contrato-com-git",
  module: "dominio",
  title: "Mudanças no contrato: Git, pull requests e CI",
  summary: "Trate o OpenAPI como código: uma fonte da verdade, mudanças por pull request, revisão de quem consome e checagens automáticas no CI.",
  level: "Intermediário",
  minutes: 11,
  keywords: ["git", "pull request", "ci", "spectral", "oasdiff", "breaking change", "codeowners", "fonte da verdade", "changelog", "revisão", "contrato"],
  learn: [
    "Fonte única da verdade para o contrato",
    "Propor uma mudança por pull request",
    "Revisão por quem consome e por segurança",
    "Lint e detecção de breaking changes no CI",
    "Comparar versões e avisar os consumidores",
  ],
  baseNodes: [
    { id: "dev", kind: "user", label: "Quem propõe", x: 110, y: 120 },
    { id: "pr", kind: "doc", label: "Pull request", x: 400, y: 120 },
    { id: "review", kind: "shield", label: "Revisão", x: 690, y: 120 },
    { id: "cons", kind: "client", label: "Consumidores", x: 110, y: 320 },
    { id: "ci", kind: "monitor", label: "CI do contrato", x: 400, y: 320 },
    { id: "main", kind: "doc", label: "main (verdade)", x: 690, y: 320 },
  ],
  steps: [
    {
      title: "Mudança por conversa solta",
      short: "Problema",
      tag: "problema",
      body: [
        "Sem processo, a mudança no contrato acontece em chats e reuniões. Cada time guarda a sua versão do arquivo, e ninguém sabe qual vale. Quem consome descobre a mudança quando a integração quebra.",
      ],
      scene: {
        nodes: { pr: null, review: null, ci: null, main: null, dev: { tone: "warn", badge: "versão própria" }, cons: { tone: "bad", badge: "quebrou" } },
        flows: [f("dev", "cons", "“mudei um campo”", "bad", 1)],
        metrics: [m("Fonte da verdade", "nenhuma", "bad"), m("Surpresas", "na integração", "bad")],
      },
    },
    {
      title: "Uma fonte da verdade",
      short: "Fonte única",
      tag: "ideia",
      body: [
        "O OpenAPI mora em <b>um repositório</b>, e só existe um arquivo que vale. Defina responsáveis pelo arquivo (por exemplo, com <code>CODEOWNERS</code>) para toda mudança chamar a atenção de quem precisa.",
        "Se o contrato fica junto do código da API ou num repositório próprio é uma escolha de organização. O que importa é que seja único e versionado.",
      ],
      scene: {
        nodes: { pr: null, review: null, ci: null, dev: null },
        flows: [f("main", "cons", "todos leem daqui", "ok", 2)],
        metrics: [m("Repositório", "um só", "ok"), m("Responsáveis", "CODEOWNERS", "info")],
      },
    },
    {
      title: "Propor por pull request",
      short: "Propor",
      tag: "solução",
      body: [
        "Quem precisa de uma mudança abre um <b>pull request</b> no contrato, e não uma conversa solta. A descrição explica o <b>porquê</b>: que necessidade ou história de usuário motiva a operação nova.",
        "O PR mostra exatamente o que muda (o diff) e fica registrado. Um frontend que descobre uma operação faltante propõe <code>DELETE /jobs/{id}</code> já escrito, com exemplos.",
      ],
      scene: {
        nodes: { ci: null, cons: null, main: { tone: "dim" } },
        flows: [f("dev", "pr", "propõe + porquê", "req", 2), f("pr", "review", "pede revisão", "req", 1)],
        metrics: [m("Proposta", "visível e rastreável", "ok"), m("Contexto", "na descrição do PR", "info")],
      },
    },
    {
      title: "Quem revisa",
      short: "Revisão",
      tag: "ideia",
      body: [
        "A revisão reúne os três interessados: <b>quem consome</b> (isso atende a necessidade?), <b>quem implementa</b> (dá para construir?) e <b>segurança</b> (autenticação, autorização e dados expostos).",
        "Aprovar o contrato antes do código é a parte barata do trabalho. Um comentário no PR custa minutos, e uma API publicada com falha custa uma sprint de correção.",
      ],
      scene: {
        nodes: { ci: null, main: { tone: "dim" } },
        flows: [f("review", "pr", "comentários", "ok", 1), f("cons", "pr", "atende o caso?", "req", 1)],
        metrics: [m("Revisores", "consumo, backend, segurança", "info"), m("Aprovação", "antes do código", "ok")],
      },
    },
    {
      title: "O CI como guarda",
      short: "CI",
      tag: "solução",
      body: [
        "O CI roda sozinho a cada PR: <b>lint do contrato</b> (por exemplo, com o Spectral, aplicando as regras da casa), <b>detecção de breaking changes</b> comparando com a versão da <code>main</code> (ferramentas como o oasdiff) e a geração de uma prévia da documentação.",
        "Se o diff mostra uma quebra de compatibilidade, o PR não passa sem uma decisão consciente: nova versão, período de depreciação ou correção.",
      ],
      scene: {
        nodes: { dev: null, cons: null, review: null },
        flows: [f("pr", "ci", "lint + diff", "ok", 2), f("ci", "main", "só passa se estiver ok", "ok", 1)],
        metrics: [m("Lint", "regras da organização", "ok"), m("Breaking change", "bloqueia o merge", "ok")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "<b>Um repositório</b> → <b>pull request com o porquê</b> → <b>revisão de quem consome</b> → <b>CI que lê o diff</b> → <b>merge</b>. Ao publicar, gere o changelog e avise os consumidores do que mudou.",
        "Comparar a versão atual com uma anterior responde à pergunta mais comum de quem integra: “o que mudou desde a última vez?”.",
      ],
      idea: "Contrato bom é contrato revisado, versionado e testado, como qualquer código.",
      scene: {
        flows: [line("dev", "pr"), line("pr", "review"), line("pr", "ci"), line("ci", "main"), line("main", "cons")],
        metrics: [m("Verdade", "main", "ok"), m("Mudança", "por PR", "ok"), m("Aviso", "changelog", "info")],
      },
    },
  ],
};
