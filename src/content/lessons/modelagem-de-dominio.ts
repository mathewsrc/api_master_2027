import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const modelagemDeDominio: Lesson = {
  slug: "modelagem-de-dominio",
  module: "dominio",
  title: "Do domínio ao contrato: modelos, histórias e CRUD",
  summary: "Comece pelo problema de negócio: modele o domínio, escreva histórias de usuário e só então derive schemas e operações.",
  level: "Intermediário",
  minutes: 12,
  keywords: ["modelo de domínio", "histórias de usuário", "user stories", "schemas", "components", "crud", "recursos", "ref", "readonly", "operações", "design de api"],
  learn: [
    "Por que a API não deve espelhar o banco de dados",
    "Modelo de domínio: conceitos, atributos e relações",
    "Histórias de usuário que viram operações",
    "Schemas reutilizáveis em components",
    "CRUD e as operações que não são CRUD",
  ],
  baseNodes: [
    { id: "stories", kind: "user", label: "Histórias de usuário", x: 110, y: 120 },
    { id: "model", kind: "doc", label: "Modelo de domínio", x: 400, y: 120 },
    { id: "schemas", kind: "doc", label: "Schemas", x: 690, y: 120 },
    { id: "ops", kind: "gateway", label: "Operações (paths)", x: 690, y: 320 },
    { id: "review", kind: "shield", label: "Revisão", x: 400, y: 320 },
  ],
  steps: [
    {
      title: "A API não é o banco",
      short: "Problema",
      tag: "problema",
      body: [
        "Um erro comum é desenhar a API a partir das tabelas: cada tabela vira um endpoint e cada coluna vira um campo. O resultado expõe detalhes internos, nomes que só a equipe entende e uma estrutura difícil de evoluir.",
        "O consumidor não quer saber como você guarda os dados. Ele quer realizar tarefas do negócio, como publicar um trabalho ou se candidatar a ele.",
      ],
      scene: {
        nodes: { stories: null, model: null, schemas: null, review: null, ops: { tone: "warn", badge: "espelha o banco" } },
        metrics: [m("Contrato", "copiado das tabelas", "warn"), m("Risco", "vaza implementação", "bad")],
      },
    },
    {
      title: "Modelo de domínio",
      short: "Domínio",
      tag: "ideia",
      body: [
        "O <b>modelo de domínio</b> descreve os conceitos do negócio, seus atributos e como eles se relacionam. Num app de cuidadores de cães, por exemplo: <b>Usuário</b>, <b>Trabalho</b>, <b>Cachorro</b> e <b>Candidatura</b>, em que um usuário publica trabalhos e se candidata a eles.",
        "Faça o modelo com quem entende do negócio. Ele dá a todos o mesmo vocabulário, e os nomes dos recursos e dos campos do contrato devem sair dele.",
      ],
      idea: "Use as palavras do negócio, e não as do banco.",
      scene: {
        nodes: { schemas: null, ops: null, review: null, model: { badge: "Usuário, Trabalho, Cachorro" } },
        flows: [f("stories", "model", "conceitos", "ok", 2)],
        metrics: [m("Conceitos", "4 entidades", "info"), m("Relações", "usuário publica trabalho", "info")],
      },
    },
    {
      title: "Histórias viram operações",
      short: "Histórias",
      tag: "ideia",
      body: [
        "Uma <b>história de usuário</b> descreve o que alguém quer fazer: “como dono, quero publicar um trabalho para encontrar um cuidador”. Cada história aponta para uma ou mais operações da API, como <code>POST /jobs</code>.",
        "Mapear histórias para operações mostra o que falta e o que sobra. Uma operação sem história provavelmente não precisa existir, e uma história sem operação é um buraco no contrato.",
      ],
      scene: {
        nodes: { schemas: null, review: null },
        flows: [f("stories", "model", "papéis e ações", "ok", 1), f("model", "ops", "histórias → operações", "ok", 2)],
        metrics: [m("História", "publicar um trabalho", "info"), m("Operação", "POST /jobs", "ok")],
      },
    },
    {
      title: "Schemas reutilizáveis",
      short: "Schemas",
      tag: "solução",
      body: [
        "Cada conceito do domínio vira um <b>schema</b> em <code>components/schemas</code>, referenciado com <code>$ref</code> nas operações. Escreva uma vez e use em todo lugar, para as respostas ficarem consistentes.",
        "Separe o que o cliente envia do que o servidor devolve. Campos como <code>id</code> e <code>createdAt</code> são <code>readOnly</code>: aparecem na resposta, mas não são aceitos na entrada. Assim, você evita o mass assignment já no contrato.",
      ],
      watch: "Um único schema para criar e para ler costuma deixar o cliente definir campos que só o servidor deveria controlar.",
      scene: {
        nodes: { stories: null, review: null },
        flows: [f("model", "schemas", "um schema por conceito", "ok", 2), f("schemas", "ops", "$ref", "ok", 2)],
        metrics: [m("User, Job, Dog", "em components", "ok"), m("id, createdAt", "readOnly", "ok")],
      },
    },
    {
      title: "CRUD e além",
      short: "CRUD",
      tag: "ideia",
      body: [
        "O <b>CRUD</b> (criar, ler, atualizar, apagar) é um bom ponto de partida: <code>POST</code> cria, <code>GET</code> lê, <code>PUT</code> ou <code>PATCH</code> atualiza e <code>DELETE</code> remove. Para cada recurso, decida quais operações fazem sentido e quem pode usá-las.",
        "Nem tudo é CRUD. “Aceitar uma candidatura” é uma ação do negócio, que pode virar <code>POST /applications/{id}/accept</code> ou uma mudança de estado. Modele a intenção, e não só a edição de campos.",
      ],
      scene: {
        nodes: { stories: null, model: null },
        flows: [f("schemas", "ops", "CRUD + ações", "ok", 2), f("ops", "review", "quem pode o quê?", "req", 1)],
        metrics: [m("Criar / ler / atualizar / apagar", "por recurso", "info"), m("Ações", "aceitar, cancelar", "info")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "<b>Histórias</b> → <b>modelo de domínio</b> → <b>schemas</b> → <b>operações</b> → <b>revisão</b>. O contrato nasce do problema do negócio, e não da tabela.",
        "Antes de implementar, revise o desenho com quem vai usá-lo e com segurança. Mudar uma linha de YAML custa pouco. Mudar uma API publicada custa muito.",
      ],
      idea: "Pense no que a pessoa quer fazer, e não em como os dados são guardados.",
      scene: {
        flows: [line("stories", "model"), line("model", "schemas"), line("schemas", "ops"), line("ops", "review")],
        metrics: [m("Vocabulário", "do negócio", "ok"), m("Schemas", "reutilizáveis", "ok"), m("Revisão", "antes do código", "ok")],
      },
    },
  ],
};
