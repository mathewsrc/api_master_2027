import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const owaspApiTop10: Lesson = {
  slug: "owasp-api-top-10",
  module: "seguranca",
  title: "OWASP API Security Top 10",
  summary: "Um mapa dos dez riscos mais comuns em APIs, agrupados pelo tipo de falha.",
  level: "Intermediário",
  minutes: 12,
  keywords: ["owasp", "api security", "bola", "ssrf", "mass assignment", "inventário", "misconfiguration", "consumo de recursos", "autenticação quebrada"],
  learn: [
    "Por que APIs têm uma lista própria de riscos",
    "Falhas de autorização (API1, API3, API5)",
    "Autenticação e consumo de recursos (API2, API4, API6)",
    "SSRF e consumo inseguro de APIs (API7, API10)",
    "Configuração e inventário (API8, API9)",
  ],
  baseNodes: [
    { id: "atk", kind: "attacker", label: "Atacante", x: 90, y: 220, tone: "bad" },
    { id: "api", kind: "gateway", label: "API", x: 360, y: 220 },
    { id: "db", kind: "db", label: "Dados", x: 650, y: 100 },
    { id: "meta", kind: "service", label: "Metadados da nuvem", x: 650, y: 340 },
  ],
  steps: [
    {
      title: "Por que uma lista própria para APIs",
      short: "O mapa",
      tag: "ideia",
      body: [
        "APIs expõem a lógica e os dados <b>diretamente</b>, em formato fácil de automatizar. A lista OWASP API Security Top 10 (edição 2023) reúne os riscos mais frequentes. Cada item tem um código, de API1 a API10.",
        "Aqui agrupamos por tema para você lembrar com mais facilidade. A folha de consulta completa está em Cheatsheets.",
      ],
      scene: {
        nodes: { meta: null },
        flows: [f("atk", "api", "chamadas automatizadas", "bad", 2), f("api", "db", undefined, "req", 1)],
        metrics: [m("Edição", "2023", "info"), m("Itens", "10", "info"), m("Mais comum", "API1 · BOLA", "bad")],
      },
    },
    {
      title: "Autorização: objeto, propriedade e função",
      short: "Autorização",
      tag: "ideia",
      body: [
        "<b>API1 BOLA:</b> ler objetos de outros trocando o id. <b>API3 BOPLA:</b> a API devolve ou aceita <i>propriedades</i> demais, como retornar <code>senhaHash</code> ou aceitar <code>{\"role\":\"admin\"}</code> num PUT (<i>mass assignment</i>). <b>API5 BFLA:</b> funções administrativas acessíveis a quem não deveria.",
        "Defesas: checagem por objeto, <b>listas explícitas</b> de campos que entram e saem (DTOs) e papéis exigidos por rota.",
      ],
      scene: {
        nodes: { meta: null, api: { tone: "warn", badge: "aceita campos demais" } },
        flows: [f("atk", "api", "PUT /perfil {role:admin}", "bad", 2), f("api", "db", "grava tudo", "bad", 1)],
        metrics: [m("Campos aceitos", "todos", "bad"), m("Correção", "allowlist de campos", "ok")],
      },
    },
    {
      title: "Autenticação e abuso de recursos",
      short: "Auth e abuso",
      tag: "ideia",
      body: [
        "<b>API2 Autenticação quebrada:</b> senhas fracas sem limite de tentativas, tokens que não expiram, JWT mal validado. <b>API4 Consumo irrestrito:</b> sem rate limit, sem limite de tamanho de página ou de upload.",
        "<b>API6 Fluxos de negócio sensíveis:</b> mesmo uma API correta pode ser abusada em escala, por exemplo bots comprando todos os ingressos ou criando milhares de contas.",
      ],
      watch: "Defesas: MFA, limites por cliente, tamanho máximo em tudo, detecção de automação nos fluxos sensíveis.",
      scene: {
        nodes: { meta: null, api: { tone: "warn", load: 95 } },
        flows: [f("atk", "api", "10.000 logins/min", "bad", 4), f("api", "db", undefined, "bad", 2)],
        metrics: [m("Tentativas por minuto", "10.000", "bad"), m("Limite", "nenhum", "bad"), m("Correção", "rate limit + MFA", "ok")],
      },
    },
    {
      title: "SSRF: a API como ponte",
      short: "SSRF",
      tag: "caso",
      body: [
        "A API aceita uma URL do usuário para buscar uma imagem. O atacante envia <code>http://169.254.169.254/…</code>, o endereço dos metadados da nuvem. A API, que está dentro da rede, o acessa e devolve credenciais temporárias. É <b>SSRF</b> (API7).",
        "Defesas: allowlist de destinos, bloquear IPs internos e de link-local, não seguir redirects às cegas e exigir versões protegidas dos metadados (por exemplo IMDSv2).",
      ],
      watch: "Qualquer funcionalidade que \"busca uma URL\" é suspeita de SSRF.",
      scene: {
        nodes: { api: { tone: "bad", badge: "busca qualquer URL" }, meta: { tone: "bad" } },
        flows: [f("atk", "api", "?url=http://169.254.169.254/", "bad", 2), f("api", "meta", "busca", "bad", 2), f("meta", "atk", "credenciais", "bad", 1)],
        metrics: [m("Destino", "rede interna", "bad"), m("Vazou", "credenciais temporárias", "bad")],
      },
    },
    {
      title: "Configuração e inventário",
      short: "Configuração",
      tag: "ideia",
      body: [
        "<b>API8 Misconfiguration:</b> CORS aberto para qualquer origem com credenciais, modo debug em produção, mensagens de erro detalhadas, headers de segurança ausentes, TLS fraco.",
        "<b>API9 Inventário:</b> versões antigas, ambientes de teste e endpoints esquecidos continuam no ar sem dono, sem rate limit e com falhas já corrigidas na versão nova. Você não protege o que não sabe que existe.",
      ],
      idea: "Mantenha um catálogo vivo de APIs com dono, versão e ambiente.",
      scene: {
        nodes: { meta: null, api: { tone: "warn", badge: "v1 esquecida · debug on" } },
        flows: [f("atk", "api", "GET /v1/usuarios", "bad", 2), f("api", "atk", "stack trace", "bad", 1)],
        metrics: [m("Versões no ar", "3 (esperadas: 1)", "bad"), m("Debug", "ligado", "bad")],
      },
    },
    {
      title: "Consumir APIs de terceiros",
      short: "Terceiros",
      tag: "ideia",
      body: [
        "<b>API10 Consumo inseguro:</b> sua API confia cegamente nos dados de um parceiro. Se o parceiro for comprometido, ou devolver algo inesperado, o problema entra no seu sistema.",
        "Trate respostas de terceiros como <b>entrada não confiável</b>: valide schema e tamanho, use timeouts, limite redirects e não repasse dados sem sanitizar.",
      ],
      scene: {
        nodes: { meta: { label: "API de parceiro", kind: "service", tone: "warn" }, atk: { label: "Parceiro comprometido" } },
        flows: [f("meta", "api", "resposta inesperada", "low", 2), f("api", "db", "grava sem validar", "bad", 1)],
        metrics: [m("Validação do schema", "ausente", "bad"), m("Timeout", "ausente", "bad")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Dez riscos, quatro hábitos: <b>autorize por objeto, propriedade e função</b>; <b>limite tudo</b> (tentativas, tamanho, taxa); <b>valide toda entrada</b>, inclusive de parceiros; e <b>saiba o que você expõe</b> (inventário e configuração).",
        "Use a lista como checklist de revisão de design e de pull requests.",
      ],
      idea: "Segurança de API é, quase sempre, regra de negócio e disciplina de processo.",
      scene: {
        nodes: { meta: null },
        flows: [line("atk", "api", "bad"), line("api", "db")],
        metrics: [m("Autorizar", "API1, 3, 5", "ok"), m("Limitar", "API2, 4, 6", "ok"), m("Validar", "API7, 10", "ok"), m("Inventariar", "API8, 9", "ok")],
      },
    },
  ],
};
