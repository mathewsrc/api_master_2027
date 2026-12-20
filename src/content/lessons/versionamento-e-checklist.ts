import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const versionamentoEChecklist: Lesson = {
  slug: "versionamento-e-checklist",
  module: "openapi",
  title: "Versionamento e checklist de lançamento",
  summary: "O que é uma mudança incompatível, quatro formas de lançá-la e o checklist que dá confiança para colocar a API no ar.",
  level: "Avançado",
  minutes: 13,
  keywords: ["versionamento", "breaking change", "deprecation", "checklist", "lançamento", "media type", "api v2", "roadmap", "monitoramento", "release"],
  learn: [
    "O que é (e o que não é) uma mudança incompatível",
    "Mudança coordenada, múltiplas versões, media types e depreciação",
    "Como escolher a estratégia",
    "O checklist de pré-lançamento",
    "Depois do lançamento: monitorar e comunicar",
  ],
  baseNodes: [
    { id: "cons", kind: "client", label: "Consumidores", x: 100, y: 220 },
    { id: "v1", kind: "server", label: "API v1", x: 390, y: 110 },
    { id: "v2", kind: "server", label: "API v2", x: 390, y: 330 },
    { id: "doc", kind: "doc", label: "Aviso e guia", x: 680, y: 220 },
  ],
  steps: [
    {
      title: "O campo que mudou",
      short: "Problema",
      tag: "problema",
      body: [
        "A API de vagas devolve o campo <code>dog</code> com o pet do trabalho. O negócio muda: agora uma vaga pode ter vários pets, e o campo vira <code>pets</code>, uma lista. Se o time só troca no servidor, todo consumidor que lê <code>dog</code> passa a falhar.",
        "Uma <b>mudança incompatível</b> é qualquer mudança que exige que os consumidores façam algo. Se não atualizarem, terão um serviço degradado ou fora do ar.",
      ],
      scene: {
        nodes: { doc: null, v2: null, v1: { badge: "dog → pets" } },
        flows: [f("cons", "v1", "lê job.dog", "req", 1), f("v1", "cons", "campo ausente", "bad", 2)],
        metrics: [m("Consumidores quebrados", "todos", "bad"), m("Aviso", "nenhum", "bad")],
      },
    },
    {
      title: "Quebra ou não quebra?",
      short: "Incompatível?",
      tag: "ideia",
      body: [
        "<b>Incompatíveis:</b> remover um campo da resposta, mudar as restrições de um campo, <b>adicionar um campo obrigatório</b> na requisição. <b>Normalmente compatíveis:</b> adicionar um campo à resposta (os consumidores ignoram o que não conhecem), adicionar um campo <i>opcional</i> à requisição. Remover um campo de requisição, às vezes, também quebra.",
        "Pergunte: o que o consumidor precisará fazer por causa da mudança? Se a resposta for &quot;algo&quot;, é incompatível.",
      ],
      idea: "Tirar ou apertar quebra. Acrescentar opcional normalmente não.",
      scene: {
        nodes: { doc: null, v2: null },
        flows: [f("v1", "cons", "remove campo", "bad", 1), f("v1", "cons", "adiciona campo", "ok", 1)],
        metrics: [m("Remover da resposta", "quebra", "bad"), m("Obrigatório novo na entrada", "quebra", "bad"), m("Opcional novo", "compatível", "ok")],
      },
    },
    {
      title: "Mudança coordenada",
      short: "Coordenada",
      tag: "ideia",
      body: [
        "Em APIs <b>internas</b>, onde você fala com todos os consumidores, pode ser mais limpo mudar sem compatibilidade e <b>coordenar o lançamento</b>. O custo escondido é a coordenação: calendários de release, janelas de deploy e a necessidade de lançar produtor e consumidor ao mesmo tempo.",
        "Funciona bem quando o impacto é conhecido e pequeno e quando o custo de coordenar é menor que o das alternativas. Para APIs públicas, parta do princípio de que existe um consumidor que você não conhece.",
      ],
      scene: {
        nodes: { v2: null, v1: { badge: "v1 muda" }, doc: { badge: "janela combinada" } },
        flows: [f("doc", "cons", "avisa os times", "ok", 1), f("v1", "cons", "deploy junto", "ok", 2)],
        metrics: [m("Serve para", "APIs internas", "info"), m("Custo", "coordenar", "warn")],
      },
    },
    {
      title: "Várias versões e media types",
      short: "Versões",
      tag: "ideia",
      body: [
        "<b>Múltiplas versões</b>: a v1 continua e a v2 nasce (<code>/v1/jobs</code>, <code>/v2/jobs</code>). Os consumidores migram quando puderem, e você mantém as duas por um período. É claro, mas dobra o que você precisa manter.",
        "<b>Media types</b>: a versão do schema viaja no <code>Accept</code> (<code>application/vnd.petsitter.v2+json</code>) e a URL não muda. É mais fino, porém mais difícil de testar e documentar. Escolha uma estratégia só e use-a em toda a API.",
      ],
      watch: "Cada versão viva é código, testes, segurança e suporte a manter.",
      scene: {
        nodes: { doc: null, v1: { badge: "/v1/jobs" }, v2: { badge: "/v2/jobs" } },
        flows: [f("cons", "v1", "ainda na v1", "req", 2), f("cons", "v2", "migrando", "ok", 2)],
        metrics: [m("Versões vivas", "2", "warn"), m("Migração", "no ritmo do cliente", "ok"), m("Custo", "dobra a manutenção", "warn")],
      },
    },
    {
      title: "Adicionar e depreciar",
      short: "Depreciar",
      tag: "solução",
      body: [
        "A abordagem mais barata: <b>adicione</b> o novo campo (<code>pets</code>) <b>sem remover</b> o antigo, marque o antigo como <code>deprecated: true</code> no OpenAPI, avise com prazo e acompanhe o uso por métricas. Só depois de ninguém usar, remova (use os headers <code>Deprecation</code> e <code>Sunset</code>).",
        "Prefira, desde o início, respostas em objeto (e não arrays soltos) e campos opcionais: o contrato fica extensível sem quebrar. Isso é consistência pré-lançamento que evita versões futuras.",
      ],
      idea: "Expandir, depreciar, medir e só então remover.",
      scene: {
        nodes: { v2: null, v1: { badge: "dog (deprecated) + pets" }, doc: { badge: "Sunset: 6 meses" } },
        flows: [f("v1", "cons", "dog e pets", "ok", 2), f("doc", "cons", "migre até a data", "ok", 1)],
        metrics: [m("Campo antigo", "deprecated", "warn"), m("Campo novo", "pets", "ok"), m("Quebras", "0", "ok")],
      },
    },
    {
      title: "Resumo: o checklist de lançamento",
      short: "Checklist",
      tag: "resumo",
      body: [
        "Antes de lançar, passe por uma lista: <b>API funcionando</b> (testes passando), <b>consistente</b> (nomes, paginação, erros), <b>documentada</b> e comunicada, <b>segura</b> (controle de acesso testado, WAF ou proteção de borda, ambientes de teste protegidos, erros sem vazamento), <b>com estratégia de mudança</b> definida, <b>monitorada</b> (métricas e alertas), com <b>roadmap</b> visível e a decisão sobre <b>o que lançar</b> agora.",
        "Depois do lançamento, meça o uso, responda rápido a problemas e comunique o que vem a seguir. Confiança para lançar vem de ter feito essas perguntas antes.",
      ],
      idea: "Lançar é o começo. A confiança vem de responder o checklist antes.",
      scene: {
        nodes: { v2: null, v1: { badge: "pronta para lançar" }, doc: { badge: "docs e roadmap" } },
        flows: [line("cons", "v1"), line("v1", "doc")],
        metrics: [m("Funciona e é consistente", "sim", "ok"), m("Segura e monitorada", "sim", "ok"), m("Mudança e docs", "planejadas", "ok")],
      },
    },
  ],
};
