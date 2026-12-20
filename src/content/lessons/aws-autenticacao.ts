import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const awsAutenticacao: Lesson = {
  slug: "aws-autenticacao",
  module: "aws",
  title: "Quem pode chamar: authorizers no API Gateway",
  summary: "IAM, Cognito, JWT, Lambda authorizer e resource policies: escolha o controle de acesso certo para cada API.",
  level: "Intermediário",
  minutes: 12,
  keywords: ["authorizer", "cognito", "jwt", "lambda authorizer", "iam", "sigv4", "resource policy", "aws", "autenticação"],
  learn: [
    "Por que uma API pública precisa de um authorizer",
    "IAM e SigV4 para chamadas entre serviços",
    "Cognito e JWT authorizer para usuários",
    "Lambda authorizer para regras personalizadas",
    "Resource policies como controle de rede",
  ],
  baseNodes: [
    { id: "client", kind: "client", label: "Cliente", x: 100, y: 220 },
    { id: "gw", kind: "gateway", label: "API Gateway", x: 390, y: 220 },
    { id: "fn", kind: "service", label: "Lambda", x: 680, y: 220 },
    { id: "idp", kind: "auth", label: "Cognito / IdP", x: 100, y: 60 },
    { id: "auth", kind: "auth", label: "Authorizer", x: 390, y: 60 },
  ],
  steps: [
    {
      title: "A porta está aberta",
      short: "Sem controle",
      tag: "problema",
      body: [
        "A URL da sua API no API Gateway é pública por padrão. Se nada validar quem chama, qualquer pessoa que descubra o endereço executa a sua Lambda e paga a sua conta.",
        "O gateway pode rejeitar a requisição <b>antes</b> do backend, o que protege o código e o custo.",
      ],
      watch: "Segurança por obscuridade não funciona. URLs vazam em logs, apps e navegadores.",
      scene: {
        nodes: { idp: null, auth: null, fn: { tone: "bad" } },
        flows: [f("client", "gw", "sem credencial", "bad", 3), f("gw", "fn", "executa", "bad", 3)],
        metrics: [m("Quem chama", "qualquer um", "bad"), m("Custo", "sem controle", "bad")],
      },
    },
    {
      title: "IAM e SigV4",
      short: "IAM",
      tag: "ideia",
      body: [
        "Com <b>IAM authorization</b>, o chamador assina a requisição com <b>SigV4</b> usando credenciais AWS. O gateway confere a assinatura e a política IAM do chamador para <code>execute-api:Invoke</code>.",
        "É a melhor opção entre serviços da própria AWS (uma Lambda chamando outra API, uma tarefa do ECS com role). Para usuários finais de um app, não é prático.",
      ],
      idea: "IAM combina com chamadas de máquina para máquina dentro da AWS.",
      scene: {
        nodes: { idp: null, auth: { label: "IAM", badge: "política + SigV4" } },
        flows: [f("client", "gw", "assinada com SigV4", "req", 2), line("gw", "auth"), f("gw", "fn", undefined, "ok", 2)],
        metrics: [m("Prova", "assinatura SigV4", "info"), m("Gestão", "políticas IAM", "info"), m("Melhor para", "serviço a serviço", "ok")],
      },
    },
    {
      title: "Cognito e JWT authorizer",
      short: "JWT",
      tag: "solução",
      body: [
        "Para usuários finais, o app obtém um token no <b>Amazon Cognito</b> (ou em outro provedor OIDC) e o envia no header <code>Authorization</code>. O gateway valida a assinatura, o emissor, a expiração e os scopes sem chamar o seu código.",
        "Na <b>HTTP API</b>, use o <b>JWT authorizer</b> (aceita Cognito e qualquer OIDC). Na <b>REST API</b>, use o <b>Cognito user pool authorizer</b>. Prefira o <i>access token</i>, porque o ID token não carrega scopes.",
      ],
      idea: "O gateway valida o token localmente. Rápido e sem Lambda extra.",
      scene: {
        nodes: { auth: { label: "JWT authorizer", badge: "iss · aud · exp" } },
        flows: [f("idp", "client", "access token", "res", 1), f("client", "gw", "Bearer eyJ…", "req", 2), line("gw", "auth"), f("gw", "fn", "claims", "ok", 2)],
        metrics: [m("Validação", "local, no gateway", "ok"), m("Prefira", "access token", "info"), m("Chamada extra", "nenhuma", "ok")],
      },
    },
    {
      title: "Lambda authorizer",
      short: "Lambda auth",
      tag: "ideia",
      body: [
        "Quando a regra é sua (token opaco, consulta a um banco, regra por tenant, chave de parceiro), use um <b>Lambda authorizer</b>. Ele recebe o token ou os parâmetros da requisição e devolve uma <b>política IAM</b> de permitir ou negar, com contexto opcional para o backend.",
        "O resultado pode ficar em <b>cache</b> por um TTL (o padrão é 300 segundos). Cuidado: com cache, uma permissão revogada continua valendo até o TTL expirar.",
      ],
      watch: "Authorizer em cache é rápido, mas o acesso não some na hora. Ajuste o TTL ao seu risco.",
      scene: {
        nodes: { auth: { kind: "service", label: "Lambda authorizer", badge: "cache 300 s" }, idp: null },
        flows: [f("client", "gw", "token / chave", "req", 2), f("gw", "auth", "autorize?", "req", 1), f("auth", "gw", "Allow / Deny", "res", 1), f("gw", "fn", undefined, "ok", 2)],
        metrics: [m("Flexibilidade", "alta", "ok"), m("Custo", "+1 Lambda", "warn"), m("TTL do cache", "padrão 300 s", "info")],
      },
    },
    {
      title: "Resource policy",
      short: "Resource policy",
      tag: "ideia",
      body: [
        "Uma <b>resource policy</b> (REST API) restringe quem alcança a API por conta AWS, principal, faixa de IP (CIDR) ou VPC. Ela não identifica o usuário: é um controle de <b>origem</b>.",
        "Combine com um authorizer: a policy decide <i>de onde</i> se pode chamar, e o authorizer decide <i>quem</i> pode. Para APIs internas, use também endpoints privados.",
      ],
      scene: {
        nodes: { idp: null, auth: { label: "Resource policy", badge: "IP · VPC · conta" } },
        flows: [f("client", "gw", "origem 10.0.4.7", "req", 2), line("gw", "auth"), f("gw", "fn", undefined, "ok", 2)],
        metrics: [m("Controla", "origem da chamada", "info"), m("Disponível em", "REST API", "info"), m("Identifica usuário", "não", "warn")],
      },
    },
    {
      title: "Resumo: qual usar",
      short: "Resumo",
      tag: "resumo",
      body: [
        "<b>IAM</b> para serviço a serviço na AWS. <b>JWT ou Cognito</b> para usuários finais. <b>Lambda authorizer</b> para regras que só você conhece. <b>Resource policy</b> para limitar origem. Cada endpoint usa um método baseado em identidade.",
        "O authorizer responde <i>quem é</i> o chamador. Ele <b>não</b> decide se este usuário pode ver aquele pedido: isso é <b>autorização de objeto</b> (BOLA) e continua sendo do seu backend.",
      ],
      idea: "O gateway autentica. O backend ainda precisa autorizar cada objeto.",
      scene: {
        nodes: { auth: { label: "Authorizer" }, gw: { badge: "401 ou 403 na borda" } },
        flows: [line("idp", "client"), line("client", "gw"), line("gw", "auth"), line("gw", "fn")],
        metrics: [m("Gateway", "autentica", "ok"), m("Backend", "autoriza o objeto", "warn"), m("Origem", "resource policy", "info")],
      },
    },
  ],
};
