import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const autorizacaoBola: Lesson = {
  slug: "autorizacao-bola",
  module: "seguranca",
  title: "Autorização e BOLA",
  summary: "Autenticar não basta. Veja como trocar um id na URL expõe dados de outras pessoas e como corrigir.",
  level: "Iniciante",
  minutes: 10,
  keywords: ["bola", "idor", "bfla", "autorização", "owasp api1", "rbac", "abac", "policy", "controle de acesso"],
  learn: [
    "A diferença entre autenticação e autorização",
    "O que é BOLA, a vulnerabilidade número 1 em APIs",
    "Como corrigir com checagem do dono em todo acesso",
    "BFLA: quando o problema é a função, não o objeto",
    "Onde centralizar as regras",
  ],
  baseNodes: [
    { id: "alice", kind: "client", label: "Alice", x: 90, y: 220, badge: "autenticada" },
    { id: "api", kind: "server", label: "API de pedidos", x: 340, y: 220 },
    { id: "db", kind: "db", label: "Pedidos", x: 610, y: 220 },
    { id: "admin", kind: "service", label: "POST /admin", x: 610, y: 370 },
    { id: "policy", kind: "auth", label: "Política central", x: 340, y: 60 },
  ],
  steps: [
    {
      title: "Autenticar não é autorizar",
      short: "Dois passos",
      tag: "ideia",
      body: [
        "<b>Autenticação</b> responde \"quem é você?\". <b>Autorização</b> responde \"o que você pode fazer?\". A Alice fez login e tem um token válido. Isso só prova quem ela é.",
        "Cada vez que ela pede um pedido, a API precisa decidir se <i>aquele pedido</i> pode ser visto por <i>ela</i>.",
      ],
      scene: {
        nodes: { admin: null, policy: null },
        flows: [f("alice", "api", "GET /pedidos/1002", "req", 2), f("api", "db", undefined, "req", 1), f("db", "api", "pedido da Alice", "res", 1), f("api", "alice", "200 OK", "res", 1)],
        metrics: [m("Autenticada", "sim", "ok"), m("Pedido 1002", "é da Alice", "ok")],
      },
    },
    {
      title: "Trocar o número na URL",
      short: "O ataque",
      tag: "caso",
      body: [
        "Alice muda <code>1002</code> para <code>1001</code>. A API busca o pedido pelo id e devolve, sem perguntar de quem ele é. Ela leu o pedido do Bob. Se os ids são sequenciais, um script lê todos.",
        "Isso se chama <b>BOLA</b> (Broken Object Level Authorization) ou IDOR. É o item <b>API1</b> do OWASP API Security Top 10.",
      ],
      watch: "O token estava válido o tempo todo. Nenhum erro de login aconteceu.",
      scene: {
        nodes: { admin: null, policy: null, api: { tone: "bad", badge: "não checa o dono" }, db: { tone: "bad" } },
        flows: [f("alice", "api", "GET /pedidos/1001", "bad", 2), f("api", "db", undefined, "bad", 1), f("db", "api", "pedido do Bob", "bad", 1), f("api", "alice", "200 OK", "bad", 2)],
        metrics: [m("Pedidos de terceiros lidos", "37", "bad"), m("Token válido", "sim", "ok")],
      },
    },
    {
      title: "Por que acontece",
      short: "Causa",
      tag: "ideia",
      body: [
        "O cliente controla o que vai na URL, no corpo e nos headers. Todo identificador recebido é <b>entrada não confiável</b>. Se a API busca o objeto direto pelo id, quem sabe (ou adivinha) o id lê o objeto.",
        "Esconder o id na tela, ofuscar ou usar UUID dificulta adivinhar, mas <b>não é autorização</b>. Ids aparecem em logs, links e e-mails.",
      ],
      idea: "Autorização por objeto precisa existir no servidor, em cada acesso.",
      scene: {
        nodes: { admin: null, policy: null },
        flows: [f("alice", "api", "id vem do cliente", "low", 2)],
        metrics: [m("UUID resolve?", "não", "warn"), m("Esconder o id?", "não", "warn")],
      },
    },
    {
      title: "A correção: checar o dono",
      short: "Correção",
      tag: "solução",
      body: [
        "Depois de carregar o objeto, compare o dono com a identidade do token: <code>pedido.donoId === token.sub</code>. Se não bate, responda <code>404</code> (ou <code>403</code>) sem revelar que o pedido existe.",
        "Melhor ainda: filtre na consulta, <code>WHERE id = ? AND dono_id = ?</code>, para o banco nunca devolver o que não é dela.",
      ],
      idea: "Pegue a identidade do token, nunca de um parâmetro enviado pelo cliente.",
      scene: {
        nodes: { admin: null, policy: null, api: { tone: "ok", badge: "dono == token.sub" } },
        flows: [f("alice", "api", "GET /pedidos/1001", "req", 2), f("api", "alice", "404 Not Found", "ok", 1)],
        metrics: [m("Pedidos de terceiros lidos", "0", "ok"), m("Resposta", "404", "ok")],
      },
    },
    {
      title: "Função, não só objeto (BFLA)",
      short: "BFLA",
      tag: "caso",
      body: [
        "Outro erro é esquecer de checar o <b>papel</b> para funções administrativas. A rota <code>POST /admin/usuarios</code> só confere se há login. A Alice, que é uma usuária comum, a chama e cria um administrador.",
        "É o <b>BFLA</b> (Broken Function Level Authorization), item <b>API5</b>. A defesa é negar por padrão e exigir o papel ou escopo explícito em cada rota.",
      ],
      watch: "Esconder o botão de admin na interface não protege a rota.",
      scene: {
        nodes: { policy: null, admin: { tone: "bad", badge: "só checa login" }, db: { tone: "dim" } },
        flows: [f("alice", "admin", "POST /admin/usuarios", "bad", 2)],
        metrics: [m("Papel da Alice", "usuária", "info"), m("Rota exige", "só login", "bad"), m("Resultado", "admin criado", "bad")],
      },
    },
    {
      title: "Onde centralizar as regras",
      short: "Política",
      tag: "solução",
      body: [
        "Regras espalhadas em cada handler são regras esquecidas. Centralize as decisões numa <b>camada de política</b> (middleware, biblioteca ou serviço como OPA) que responde \"este sujeito pode fazer esta ação neste recurso?\".",
        "Padrões comuns: <b>RBAC</b> (por papel), <b>ABAC</b> (por atributos, como dono e departamento). Negue por padrão e escreva testes automatizados com casos que <i>devem</i> ser negados.",
      ],
      idea: "Uma decisão, um lugar, testada.",
      scene: {
        nodes: { admin: { tone: "ok", badge: "exige papel admin" }, api: { tone: "ok" } },
        flows: [f("api", "policy", "pode?", "req", 1), f("policy", "api", "sim / não", "res", 1), f("alice", "admin", "POST /admin", "bad", 1)],
        metrics: [m("Decisão", "centralizada", "ok"), m("Padrão", "negar por padrão", "ok"), m("Testes", "negativos incluídos", "ok")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Toda requisição deve passar por duas perguntas: <b>quem é</b> (autenticação) e <b>pode isto, neste objeto</b> (autorização). Cheque o dono em todo acesso, exija papéis nas funções sensíveis e centralize as regras.",
      ],
      idea: "Se o servidor não checou, não está protegido.",
      scene: {
        nodes: { api: { tone: "ok" } },
        flows: [line("alice", "api"), line("api", "db"), line("api", "policy")],
        metrics: [m("BOLA (API1)", "checar o dono", "ok"), m("BFLA (API5)", "checar o papel", "ok")],
      },
    },
  ],
};
