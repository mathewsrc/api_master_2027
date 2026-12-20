import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const designSeguroDeSchemas: Lesson = {
  slug: "design-seguro-de-schemas",
  module: "segdesign",
  title: "Design seguro: identificadores, entradas e schemas",
  summary: "A segurança começa no contrato: IDs imprevisíveis, entradas limitadas, schemas fechados e campos do servidor somente leitura.",
  level: "Avançado",
  minutes: 13,
  keywords: ["schema", "additionalProperties", "readOnly", "uuid", "enumeração", "validação", "maxLength", "pattern", "openapi", "design seguro", "injection"],
  learn: [
    "Identificadores previsíveis e enumeração de recursos",
    "Entrada sem restrição: o principal vetor de ataque",
    "Propriedades opcionais e adicionais: o schema flexível",
    "Campos do servidor não pertencem à entrada",
    "Fluxos de negócio desenhados para resistir a abuso",
  ],
  baseNodes: [
    { id: "atk", kind: "attacker", label: "Atacante", x: 100, y: 220 },
    { id: "api", kind: "server", label: "API de pedidos", x: 390, y: 220 },
    { id: "db", kind: "db", label: "Banco", x: 680, y: 220 },
    { id: "spec", kind: "doc", label: "Contrato OpenAPI", x: 390, y: 60 },
  ],
  steps: [
    {
      title: "O desenho decide a superfície",
      short: "Problema",
      tag: "problema",
      body: [
        "O contrato da API descreve exatamente o que ela faz, quais restrições aplica e qual é a superfície de ataque. Um contrato frouxo (campos sem limite, schemas abertos, IDs previsíveis) é um convite.",
        "Pense no <b>design seguro</b> como a primeira camada de defesa. Cada decisão a seguir fecha uma classe inteira de ataques antes de existir código.",
      ],
      scene: {
        nodes: { spec: { tone: "warn", badge: "frouxo" } },
        flows: [f("atk", "api", "entradas livres", "bad", 2), f("api", "db", undefined, "bad", 1)],
        metrics: [m("Contrato", "sem restrições", "bad"), m("Superfície", "grande", "warn")],
      },
    },
    {
      title: "IDs previsíveis",
      short: "IDs",
      tag: "ideia",
      body: [
        "Se um pedido recebe o id <code>1</code> e o seguinte o id <code>2</code>, o atacante percorre <code>/pedidos/3</code>, <code>/pedidos/4</code>... É a <b>enumeração de recursos</b>. Se faltar a checagem de propriedade (BOLA), ele lê tudo; se não faltar, ainda descobre quantos pedidos a empresa tem.",
        "Use identificadores <b>não sequenciais</b>, como UUIDs. Mas lembre: ID imprevisível reduz a enumeração, <b>não substitui</b> a checagem de autorização.",
      ],
      watch: "UUID dificulta o palpite. Só a autorização impede o acesso.",
      scene: {
        nodes: { db: null, api: { badge: "ids 1, 2, 3…" } },
        flows: [f("atk", "api", "GET /pedidos/3", "bad", 1), f("atk", "api", "GET /pedidos/4", "bad", 1), f("api", "atk", "200", "bad", 1)],
        metrics: [m("Padrão do id", "sequencial", "bad"), m("Enumeração", "trivial", "bad"), m("Correção", "UUID + autorização", "ok")],
      },
    },
    {
      title: "Entrada sem limite",
      short: "Entrada livre",
      tag: "ideia",
      body: [
        "Toda operação recebe entrada: corpo, query, path e headers. Sem restrição, o atacante coloca qualquer valor: um <code>perPage=1000000</code> para esgotar o servidor, texto com SQL no filtro, strings gigantes.",
        "No contrato, <b>restrinja tudo</b>: <code>type</code>, <code>format</code>, <code>minimum</code> e <code>maximum</code> para números, <code>maxLength</code> e <code>pattern</code> para textos, <code>enum</code> para valores fixos, <code>maxItems</code> para listas. E aplique as mesmas restrições no servidor.",
      ],
      idea: "Se um campo não tem limite no contrato, o limite é a imaginação do atacante.",
      scene: {
        nodes: { db: { tone: "warn" }, spec: { tone: "ok", badge: "maxLength · pattern · enum" } },
        flows: [f("atk", "api", "perPage=999999", "bad", 2), f("api", "atk", "422 acima do máximo", "bad", 1)],
        metrics: [m("perPage", "1 a 100", "ok"), m("Texto", "maxLength 1000", "ok"), m("Status", "enum fechado", "ok")],
      },
    },
    {
      title: "Schema aberto",
      short: "Schema aberto",
      tag: "ideia",
      body: [
        "Duas armadilhas do JSON Schema: <b>propriedades opcionais demais</b> e <b>propriedades adicionais</b>. Por padrão, um objeto aceita campos que o schema não declara. O pedido <code>{&quot;product&quot;, &quot;quantity&quot;}</code> também aceita <code>&quot;foo&quot;: &quot;bar&quot;</code>.",
        "Isso abre a porta para o mass assignment e para ataques que dependem de campos inesperados. Declare as propriedades obrigatórias em <code>required</code> e feche o objeto com <code>additionalProperties: false</code>.",
      ],
      watch: "Um schema que aceita &quot;qualquer outra coisa&quot; é um schema sem validação.",
      scene: {
        nodes: { db: null, spec: { badge: "additionalProperties: false" } },
        flows: [f("atk", "api", "{product, quantity, role}", "bad", 2), f("api", "atk", "422 campo extra", "bad", 1)],
        metrics: [m("Campos declarados", "product, quantity", "ok"), m("Campos extras", "rejeitados", "ok")],
      },
    },
    {
      title: "Campos do servidor",
      short: "Somente leitura",
      tag: "ideia",
      body: [
        "Toda API tem <b>propriedades do servidor</b>: <code>id</code>, <code>status</code>, datas de criação, saldo. O usuário as lê, mas não deve escrevê-las. Se elas aparecem no schema de entrada, viram uma porta para manipulação.",
        "No OpenAPI, marque-as com <code>readOnly: true</code> (e senhas com <code>writeOnly: true</code>, aceitas na entrada e nunca devolvidas). Melhor ainda: use schemas separados para entrada e saída.",
      ],
      idea: "readOnly para o que o servidor devolve. writeOnly para o que o usuário só envia.",
      scene: {
        nodes: { db: null, spec: { badge: "id, status: readOnly" } },
        flows: [f("atk", "api", "{status: \"paid\"}", "bad", 2), f("api", "atk", "ignorado ou 422", "bad", 1)],
        metrics: [m("id", "readOnly", "ok"), m("status", "readOnly", "ok"), m("senha", "writeOnly", "ok")],
      },
    },
    {
      title: "Fluxos que resistem a abuso",
      short: "Fluxos",
      tag: "ideia",
      body: [
        "Operações não vivem sozinhas: comprar um item é navegar, ver detalhes, pôr no carrinho, finalizar e pagar. Atacar fluxos de negócio é a maior fatia dos ataques a APIs em alguns relatórios do setor, e ainda se sabe pouco sobre protegê-los.",
        "No design, defina o <b>fluxo esperado</b> e faça o servidor exigir a ordem: o checkout só aceita um carrinho do próprio usuário; o código de desconto só vale uma vez; a etapa seguinte só abre se a anterior foi concluída. Combine com limites e monitoramento por fluxo.",
      ],
      scene: {
        nodes: { spec: { badge: "fluxo documentado" }, atk: { badge: "pula etapas" } },
        flows: [f("atk", "api", "POST /checkout (sem carrinho)", "bad", 2), f("api", "atk", "409 fluxo inválido", "bad", 1), line("api", "db")],
        metrics: [m("Ordem das etapas", "exigida", "ok"), m("Desconto", "uso único", "ok"), m("Monitoramento", "por fluxo", "info")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Um contrato seguro tem <b>IDs imprevisíveis</b>, <b>entradas limitadas</b>, <b>schemas fechados</b>, <b>campos do servidor readOnly</b> e <b>fluxos que exigem a ordem certa</b>. Tudo isso fica documentado no OpenAPI.",
        "E o contrato só vale se o servidor o cumprir: teste a implementação contra ele (próximas lições) e faça lint de segurança na especificação, como o ruleset OWASP do Spectral.",
      ],
      idea: "Design seguro é barato no começo e caro de consertar depois.",
      scene: {
        nodes: { spec: { badge: "lint OWASP" }, api: { tone: "ok" } },
        flows: [line("atk", "api"), line("api", "db"), line("spec", "api")],
        metrics: [m("IDs", "UUID", "ok"), m("Entradas", "limitadas", "ok"), m("Schemas", "fechados", "ok"), m("Servidor", "readOnly", "ok")],
      },
    },
  ],
};
