import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const jwt: Lesson = {
  slug: "jwt",
  module: "seguranca",
  title: "JWT: o que é e como validar",
  summary: "Leia, assine e valide um JWT, e veja por que aceitar alg none é um desastre.",
  level: "Intermediário",
  minutes: 11,
  keywords: ["jwt", "token", "assinatura", "hs256", "rs256", "alg none", "claims", "exp", "aud", "iss", "jwks", "bearer"],
  learn: [
    "As três partes de um JWT",
    "O que a assinatura garante e o que não garante",
    "O que validar em cada requisição",
    "O ataque alg none e a defesa com allowlist",
    "Vida curta e revogação",
  ],
  baseNodes: [
    { id: "user", kind: "user", label: "Usuário", x: 90, y: 220 },
    { id: "login", kind: "auth", label: "Serviço de login", x: 340, y: 90 },
    { id: "api", kind: "server", label: "API", x: 640, y: 220 },
    { id: "atk", kind: "attacker", label: "Atacante", x: 340, y: 350, tone: "bad" },
  ],
  steps: [
    {
      title: "Um token com três partes",
      short: "Anatomia",
      tag: "ideia",
      body: [
        "Um JWT tem a forma <code>cabeçalho.payload.assinatura</code>, cada parte em base64url. O <b>cabeçalho</b> diz o algoritmo (<code>alg</code>). O <b>payload</b> traz as <i>claims</i>: <code>sub</code> (quem), <code>iss</code> (emissor), <code>aud</code> (para quem), <code>exp</code> (validade) e o que mais você incluir.",
        "A <b>assinatura</b> é calculada sobre as duas primeiras partes com uma chave.",
      ],
      scene: {
        nodes: { atk: null, api: { tone: "dim" } },
        flows: [f("login", "user", "eyJhbGciOi….eyJzdWIiOi….SflKxwRJ…", "res", 2)],
        metrics: [m("Parte 1", "header", "info"), m("Parte 2", "payload (claims)", "info"), m("Parte 3", "assinatura", "info")],
      },
    },
    {
      title: "A assinatura garante integridade",
      short: "Assinatura",
      tag: "ideia",
      body: [
        "O serviço de login assina o token. A API verifica a assinatura com a chave correspondente. Se qualquer byte do cabeçalho ou do payload mudar, a assinatura deixa de bater e o token é rejeitado.",
        "Com <b>HS256</b> a mesma chave secreta assina e verifica. Com <b>RS256</b> ou <b>ES256</b> o login assina com a chave privada e as APIs verificam com a pública (publicada num endpoint JWKS), sem precisar de segredo compartilhado.",
      ],
      idea: "A assinatura prova quem emitiu e que nada foi alterado.",
      scene: {
        nodes: { atk: null, login: { badge: "assina" }, api: { badge: "verifica" } },
        flows: [f("user", "api", "Authorization: Bearer eyJ…", "req", 2), f("api", "user", "200 OK", "res", 1)],
        metrics: [m("Assinatura confere", "sim", "ok"), m("Integridade", "garantida", "ok")],
      },
    },
    {
      title: "Assinado não é secreto",
      short: "Não é secreto",
      tag: "caso",
      body: [
        "O payload é só <b>codificado</b>, não criptografado. Qualquer pessoa com o token abre o payload num decodificador e lê tudo.",
        "Por isso não coloque CPF, e-mail sensível, senhas ou segredos nas claims. Para confidencialidade existe JWE, mas o mais simples é manter o dado sensível no servidor.",
      ],
      watch: "Tokens aparecem em logs, no histórico do navegador e em ferramentas de debug. Assuma que podem ser lidos.",
      scene: {
        nodes: { api: { tone: "dim" }, atk: { tone: "warn", badge: "lê o payload" } },
        flows: [f("user", "atk", "token copiado", "low", 1)],
        metrics: [m("Payload legível", "sim, por qualquer um", "warn"), m("Dados sensíveis", "não colocar", "bad")],
      },
    },
    {
      title: "O que validar em toda requisição",
      short: "Validação",
      tag: "solução",
      body: [
        "Além da assinatura, a API confere: <code>exp</code> e <code>nbf</code> (janela de validade), <code>iss</code> (é o emissor que eu confio?), <code>aud</code> (o token foi feito <b>para esta API</b>?) e as permissões (<code>scope</code>, papéis).",
        "Um token válido emitido para outra API ainda não deve ser aceito na sua.",
      ],
      idea: "Assinatura válida é só o primeiro item da lista.",
      scene: {
        nodes: { atk: null, api: { tone: "ok", badge: "alg · exp · iss · aud" } },
        flows: [f("user", "api", "Bearer …", "req", 2)],
        metrics: [m("Assinatura", "ok", "ok"), m("exp", "ok", "ok"), m("iss / aud", "ok", "ok"), m("scope", "pedidos.ler", "ok")],
      },
    },
    {
      title: "Ataque: alg none",
      short: "alg none",
      tag: "caso",
      body: [
        "A especificação prevê <code>\"alg\": \"none\"</code>, um token sem assinatura. Uma biblioteca descuidada lê o algoritmo do <b>próprio token</b>. O atacante escreve um token com <code>alg: none</code> e <code>role: admin</code>, sem assinatura, e a API o aceita.",
        "Variantes do mesmo erro: trocar RS256 por HS256 e usar a chave pública como segredo HMAC.",
      ],
      watch: "Nunca deixe o token escolher como ele será verificado.",
      scene: {
        nodes: { api: { tone: "bad", badge: "confia no header" } },
        flows: [f("atk", "api", "alg:none · role:admin · sem assinatura", "bad", 2), f("api", "atk", "200 acesso admin", "bad", 2)],
        metrics: [m("Assinatura verificada", "não", "bad"), m("Acesso", "admin indevido", "bad")],
      },
    },
    {
      title: "Defesa: allowlist de algoritmos",
      short: "Defesa",
      tag: "solução",
      body: [
        "O servidor define a lista de algoritmos aceitos (por exemplo, apenas <code>RS256</code>) e ignora o que o token pedir. <code>none</code> e qualquer algoritmo fora da lista são rejeitados antes de qualquer outra checagem.",
        "Use bibliotecas mantidas, passe o algoritmo esperado explicitamente na chamada de verificação e mantenha as bibliotecas atualizadas.",
      ],
      idea: "O servidor decide como verificar. O token não tem voto.",
      scene: {
        nodes: { api: { tone: "ok", badge: "só RS256" } },
        flows: [f("atk", "api", "alg:none", "bad", 2), f("api", "atk", "401 algoritmo não permitido", "ok", 1)],
        metrics: [m("Algoritmos aceitos", "RS256", "ok"), m("alg none", "rejeitado", "ok")],
      },
    },
    {
      title: "Vida curta e revogação",
      short: "Resumo",
      tag: "resumo",
      body: [
        "JWTs são <b>stateless</b>: a API não consulta ninguém para validar, então não dá para cancelar um token específico antes do <code>exp</code>. Por isso use access tokens <b>curtos</b> (minutos) e refresh tokens rotacionados, revogáveis no servidor de autorização.",
        "Se precisar de revogação imediata, guarde uma lista de tokens ou sessões revogados, sabendo que isso devolve estado ao sistema.",
      ],
      idea: "Assinatura, allowlist, claims validadas, vida curta.",
      scene: {
        nodes: { atk: null },
        flows: [line("login", "user"), line("user", "api")],
        metrics: [m("Access token", "5 a 15 min", "ok"), m("Refresh token", "rotacionado", "ok"), m("Algoritmo", "allowlist", "ok")],
      },
    },
  ],
};
