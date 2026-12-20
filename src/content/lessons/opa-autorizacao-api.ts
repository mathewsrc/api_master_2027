import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const opaAutorizacaoApi: Lesson = {
  slug: "opa-autorizacao-api",
  module: "opa",
  title: "OPA na autorização de APIs: PEP, PDP e bundles",
  summary: "Onde consultar o OPA (sidecar, Envoy, gateway), como montar o input com claims do JWT, e como distribuir políticas e registrar decisões.",
  level: "Avançado",
  minutes: 13,
  keywords: ["opa", "envoy", "ext_authz", "sidecar", "pep", "pdp", "jwt", "claims", "rbac", "abac", "multi-tenant", "bundle", "decision log", "kong", "gateway", "authz", "fail closed"],
  learn: [
    "PEP e PDP: quem pergunta e quem decide",
    "OPA como sidecar, com o Envoy ext_authz e no gateway",
    "Input com a requisição e as claims do JWT",
    "RBAC, ABAC e multi-tenant em Rego",
    "Bundles, decision logs e o que fazer quando o OPA não responde",
  ],
  baseNodes: [
    { id: "client", kind: "client", label: "Cliente", x: 100, y: 220 },
    { id: "pep", kind: "gateway", label: "PEP (Envoy / gateway)", x: 360, y: 220 },
    { id: "opa", kind: "shield", label: "OPA (PDP)", x: 360, y: 60 },
    { id: "api", kind: "server", label: "API", x: 690, y: 220 },
    { id: "reg", kind: "doc", label: "Servidor de bundles", x: 690, y: 60 },
    { id: "log", kind: "monitor", label: "Decision logs", x: 360, y: 380 },
  ],
  steps: [
    {
      title: "Autorização por objeto, espalhada",
      short: "Problema",
      tag: "problema",
      body: [
        "O token JWT diz quem é a pessoa, mas decidir se ela pode ler <i>aquele</i> pedido depende de papel, de tenant e do dono do recurso. Cada API implementa isso à sua maneira, e a falha de autorização por objeto (BOLA) é a mais comum.",
        "Sem um ponto central de decisão, nem os revisores de segurança conseguem ver o conjunto das regras.",
      ],
      watch: "Autenticar não é autorizar: o token válido não diz que aquele recurso pode ser acessado.",
      scene: {
        nodes: { opa: null, reg: null, log: null, pep: null, api: { tone: "warn", badge: "regra própria, às vezes esquecida" } },
        flows: [f("client", "api", "GET /pedidos/9", "req", 2)],
        metrics: [m("Regras", "uma por API", "warn"), m("BOLA", "o risco principal", "bad"), m("Visão central", "nenhuma", "warn")],
      },
    },
    {
      title: "PEP consulta, PDP decide",
      short: "PEP e PDP",
      tag: "ideia",
      body: [
        "O <b>PEP</b> (Policy Enforcement Point) intercepta a requisição e consulta o <b>PDP</b> (Policy Decision Point, o OPA). Pode ser um <b>sidecar</b> junto da API, o filtro <b>ext_authz do Envoy</b> (o plugin do OPA para o Envoy usa o pacote <code>envoy.authz</code> e recebe <code>input.attributes.request.http</code>), ou um plugin de gateway, como o do Kong.",
        "Consultar por localhost, com o OPA no mesmo pod, mantém a latência de decisão em milissegundos, e a decisão não depende da rede.",
      ],
      idea: "O PEP aplica, o OPA decide, e a consulta é local e rápida.",
      scene: {
        nodes: { reg: null, log: null, pep: { badge: "ext_authz" }, opa: { badge: "package envoy.authz" } },
        flows: [f("client", "pep", "requisição", "req", 2), f("pep", "opa", "input: método, caminho, token", "req", 2), f("opa", "pep", "allow", "ok", 2), f("pep", "api", "encaminha", "ok", 2)],
        metrics: [m("PEP", "Envoy, gateway, sidecar", "info"), m("Consulta", "localhost", "ok"), m("Latência", "ms", "ok")],
      },
    },
    {
      title: "O input: requisição e JWT",
      short: "Input",
      tag: "solução",
      body: [
        "O input traz o método e o caminho, e as claims do token: <code>io.jwt.decode_verify</code> valida a assinatura, a expiração e o emissor, e devolve as claims. O ABAC usa <b>atributos</b> (tenant, departamento, horário, nível de risco) além do papel.",
        "Para a regra multi-tenant, compare <code>input.claims.tenant</code> com o tenant do recurso (carregado em <code>data</code> ou enviado no input pelo PEP). <b>Nunca confie em um tenant vindo do corpo da requisição</b>: use o que está no token assinado.",
      ],
      watch: "Decodificar o JWT sem verificar a assinatura aceita um token forjado. Use a verificação, não só o decode.",
      scene: {
        nodes: { reg: null, log: null, api: null, pep: { badge: "monta o input" }, opa: { badge: "decode_verify + tenant" } },
        flows: [f("pep", "opa", "método, caminho, claims", "req", 2), f("opa", "pep", "negado: outro tenant", "bad", 1)],
        metrics: [m("Assinatura", "verificada", "ok"), m("Tenant", "do token", "ok"), m("Tenant do corpo", "nunca", "bad")],
      },
    },
    {
      title: "Bundles e decision logs",
      short: "Bundles",
      tag: "solução",
      body: [
        "Os sidecars baixam as políticas e os dados em <b>bundles</b> (pacotes assinados, servidos de um registry ou S3) e se atualizam periodicamente, sem redeploy dos serviços. O pipeline do repositório de políticas testa, empacota, assina e publica.",
        "Os <b>decision logs</b> registram cada decisão (input, resultado, versão da política). Eles respondem a “por que o acesso foi negado?” e alimentam a auditoria e a detecção de abuso. Mascare os campos sensíveis antes de enviar.",
      ],
      idea: "A política muda sem redeploy, e cada decisão deixa um rastro auditável.",
      scene: {
        nodes: { client: null, api: null, pep: null, reg: { badge: "bundle assinado" }, opa: { badge: "atualiza sozinho" }, log: { badge: "cada decisão" } },
        flows: [f("reg", "opa", "baixa o bundle", "res", 1), f("opa", "log", "decision log", "ok", 2)],
        metrics: [m("Atualização", "sem redeploy", "ok"), m("Bundle", "assinado", "ok"), m("Log", "mascarar sensíveis", "warn")],
      },
    },
    {
      title: "Quando o OPA não responde",
      short: "Fail closed",
      tag: "problema",
      body: [
        "Se o PEP não consegue a decisão (timeout, OPA fora do ar), o padrão seguro é <b>fail closed</b>: negar. O ext_authz do Envoy tem a opção <code>failure_mode_allow</code>, e deixá-la como <code>true</code> libera todo o tráfego quando o OPA cai, o que um atacante pode provocar.",
        "Algumas rotas públicas (health check) podem ficar fora da checagem, mas como exceção explícita e revisada. Monitore a disponibilidade do OPA e o atraso do bundle como um serviço crítico.",
      ],
      watch: "Um failure_mode_allow verdadeiro transforma uma queda do OPA em um acesso sem controle.",
      scene: {
        nodes: { reg: null, log: null, api: null, pep: { badge: "fail closed" }, opa: { tone: "warn", badge: "indisponível" } },
        flows: [f("client", "pep", "requisição", "req", 1), f("pep", "client", "503 negado", "ok", 1)],
        metrics: [m("Padrão seguro", "negar", "ok"), m("failure_mode_allow", "false", "ok"), m("Exceções", "explícitas e revisadas", "info")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "O desenho: PEP no caminho da requisição, OPA como PDP local, input com a requisição e as claims verificadas, regras em Rego revisadas e testadas, bundles assinados, decision logs mascarados e fail closed.",
        "A política de autorização passa a ser algo que a equipe de segurança lê, testa e muda em um pull request, em vez de caçar em cada serviço.",
      ],
      idea: "Uma política de autorização central, local na execução e auditável.",
      scene: {
        nodes: { client: null, pep: { badge: "aplica" }, opa: { badge: "decide" }, api: { badge: "protegida" }, reg: { badge: "bundles" }, log: { badge: "auditoria" } },
        flows: [line("pep", "opa"), line("reg", "opa"), line("opa", "log"), line("pep", "api")],
        metrics: [m("Regra", "central", "ok"), m("Decisão", "local", "ok"), m("Auditoria", "completa", "ok")],
      },
    },
  ],
};
