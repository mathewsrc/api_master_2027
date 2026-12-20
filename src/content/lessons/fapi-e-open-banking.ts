import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const fapiEOpenBanking: Lesson = {
  slug: "fapi-e-open-banking",
  module: "programa",
  title: "FAPI e open banking: segurança de nível financeiro",
  summary: "O perfil FAPI reforça o OAuth para dados financeiros: pedidos protegidos, tokens vinculados ao cliente e mensagens assinadas.",
  level: "Avançado",
  minutes: 12,
  keywords: ["fapi", "open banking", "open finance", "par", "jar", "jarm", "mtls", "dpop", "message signing", "jws", "modelo de atacante", "private_key_jwt", "pkce"],
  learn: [
    "Por que dados financeiros pedem mais que o OAuth básico",
    "O modelo de atacante do FAPI",
    "Proteger o pedido de autorização (PAR, PKCE)",
    "Tokens vinculados ao cliente (mTLS e DPoP)",
    "Assinatura de mensagens",
  ],
  baseNodes: [
    { id: "tpp", kind: "client", label: "App do parceiro", x: 110, y: 120 },
    { id: "as", kind: "auth", label: "Servidor de autorização", x: 400, y: 120 },
    { id: "bank", kind: "server", label: "API do banco", x: 690, y: 120 },
    { id: "user", kind: "user", label: "Cliente do banco", x: 110, y: 320 },
    { id: "atk", kind: "attacker", label: "Atacante", x: 400, y: 320 },
    { id: "sig", kind: "key", label: "Assinatura", x: 690, y: 320 },
  ],
  steps: [
    {
      title: "Dados que valem dinheiro",
      short: "Por quê",
      tag: "problema",
      body: [
        "No <b>open banking</b> (no Brasil, o Open Finance), o cliente autoriza que um app de outra empresa leia seus dados financeiros ou inicie pagamentos. O risco é alto, e a regulação exige mais do que o OAuth básico.",
        "O <b>FAPI</b> (Financial-grade API) é um perfil de segurança do OpenID Foundation que fecha as brechas conhecidas do OAuth e do OIDC para esse tipo de cenário.",
      ],
      scene: {
        nodes: { atk: null, sig: null, user: null },
        flows: [f("tpp", "as", "pede acesso", "req", 1), f("as", "bank", "token", "res", 1)],
        metrics: [m("Dados", "financeiros", "warn"), m("Perfil", "FAPI", "info")],
      },
    },
    {
      title: "O atacante do FAPI",
      short: "Atacante",
      tag: "ideia",
      body: [
        "O FAPI parte de um <b>modelo de atacante</b> explícito: alguém que pode ler e manipular mensagens na rede, roubar tokens e códigos, criar apps maliciosos e enganar o usuário. Cada requisito do perfil bloqueia um desses ataques.",
        "Partir do atacante, e não de uma lista de funcionalidades, é uma boa prática para qualquer API sensível.",
      ],
      scene: {
        nodes: { sig: null, user: null },
        flows: [f("atk", "as", "adultera o pedido", "bad", 1), f("atk", "bank", "usa token roubado", "bad", 1)],
        metrics: [m("Atacante", "rede, tokens, apps falsos", "bad"), m("Requisitos", "um para cada ataque", "info")],
      },
    },
    {
      title: "Proteger o pedido",
      short: "PAR e PKCE",
      tag: "solução",
      body: [
        "No fluxo comum, os parâmetros do pedido de autorização viajam pelo navegador e podem ser alterados. No <b>PAR</b> (Pushed Authorization Requests), o app envia o pedido direto ao servidor, pelo back-channel, e recebe uma referência curta que o navegador carrega.",
        "O pedido também pode ser um <b>objeto assinado</b> (JAR), e o <b>PKCE</b> amarra o código ao app que o pediu. O atacante não consegue alterar o valor, nem usar o código roubado.",
      ],
      scene: {
        nodes: { sig: null, user: null, bank: null },
        flows: [f("tpp", "as", "PAR: pedido pelo back-channel", "req", 2), f("as", "tpp", "request_uri", "res", 1), f("atk", "as", "não consegue alterar", "bad", 1)],
        metrics: [m("Pedido", "não passa pelo navegador", "ok"), m("Código", "amarrado ao PKCE", "ok")],
      },
    },
    {
      title: "Token que só o dono usa",
      short: "Vinculados",
      tag: "solução",
      body: [
        "Um bearer token vale para quem o apresenta. No FAPI, o token é <b>vinculado ao cliente</b> (<i>sender-constrained</i>): com <b>mTLS</b> (RFC 8705), ele só funciona na conexão cujo certificado foi usado para obtê-lo. Com <b>DPoP</b> (RFC 9449), o cliente prova a posse de uma chave a cada chamada.",
        "Mesmo vazado em um log, o token não serve ao atacante, porque ele não tem o certificado nem a chave privada.",
      ],
      scene: {
        nodes: { user: null, sig: { x: 690, y: 120, badge: "certificado ou chave" }, bank: { x: 690, y: 320 } },
        flows: [f("tpp", "bank", "token + prova de posse", "req", 2), f("atk", "bank", "token roubado, sem a chave", "bad", 1)],
        metrics: [m("Bearer token", "vale para quem tem", "warn"), m("Token vinculado", "vale só para o dono", "ok")],
      },
    },
    {
      title: "Mensagens assinadas",
      short: "Assinatura",
      tag: "ideia",
      body: [
        "Em operações como iniciar um pagamento, é preciso provar <b>quem pediu</b> e que o conteúdo <b>não foi alterado</b>. Uma assinatura digital (JWS) sobre o pedido e a resposta dá integridade e não repúdio: nem o cliente nem o banco podem negar depois o que foi enviado.",
        "O app também se autentica com chave, e não com segredo compartilhado (<code>private_key_jwt</code>): o segredo nunca viaja pela rede.",
      ],
      scene: {
        nodes: { atk: null, user: null, as: null },
        flows: [f("tpp", "sig", "assina o pedido", "ok", 1), f("sig", "bank", "pagamento assinado", "ok", 2)],
        metrics: [m("Integridade", "o conteúdo não muda", "ok"), m("Não repúdio", "assinatura prova a origem", "ok")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "<b>PAR + PKCE</b> protegem o pedido, <b>mTLS ou DPoP</b> vinculam o token ao cliente e <b>assinaturas</b> garantem a integridade das mensagens. Juntos, bloqueiam os ataques do modelo de atacante do FAPI.",
        "Você não precisa estar num banco para aprender com o perfil: tokens vinculados e pedidos protegidos servem para qualquer API de alto risco.",
      ],
      idea: "Quanto maior o risco, menos você confia na rede e no portador do token.",
      scene: {
        flows: [line("tpp", "as"), line("as", "bank"), line("tpp", "sig"), line("sig", "bank")],
        metrics: [m("Pedido", "PAR + PKCE", "ok"), m("Token", "mTLS ou DPoP", "ok"), m("Mensagens", "assinadas", "ok")],
      },
    },
  ],
};
