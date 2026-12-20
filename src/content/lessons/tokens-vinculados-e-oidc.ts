import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const tokensVinculadosEOidc: Lesson = {
  slug: "tokens-vinculados-e-oidc",
  module: "segdesign",
  title: "Tokens vinculados, OIDC e RBAC",
  summary: "O que acontece quando um token vaza: mTLS e DPoP ligam o token a quem o recebeu, e o OIDC e o RBAC organizam identidade e papéis.",
  level: "Avançado",
  minutes: 13,
  keywords: ["dpop", "mtls", "sender-constrained", "oidc", "openid connect", "id token", "rbac", "fapi", "cnf", "bearer", "token roubado"],
  learn: [
    "O problema do bearer token: quem o tem, o usa",
    "Tokens vinculados ao remetente (sender-constrained)",
    "mTLS e tokens ligados ao certificado",
    "DPoP: prova de posse com uma chave do cliente",
    "OpenID Connect para identidade e RBAC para papéis",
  ],
  baseNodes: [
    { id: "app", kind: "client", label: "App legítimo", x: 100, y: 110 },
    { id: "atk", kind: "attacker", label: "Atacante", x: 100, y: 330 },
    { id: "api", kind: "server", label: "API", x: 390, y: 220 },
    { id: "as", kind: "auth", label: "Servidor de autorização", x: 680, y: 110 },
    { id: "key", kind: "key", label: "Token", x: 390, y: 350 },
  ],
  steps: [
    {
      title: "Token roubado, acesso roubado",
      short: "Bearer",
      tag: "problema",
      body: [
        "Um <b>bearer token</b> funciona como dinheiro vivo: quem o apresenta é tratado como o dono. Se vazar (por log, proxy, malware, extensão de navegador), o atacante o usa exatamente como o app legítimo.",
        "Tokens de vida curta reduzem o dano, mas não o eliminam. A pergunta é: como garantir que o token só funciona nas mãos de <b>quem o recebeu</b>?",
      ],
      scene: {
        nodes: { as: null, key: null },
        flows: [f("app", "api", "Bearer eyJ…", "ok", 1), f("atk", "api", "o mesmo Bearer eyJ…", "bad", 2), f("api", "atk", "200 · dados da vítima", "bad", 1)],
        metrics: [m("Prova de quem é", "apenas o token", "bad"), m("Token copiado", "funciona", "bad")],
      },
    },
    {
      title: "Tokens vinculados ao remetente",
      short: "Vinculados",
      tag: "ideia",
      body: [
        "Um <b>sender-constrained token</b> é amarrado ao seu dono legítimo. O OAuth 2.1 descreve dois métodos: <b>mTLS</b> e <b>prova de posse (DPoP)</b>. Nos dois, além do token, o cliente prova que possui uma <b>chave privada</b>, e a API confere se o token está ligado àquela chave.",
        "Se o atacante copiar o token, falta a chave. O token sozinho deixa de valer.",
      ],
      idea: "O token diz quem você é. A prova de posse diz que é você mesmo quem o está usando.",
      scene: {
        nodes: { as: null, key: { badge: "ligado a uma chave" } },
        flows: [f("app", "api", "token + prova", "ok", 1), f("atk", "api", "só o token", "bad", 2), f("api", "atk", "401 sem prova", "bad", 1)],
        metrics: [m("Token", "vinculado", "ok"), m("Copiou o token", "sem a chave", "ok"), m("Resultado", "recusado", "ok")],
      },
    },
    {
      title: "mTLS: token ligado ao certificado",
      short: "mTLS",
      tag: "ideia",
      body: [
        "No TLS comum, só o servidor apresenta certificado. No <b>mTLS</b>, o cliente também apresenta um. O servidor de autorização emite o access token <b>ligado ao certificado</b> do cliente (um hash do certificado vai dentro do token).",
        "A API recebe o token, confere o certificado usado na conexão e compara com o hash. É forte e comum em integrações máquina a máquina e no setor financeiro, mas exige uma infraestrutura de certificados.",
      ],
      scene: {
        nodes: { atk: null, key: { badge: "hash do certificado" }, as: { badge: "emite o token" }, app: { badge: "certificado cliente" } },
        flows: [f("app", "as", "pede token (mTLS)", "req", 1), f("as", "app", "token ligado", "res", 1), f("app", "api", "mTLS + token", "ok", 2)],
        metrics: [m("Prova de posse", "certificado do cliente", "ok"), m("Custo", "gerir certificados", "warn"), m("Uso típico", "B2B e financeiro", "info")],
      },
    },
    {
      title: "DPoP: prova a cada requisição",
      short: "DPoP",
      tag: "ideia",
      body: [
        "No <b>DPoP</b> (RFC 9449), o cliente gera um par de chaves e, a cada requisição, envia um <b>token DPoP</b> assinado com a chave privada, no header <code>DPoP</code>. O access token fica ligado ao hash da chave pública do cliente.",
        "A API valida a assinatura, o método e a URL citados no token DPoP e o vínculo com o access token. É mais leve que mTLS para apps web e mobile, pois não depende de certificados de cliente na rede.",
      ],
      watch: "A chave privada precisa ficar protegida no cliente. Se ela vazar junto com o token, a proteção cai.",
      scene: {
        nodes: { atk: null, key: { badge: "ligado à chave pública" } },
        flows: [f("app", "as", "pede token + chave pública", "req", 1), f("as", "app", "token ligado", "res", 1), f("app", "api", "token + DPoP assinado", "ok", 2)],
        metrics: [m("Header", "DPoP", "info"), m("Assinado com", "chave do cliente", "ok"), m("Por requisição", "nova prova", "ok")],
      },
    },
    {
      title: "OpenID Connect",
      short: "OIDC",
      tag: "ideia",
      body: [
        "O OAuth 2.0 fala de <b>autorização</b> (o que o app pode fazer). O <b>OpenID Connect</b> acrescenta <b>autenticação</b>: um <b>ID token</b> (JWT) que diz quem é o usuário, além de endpoints padrão (descoberta, JWKS, userinfo).",
        "Use o ID token para identificar o usuário no app e o <b>access token</b> para chamar a API. Valide emissor, audiência, assinatura e expiração e prefira o access token para as decisões de acesso na API, pois o ID token não é feito para isso.",
      ],
      scene: {
        nodes: { atk: null, key: null, as: { label: "Provedor OIDC", badge: "ID token + access token" } },
        flows: [f("app", "as", "login", "req", 1), f("as", "app", "ID token + access token", "res", 2), f("app", "api", "access token", "ok", 1)],
        metrics: [m("ID token", "quem é o usuário", "info"), m("Access token", "o que pode fazer", "info"), m("Valide", "iss · aud · exp", "ok")],
      },
    },
    {
      title: "Resumo: RBAC",
      short: "RBAC",
      tag: "resumo",
      body: [
        "<b>RBAC</b> (controle de acesso por papéis) define o que cada papel pode fazer: <code>paciente</code>, <code>médico</code>, <code>admin</code>. O papel vem como claim do token e a API o confere em <b>cada operação</b>, com negar por padrão.",
        "Em resumo: token de vida curta, <b>vinculado ao remetente</b> quando o risco justificar (APIs financeiras e de alto valor), identidade via OIDC e papéis verificados no servidor. Para o setor financeiro, o perfil <b>FAPI 2.0</b> reúne esses controles.",
      ],
      idea: "Quanto maior o valor protegido, mais amarrado deve ser o token.",
      scene: {
        nodes: { atk: null, key: { badge: "papel: médico" }, as: { label: "Servidor de autorização" } },
        flows: [line("app", "as"), line("app", "api"), line("as", "key")],
        metrics: [m("Token", "curto e vinculado", "ok"), m("Identidade", "OIDC", "ok"), m("Papel", "RBAC no servidor", "ok")],
      },
    },
  ],
};
