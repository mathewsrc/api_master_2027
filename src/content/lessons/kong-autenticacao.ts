import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const kongAutenticacao: Lesson = {
  slug: "kong-autenticacao",
  module: "kong",
  title: "Autenticação no Kong: key-auth, JWT, OIDC e ACL",
  summary: "Identifique quem chama a API com os plugins de autenticação do Kong e limite o acesso por grupo.",
  level: "Intermediário",
  minutes: 11,
  keywords: ["kong", "key-auth", "jwt", "oidc", "openid-connect", "acl", "consumer", "autenticação", "api key", "401", "403"],
  learn: [
    "Como o Kong liga uma credencial a um consumer",
    "key-auth: simples, para identificar aplicações",
    "JWT: validar a assinatura no gateway",
    "OpenID Connect e provedores de identidade",
    "ACL: controle grosso por grupo (403)",
  ],
  baseNodes: [
    { id: "client", kind: "client", label: "App", x: 100, y: 220 },
    { id: "kong", kind: "gateway", label: "Kong Gateway", x: 390, y: 220 },
    { id: "api", kind: "server", label: "API Pedidos", x: 680, y: 220 },
    { id: "idp", kind: "auth", label: "IdP (OIDC)", x: 100, y: 60 },
    { id: "cons", kind: "key", label: "Consumers", x: 390, y: 60 },
  ],
  steps: [
    {
      title: "A API não sabe quem chama",
      short: "Problema",
      tag: "problema",
      body: [
        "Hoje a API de pedidos aceita qualquer requisição que chegue à rota. Não há como saber se foi o app mobile, um parceiro ou um robô, nem como cortar o acesso de só um deles.",
        "O primeiro passo é <b>identificar</b> o chamador na borda. O Kong faz isso com plugins de autenticação ligados a um <b>consumer</b>.",
      ],
      scene: {
        nodes: { idp: null, cons: null, api: { tone: "warn" } },
        flows: [f("client", "kong", "GET /pedidos", "req", 3), f("kong", "api", "anônimo", "bad", 3)],
        metrics: [m("Chamador", "desconhecido", "bad"), m("Revogar um cliente", "impossível", "bad")],
      },
    },
    {
      title: "key-auth",
      short: "key-auth",
      tag: "solução",
      body: [
        "Com <code>key-auth</code>, o consumer recebe uma chave e o cliente a envia no header <code>apikey</code> (o nome é configurável). Sem chave ou com chave inválida, o Kong responde <code>401</code> sem tocar na API.",
        "É simples e ótimo para <b>identificar aplicações</b> e medir uso. Mas a chave é um segredo estático: quem a copiar passa por aquela aplicação. Use sempre HTTPS e permita rotacionar chaves.",
      ],
      watch: "key-auth identifica um app, não uma pessoa. Para usuários finais, use tokens.",
      scene: {
        nodes: { idp: null, cons: { badge: "app-mobile · chave" }, kong: { badge: "key-auth" } },
        flows: [f("client", "kong", "apikey: ****", "req", 2), line("kong", "cons"), f("kong", "api", "consumer: app-mobile", "ok", 2)],
        metrics: [m("Sem chave", "401", "warn"), m("Chave válida", "passa", "ok"), m("Identidade", "consumer", "info")],
      },
    },
    {
      title: "JWT no gateway",
      short: "JWT",
      tag: "ideia",
      body: [
        "O plugin <code>jwt</code> verifica a <b>assinatura</b> do token e as claims de tempo, como <code>exp</code>. O consumer guarda a chave (ou segredo) usada para validar os tokens que ele emite, e o claim <code>iss</code> indica de qual credencial se trata.",
        "A API recebe apenas tokens válidos e não precisa repetir a verificação de assinatura. Ela continua responsável por <b>autorizar</b> cada objeto.",
      ],
      idea: "Validar assinatura e expiração na borda tira esse custo de cada API.",
      scene: {
        nodes: { idp: { badge: "emite o token" }, cons: { badge: "chave pública" }, kong: { badge: "plugin jwt" } },
        flows: [f("idp", "client", "token", "res", 1), f("client", "kong", "Bearer eyJ…", "req", 2), line("kong", "cons"), f("kong", "api", "token válido", "ok", 2)],
        metrics: [m("Assinatura", "verificada", "ok"), m("exp vencido", "401", "warn"), m("Autorização do objeto", "na API", "info")],
      },
    },
    {
      title: "OpenID Connect",
      short: "OIDC",
      tag: "ideia",
      body: [
        "Para integrar com um provedor de identidade corporativo (Keycloak, Okta, Entra ID, Auth0), o plugin <code>openid-connect</code> cuida da descoberta, das chaves públicas (JWKS), da introspecção e dos fluxos OAuth2. Ele faz parte do <b>Kong Gateway Enterprise</b> e do Konnect.",
        "Na edição open source, o caminho comum é validar JWTs com o plugin <code>jwt</code> ou usar plugins da comunidade. Verifique o que a sua licença inclui antes de desenhar a solução.",
      ],
      watch: "Plugins Enterprise não existem na edição open source. Descubra isso antes de prometer.",
      scene: {
        nodes: { cons: null, idp: { badge: "Keycloak / Okta" }, kong: { badge: "openid-connect" } },
        flows: [f("client", "idp", "login", "req", 1), f("idp", "client", "access token", "res", 1), f("client", "kong", "Bearer …", "req", 2), f("kong", "api", "scopes ok", "ok", 2)],
        metrics: [m("JWKS", "descoberto sozinho", "ok"), m("Edição", "Enterprise / Konnect", "warn"), m("Vantagem", "um IdP para tudo", "info")],
      },
    },
    {
      title: "ACL: acesso por grupo",
      short: "ACL",
      tag: "ideia",
      body: [
        "Autenticado não significa permitido. O plugin <code>acl</code> permite ou nega rotas por <b>grupos</b> de consumers: <code>parceiros</code> acessam <code>/pedidos</code>, mas só o grupo <code>interno</code> acessa <code>/admin</code>. Quem não pertence ao grupo recebe <code>403</code>.",
        "Depois da autenticação, o Kong também repassa a identidade ao upstream, em headers como <code>X-Consumer-ID</code> e <code>X-Consumer-Username</code>, para a API registrar quem chamou.",
      ],
      idea: "401 = quem é você? 403 = você não pode entrar aqui.",
      scene: {
        nodes: { idp: null, cons: { badge: "grupos: parceiros" }, kong: { badge: "acl: allow interno" } },
        flows: [f("client", "kong", "GET /admin", "req", 2), f("kong", "client", "403", "bad", 2), line("kong", "cons")],
        metrics: [m("Autenticado", "sim", "ok"), m("Grupo certo", "não", "bad"), m("Resposta", "403", "warn")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "<b>key-auth</b> para identificar aplicações, <b>jwt ou openid-connect</b> para tokens de usuários, <b>acl</b> para o acesso grosso por grupo. Combine com rate limiting por consumer e você sabe quem chama e quanto pode chamar.",
        "O Kong autentica e faz o controle grosso. A regra fina, como “este usuário só vê os próprios pedidos”, continua sendo da API: sem isso, o <b>BOLA</b> segue aberto.",
      ],
      idea: "O gateway abre a porta. A API decide o que cada um vê.",
      scene: {
        nodes: { idp: { badge: "identidade" }, cons: { badge: "quem chama" }, kong: { badge: "auth + acl" }, api: { badge: "autoriza o objeto" } },
        flows: [line("idp", "client"), line("client", "kong"), line("kong", "cons"), line("kong", "api")],
        metrics: [m("Autenticação", "no Kong", "ok"), m("Acesso por grupo", "no Kong", "ok"), m("Autorização do objeto", "na API", "warn")],
      },
    },
  ],
};
