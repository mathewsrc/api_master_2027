import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const oauth2Pkce: Lesson = {
  slug: "oauth2-pkce",
  module: "seguranca",
  title: "OAuth2 e OIDC com PKCE",
  summary: "Entenda o fluxo de login passo a passo e por que o PKCE impede o roubo do código de autorização.",
  level: "Intermediário",
  minutes: 12,
  keywords: ["oauth", "oauth2", "oidc", "pkce", "authorization code", "access token", "refresh token", "scope", "state", "login"],
  learn: [
    "Por que não entregar a senha do usuário ao app",
    "O fluxo Authorization Code, passo a passo",
    "O que o PKCE acrescenta e que ataque ele bloqueia",
    "Access token, refresh token e escopos",
    "A diferença entre OAuth2 e OIDC",
  ],
  baseNodes: [
    { id: "user", kind: "user", label: "Usuário", x: 100, y: 90 },
    { id: "app", kind: "client", label: "App", x: 330, y: 270, badge: "SPA ou mobile" },
    { id: "auth", kind: "auth", label: "Servidor de auth", x: 620, y: 90 },
    { id: "api", kind: "server", label: "API de pedidos", x: 630, y: 360 },
    { id: "atk", kind: "attacker", label: "Atacante", x: 360, y: 80, tone: "bad" },
  ],
  steps: [
    {
      title: "Entregar a senha ao app?",
      short: "O problema",
      tag: "problema",
      body: [
        "Um app de terceiros quer ler seus pedidos. A forma ingênua é você dar a ele seu usuário e senha. Assim o app passa a ter <b>acesso total e permanente</b>, você não consegue revogar só ele e uma falha no app expõe a sua senha.",
        "O OAuth2 resolve isso: o app recebe uma <b>permissão limitada e revogável</b>, nunca a senha.",
      ],
      watch: "Quanto mais lugares conhecem a senha, mais chances de vazar.",
      scene: {
        nodes: { atk: null, auth: { tone: "dim" }, api: { tone: "dim" } },
        flows: [f("user", "app", "usuário + senha", "bad", 2)],
        metrics: [m("Quem vê a senha", "o app", "bad"), m("Acesso", "total", "bad"), m("Revogável?", "não", "bad")],
      },
    },
    {
      title: "Redirecionar ao servidor de autorização",
      short: "/authorize",
      tag: "ideia",
      body: [
        "O app não pede a senha. Ele gera um segredo aleatório (<code>code_verifier</code>), calcula seu hash (<code>code_challenge</code>) e envia o navegador ao servidor de autorização com <code>client_id</code>, <code>redirect_uri</code>, <code>scope</code>, <code>state</code> e o <code>code_challenge</code>.",
        "O usuário faz login <b>diretamente no servidor de autorização</b> e aprova o que o app pediu.",
      ],
      idea: "O <code>state</code> impede respostas forjadas (CSRF). O <code>code_challenge</code> prepara a defesa do PKCE.",
      scene: {
        nodes: { atk: null, api: { tone: "dim" } },
        flows: [f("app", "auth", "GET /authorize", "req", 2), f("user", "auth", "login + consentimento", "ok", 2)],
        metrics: [m("Senha vista pelo app", "nunca", "ok"), m("Escopo pedido", "pedidos.ler", "info")],
      },
    },
    {
      title: "Volta com um code",
      short: "code",
      tag: "ideia",
      body: [
        "Aprovado, o servidor redireciona o navegador de volta ao app com um <b>authorization code</b> de uso único e vida curta: <code>https://app/cb?code=abc&amp;state=xyz</code>.",
        "O app confere se o <code>state</code> é o mesmo que enviou. O <code>code</code> ainda <b>não é</b> um token de acesso.",
      ],
      scene: {
        nodes: { atk: null, api: { tone: "dim" } },
        flows: [f("auth", "app", "302 ?code=abc&state=xyz", "res", 2)],
        metrics: [m("code", "abc (uso único)", "info"), m("state confere", "sim", "ok")],
      },
    },
    {
      title: "Trocar o code por tokens",
      short: "/token",
      tag: "ideia",
      body: [
        "Agora o app chama o endpoint <code>/token</code> diretamente, pelo canal de fundo, enviando o <code>code</code> e o <b>code_verifier</b> original. O servidor calcula o hash do verifier e compara com o <code>code_challenge</code> guardado.",
        "Se bater, devolve o <b>access token</b> (curto) e, se permitido, um <b>refresh token</b>. Se um OIDC foi pedido (<code>scope=openid</code>), vem também o <b>ID Token</b> com a identidade do usuário.",
      ],
      scene: {
        nodes: { atk: null, api: { tone: "dim" } },
        flows: [f("app", "auth", "POST /token + code + code_verifier", "req", 2), f("auth", "app", "access_token (15 min)", "res", 2)],
        metrics: [m("Verifier confere", "sim", "ok"), m("Access token", "15 min", "info"), m("Refresh token", "rotacionado", "info")],
      },
    },
    {
      title: "Chamar a API",
      short: "API",
      tag: "ideia",
      body: [
        "O app chama a API enviando <code>Authorization: Bearer &lt;access token&gt;</code>. A API valida a assinatura, o emissor (<code>iss</code>), o público (<code>aud</code>), a validade e confere se o <b>escopo</b> permite a operação.",
        "O token só vale para o que foi consentido. Ele pode expirar ou ser revogado sem mexer na senha do usuário.",
      ],
      idea: "Escopos limitam o que o token pode fazer. Peça o mínimo necessário.",
      scene: {
        nodes: { atk: null },
        flows: [f("app", "api", "GET /pedidos · Bearer …", "req", 2), f("api", "app", "200 OK", "res", 2)],
        metrics: [m("Escopo", "pedidos.ler", "ok"), m("Pode apagar?", "não", "ok"), m("Revogável", "sim", "ok")],
      },
    },
    {
      title: "Caso: o code interceptado",
      short: "O ataque",
      tag: "caso",
      body: [
        "Um app malicioso no mesmo aparelho (ou um log, ou um redirecionamento) captura o <code>code</code> no passo do redirecionamento. Ele tenta trocá-lo por um token.",
        "<b>Sem PKCE</b> a troca funcionaria: o code sozinho bastava. <b>Com PKCE</b> o atacante não conhece o <code>code_verifier</code>, que nunca saiu do app legítimo, e o servidor responde <code>invalid_grant</code>.",
      ],
      idea: "O PKCE amarra o code a quem iniciou o fluxo.",
      scene: {
        nodes: { atk: { tone: "bad", badge: "recebe 400 invalid_grant" } },
        flows: [f("auth", "atk", "code roubado", "bad", 1), f("atk", "auth", "POST /token", "bad", 1)],
        metrics: [m("Token para o atacante", "nenhum", "ok"), m("Resposta ao atacante", "invalid_grant", "ok"), m("Defesa", "PKCE", "ok")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Use <b>Authorization Code com PKCE</b> para apps com usuário. <b>Client Credentials</b> para máquina a máquina. Evite Implicit e Password.",
        "<b>OAuth2</b> autoriza o acesso a recursos. <b>OIDC</b> é a camada que autentica o usuário e entrega o ID Token. Mantenha tokens de acesso curtos e rotacione os refresh tokens.",
      ],
      idea: "Nunca use um access token como prova de identidade. Para isso existe o ID Token.",
      scene: {
        nodes: { atk: null },
        flows: [line("user", "app"), line("app", "auth"), line("app", "api"), line("user", "auth", "ok")],
        metrics: [m("Fluxo recomendado", "Code + PKCE", "ok"), m("Máquina a máquina", "Client Credentials", "info"), m("Identidade", "OIDC", "info")],
      },
    },
  ],
};
