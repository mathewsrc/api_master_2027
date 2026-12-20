import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const kongEmProducao: Lesson = {
  slug: "kong-em-producao",
  module: "kong",
  title: "Kong em produção: decK, DB-less e hybrid",
  summary: "Configuração como código, os modos de implantação do Kong e como rodar o gateway em vários ambientes.",
  level: "Avançado",
  minutes: 12,
  keywords: ["kong", "deck", "db-less", "hybrid", "control plane", "data plane", "konnect", "kubernetes", "ingress", "gitops"],
  learn: [
    "Por que não configurar o gateway na mão",
    "decK e configuração declarativa em Git",
    "Modos tradicional, DB-less e hybrid",
    "Control plane e data plane",
    "Konnect e Kubernetes",
  ],
  baseNodes: [
    { id: "git", kind: "doc", label: "Git + CI", x: 100, y: 220 },
    { id: "cp", kind: "gateway", label: "Control Plane", x: 390, y: 90 },
    { id: "db", kind: "db", label: "Banco", x: 680, y: 90 },
    { id: "dp1", kind: "gateway", label: "Data Plane A", x: 390, y: 350 },
    { id: "dp2", kind: "gateway", label: "Data Plane B", x: 680, y: 350 },
  ],
  steps: [
    {
      title: "Configuração na mão",
      short: "Problema",
      tag: "problema",
      body: [
        "Alguém ajustou uma rota direto na Admin API de produção numa sexta à noite. Ninguém registrou, homologação não tem a mudança e, na segunda, ninguém sabe por que o ambiente se comporta diferente.",
        "Configuração mexida à mão gera <b>drift</b> entre ambientes, não passa por revisão e não tem como desfazer com segurança.",
      ],
      scene: {
        nodes: { cp: { label: "Kong prod", badge: "mudado na mão" }, db: null, dp1: null, dp2: null },
        flows: [f("git", "cp", "curl na Admin API", "bad", 2)],
        metrics: [m("Revisão", "nenhuma", "bad"), m("Histórico", "nenhum", "bad"), m("Drift entre ambientes", "sim", "warn")],
      },
    },
    {
      title: "decK: configuração declarativa",
      short: "decK",
      tag: "solução",
      body: [
        "O <b>decK</b> descreve services, routes, plugins e consumers num arquivo YAML (<code>kong.yaml</code>) versionado no Git. Os comandos <code>deck gateway diff</code> e <code>deck gateway sync</code> mostram e aplicam a diferença entre o arquivo e o gateway.",
        "O fluxo vira o de código: pull request, revisão, CI que valida e depois o sync. O Git é a <b>fonte da verdade</b> e o histórico de quem mudou o quê.",
      ],
      idea: "Se não está no Git, não existe. A produção só recebe o que foi revisado.",
      scene: {
        nodes: { cp: { label: "Kong", badge: "deck gateway sync" }, db: null, dp1: null, dp2: null },
        flows: [f("git", "cp", "kong.yaml", "ok", 2)],
        metrics: [m("Revisão", "pull request", "ok"), m("Histórico", "git log", "ok"), m("Rollback", "git revert + sync", "ok")],
      },
    },
    {
      title: "Tradicional e DB-less",
      short: "Modos",
      tag: "ideia",
      body: [
        "No modo <b>tradicional</b>, cada nó fala com um banco (PostgreSQL), que guarda a configuração. É necessário para plugins que dependem do banco, como o rate limiting com política <code>cluster</code> e o OAuth2.",
        "No modo <b>DB-less</b>, a configuração vem de um arquivo declarativo carregado na memória e a Admin API é somente leitura. Não há banco para operar, e combina com CI/CD e Git. A limitação é não suportar plugins que gravam no banco.",
      ],
      watch: "Escolher o modo muda quais plugins funcionam. Decida antes de desenhar as regras.",
      scene: {
        nodes: { cp: { label: "Kong", badge: "DB-less · YAML" }, db: { badge: "só no tradicional" }, dp1: null, dp2: null },
        flows: [f("git", "cp", "arquivo declarativo", "ok", 1), line("cp", "db", "low")],
        metrics: [m("Tradicional", "banco + Admin API", "info"), m("DB-less", "arquivo na memória", "info"), m("Admin API", "somente leitura no DB-less", "warn")],
      },
    },
    {
      title: "Hybrid: control plane e data plane",
      short: "Hybrid",
      tag: "ideia",
      body: [
        "No modo <b>hybrid</b>, o <b>control plane</b> guarda a configuração e é o único que fala com o banco. Ele envia a configuração aos <b>data planes</b>, que atendem o tráfego e podem ficar em várias regiões ou nuvens.",
        "Se o control plane cair, os data planes <b>continuam funcionando</b> com a última configuração conhecida. E um data plane comprometido não tem acesso ao banco.",
      ],
      idea: "Quem configura fica separado de quem atende o tráfego.",
      scene: {
        nodes: { git: { badge: "decK" }, cp: { badge: "configura" }, db: { badge: "só o CP acessa" } },
        flows: [f("git", "cp", "sync", "ok", 1), line("cp", "db"), f("cp", "dp1", "configuração", "ok", 2), f("cp", "dp2", "configuração", "ok", 2)],
        metrics: [m("Banco", "só no control plane", "ok"), m("CP fora do ar", "DPs seguem", "ok"), m("rate-limiting cluster", "não suportado", "warn")],
      },
    },
    {
      title: "Konnect e Kubernetes",
      short: "Konnect, K8s",
      tag: "ideia",
      body: [
        "O <b>Kong Konnect</b> é o control plane gerenciado pela Kong: você roda os data planes (na sua infraestrutura ou em ambientes gerenciados) e a plataforma cuida da configuração, do catálogo e da análise.",
        "No <b>Kubernetes</b>, o Kong Ingress Controller lê recursos como Ingress e Gateway API (HTTPRoute) e os converte em configuração do Kong. Os plugins viram recursos <code>KongPlugin</code> aplicados por anotação.",
      ],
      scene: {
        nodes: { git: { label: "Manifests", badge: "GitOps" }, cp: { label: "Konnect / CP", badge: "gerenciado" }, db: null },
        flows: [f("git", "cp", "Gateway API", "ok", 1), f("cp", "dp1", "config", "ok", 1), f("cp", "dp2", "config", "ok", 1)],
        metrics: [m("Ingress Controller", "traduz recursos K8s", "info"), m("Plugins", "KongPlugin", "info"), m("Operação do CP", "menos trabalho", "ok")],
      },
    },
    {
      title: "Resumo: como escolher",
      short: "Resumo",
      tag: "resumo",
      body: [
        "<b>Pequeno e simples:</b> DB-less com decK no CI. <b>Plugins dependentes de banco:</b> modo tradicional. <b>Várias regiões ou equipes:</b> hybrid, com control plane gerenciado (Konnect) ou próprio. <b>Kubernetes:</b> Ingress Controller e Gateway API.",
        "Em qualquer caso, a regra é a mesma: <b>configuração em Git, aplicada por pipeline</b>, com um diff revisado antes de cada mudança.",
      ],
      idea: "A forma de implantar muda. A disciplina de versionar e revisar não.",
      scene: {
        nodes: { git: { badge: "fonte da verdade" }, cp: { badge: "control plane" }, db: { badge: "banco" } },
        flows: [line("git", "cp"), line("cp", "db"), line("cp", "dp1"), line("cp", "dp2")],
        metrics: [m("Simples", "DB-less + decK", "info"), m("Escala e regiões", "hybrid", "info"), m("Sempre", "Git + CI", "ok")],
      },
    },
  ],
};
