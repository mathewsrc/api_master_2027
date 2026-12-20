import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const boplaEBfla: Lesson = {
  slug: "bopla-e-bfla",
  module: "segdesign",
  title: "Propriedades e funções: BOPLA e BFLA",
  summary: "Mass assignment, excesso de dados na resposta e a rota de admin que qualquer um chama: as falhas de autorização além do objeto.",
  level: "Intermediário",
  minutes: 12,
  keywords: ["bopla", "mass assignment", "excessive data exposure", "bfla", "rbac", "privilege escalation", "dto", "allowlist", "admin", "autorização"],
  learn: [
    "BOPLA: duas faces, mass assignment e excesso de dados",
    "Como um campo status vira um vazamento de integridade",
    "Por que filtrar a resposta no servidor, não no cliente",
    "BFLA: elevação vertical de privilégio",
    "Como proteger rotas de função",
  ],
  baseNodes: [
    { id: "user", kind: "client", label: "Usuário comum", x: 100, y: 220 },
    { id: "api", kind: "server", label: "API de pagamentos", x: 390, y: 220 },
    { id: "db", kind: "db", label: "Banco", x: 680, y: 220 },
    { id: "adm", kind: "doc", label: "/admin", x: 390, y: 60 },
  ],
  steps: [
    {
      title: "Duas falhas numa só",
      short: "BOPLA",
      tag: "problema",
      body: [
        "<b>BOPLA</b> (Broken Object Property Level Authorization) é uma categoria da lista OWASP de 2023 que junta duas falhas da lista de 2019: o <b>mass assignment</b> e a <b>exposição excessiva de dados</b>.",
        "Em ambas, o usuário tem acesso ao objeto (não é um BOLA), mas a API não controla <i>quais propriedades</i> ele pode escrever ou ler. Um lado ameaça a integridade; o outro, a confidencialidade.",
      ],
      idea: "BOLA é &quot;qual objeto&quot;. BOPLA é &quot;quais campos do objeto&quot;.",
      scene: {
        nodes: { adm: null },
        flows: [f("user", "api", "escreve campos demais", "bad", 1), f("api", "user", "devolve campos demais", "bad", 1)],
        metrics: [m("Integridade", "mass assignment", "warn"), m("Confidencialidade", "excesso de dados", "warn")],
      },
    },
    {
      title: "Mass assignment",
      short: "Mass assignment",
      tag: "ideia",
      body: [
        "Todo sistema tem dados que só ele (ou um administrador) deve alterar: o <code>status</code> de um pagamento, pontos de fidelidade, descontos, privilégios. O mass assignment acontece quando a API <b>amarra o corpo da requisição direto ao modelo do banco</b>.",
        "O pagamento deveria nascer <code>pending</code>. O atacante manda <code>{&quot;amount&quot;: 1000, &quot;status&quot;: &quot;settled&quot;}</code> e a API grava como veio. O caso mais famoso: em 2012, um pesquisador usou o recurso do Rails para vincular a própria chave SSH a outro usuário no GitHub e fez um commit no repositório do framework.",
      ],
      watch: "Qualquer pilha é vulnerável. O problema é copiar o payload para o modelo sem lista de campos permitidos.",
      scene: {
        nodes: { adm: null, user: { kind: "attacker", label: "Atacante" }, api: { tone: "bad", badge: "aceita status" } },
        flows: [f("user", "api", "{amount, status: settled}", "bad", 2), f("api", "db", "grava tudo", "bad", 2)],
        metrics: [m("Status do pagamento", "settled (forjado)", "bad"), m("Campo controlado por", "o cliente", "bad")],
      },
    },
    {
      title: "A correção: lista de campos",
      short: "Allowlist",
      tag: "solução",
      body: [
        "Defina um <b>modelo de entrada</b> por operação, só com os campos legítimos (<code>amount</code> e <code>destination</code>, por exemplo), e rejeite o resto. Campos do servidor, como <code>id</code> e <code>status</code>, ficam fora da entrada e são marcados como somente leitura no contrato.",
        "Nunca copie o corpo da requisição direto para o objeto de persistência. Use um DTO ou schema de entrada separado do modelo do banco.",
      ],
      idea: "O cliente escolhe os dados dele. O servidor decide os dados do servidor.",
      scene: {
        nodes: { adm: null, user: { kind: "attacker", label: "Atacante" }, api: { tone: "ok", badge: "schema de entrada" } },
        flows: [f("user", "api", "{amount, status}", "bad", 2), f("api", "user", "422 campo não permitido", "bad", 1)],
        metrics: [m("Campos aceitos", "amount, destination", "ok"), m("status", "só o servidor define", "ok")],
      },
    },
    {
      title: "Excesso de dados",
      short: "Excesso",
      tag: "ideia",
      body: [
        "O outro lado: a API devolve o <b>objeto inteiro</b> e deixa o aplicativo escolher o que mostrar. A tela exibe só o nome, mas a resposta carrega CPF, endereço, hash de senha e flags internas. Quem abrir o inspetor do navegador vê tudo.",
        "Em 2019, uma falha numa API de transporte vazou o token de acesso de outras pessoas porque uma resposta devolvia dado sensível demais. A correção foi endurecer o acesso e <b>redesenhar as respostas</b> para expor menos.",
      ],
      watch: "Filtrar no cliente não protege. O dado já saiu do servidor.",
      scene: {
        nodes: { adm: null, user: { label: "App (mostra só o nome)" }, api: { tone: "warn", badge: "devolve tudo" } },
        flows: [f("user", "api", "GET /usuarios/7", "req", 1), f("api", "user", "nome, CPF, hash, token…", "bad", 2)],
        metrics: [m("Exibido na tela", "nome", "ok"), m("Enviado pela rede", "tudo", "bad")],
      },
    },
    {
      title: "BFLA: a função aberta",
      short: "BFLA",
      tag: "ideia",
      body: [
        "Muitas APIs têm papéis (usuário, admin, desenvolvedor) e rotas separadas, como <code>/api/admin</code>. A <b>BFLA</b> (Broken Function Level Authorization) ocorre quando um usuário comum consegue chamar uma função de outro papel. É a <b>elevação vertical de privilégio</b>; o BOLA é a horizontal (mesmo papel, dado de outro).",
        "A causa típica é a suposição de que, se a rota está escondida da documentação, ninguém a encontra. Basta um palpite, um app antigo ou um scanner.",
      ],
      watch: "Esconder a rota de admin não é controle de acesso.",
      scene: {
        nodes: { user: { badge: "papel: usuário" }, adm: { tone: "bad", badge: "sem checagem de papel" } },
        flows: [f("user", "adm", "DELETE /admin/usuarios/9", "bad", 2), f("adm", "db", "executa", "bad", 2), line("api", "db")],
        metrics: [m("Papel do chamador", "usuário", "info"), m("Função", "admin", "bad"), m("Resultado", "executada", "bad")],
      },
    },
    {
      title: "Resumo: papéis em todo lugar",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Contra a BFLA, use <b>RBAC</b> aplicado por uma camada única (middleware ou gateway) que exige o papel certo em <b>cada operação</b>, com negar por padrão. Teste automaticamente que um usuário comum recebe <code>403</code> nas rotas de admin.",
        "Juntando tudo: <b>BOLA</b> pergunta &quot;este objeto é seu?&quot;, <b>BOPLA</b> pergunta &quot;este campo é seu?&quot; e <b>BFLA</b> pergunta &quot;esta função é do seu papel?&quot;. As três checagens são do servidor.",
      ],
      idea: "Objeto, propriedade e função: três perguntas, todas respondidas no servidor.",
      scene: {
        nodes: { user: { badge: "papel: usuário" }, adm: { tone: "ok", badge: "exige papel admin" } },
        flows: [f("user", "adm", "DELETE /admin/…", "bad", 1), f("adm", "user", "403", "bad", 1), line("api", "db")],
        metrics: [m("BOLA", "o objeto é seu?", "ok"), m("BOPLA", "o campo é seu?", "ok"), m("BFLA", "a função é do papel?", "ok")],
      },
    },
  ],
};
