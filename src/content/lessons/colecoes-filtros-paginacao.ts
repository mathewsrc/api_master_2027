import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const colecoesFiltrosPaginacao: Lesson = {
  slug: "colecoes-filtros-paginacao",
  module: "openapi",
  title: "Coleções: filtros, paginação e ordenação",
  summary: "Como projetar endpoints de lista que escalam: filtros de seleção e de projeção, paginação por offset ou cursor e ordenação previsível.",
  level: "Intermediário",
  minutes: 12,
  keywords: ["paginação", "cursor", "offset", "limit", "filtros", "ordenação", "sort", "fields", "projeção", "coleção", "page", "per_page"],
  learn: [
    "Filtros de seleção e de projeção",
    "Paginação por offset ou página",
    "Paginação por cursor e quando preferi-la",
    "Ordenação por campo e direção",
    "Responder com um objeto, não um array solto",
  ],
  baseNodes: [
    { id: "app", kind: "client", label: "Aplicativo", x: 100, y: 220 },
    { id: "api", kind: "server", label: "GET /jobs", x: 390, y: 220 },
    { id: "db", kind: "db", label: "100.000 jobs", x: 680, y: 220 },
    { id: "spec", kind: "doc", label: "Contrato", x: 390, y: 60 },
  ],
  steps: [
    {
      title: "A lista que nunca acaba",
      short: "Problema",
      tag: "problema",
      body: [
        "Um endpoint <code>GET /jobs</code> que devolve tudo funciona com 20 itens. Com 100.000, a resposta demora, estoura memória no servidor e no cliente, e qualquer consulta pode ser usada para esgotar recursos.",
        "Coleções precisam de três ferramentas desde o início: <b>filtrar</b> (quais), <b>paginar</b> (quantos por vez) e <b>ordenar</b> (em que ordem).",
      ],
      scene: {
        nodes: { spec: null, api: { tone: "bad", load: 95 }, db: { tone: "warn" } },
        flows: [f("app", "api", "GET /jobs", "req", 1), f("api", "app", "100.000 itens", "bad", 4)],
        metrics: [m("Resposta", "50 MB", "bad"), m("Tempo", "12 s", "bad")],
      },
    },
    {
      title: "Filtros",
      short: "Filtros",
      tag: "ideia",
      body: [
        "Há dois tipos. O filtro de <b>seleção</b> escolhe <i>quais recursos</i> voltam: <code>GET /reviews?maxRating=3</code>. Mantenha o parâmetro opcional para que o mesmo endpoint sirva com e sem filtro, e use nomes previsíveis (<code>minRating</code> e <code>maxRating</code> para intervalos).",
        "O filtro de <b>projeção</b> escolhe <i>quais campos</i> voltam, por exemplo <code>?fields=name,email</code>. Só vale a pena com schemas grandes; se você precisa muito dele, talvez o recurso esteja grande demais e deva ser dividido.",
      ],
      idea: "Seleção reduz as linhas. Projeção reduz as colunas.",
      scene: {
        nodes: { spec: { badge: "query: status, maxPay" } },
        flows: [f("app", "api", "?status=aberto&maxPay=50", "req", 2), f("api", "db", "WHERE …", "req", 1), f("api", "app", "312 itens", "res", 2)],
        metrics: [m("Seleção", "?status=aberto", "info"), m("Projeção", "?fields=id,titulo", "info"), m("Resultado", "só o que interessa", "ok")],
      },
    },
    {
      title: "Offset e página",
      short: "Offset",
      tag: "ideia",
      body: [
        "Na paginação por <b>offset</b>, você manda <code>limit</code> (quantos) e <code>offset</code> (quantos pular); na por <b>página</b>, <code>per_page</code> e <code>page</code>. Defina um valor padrão para o limite e um <b>máximo</b> que a API aceita.",
        "É simples e permite &quot;pular para a página 7&quot;. O problema: o offset conta a partir do começo do conjunto completo. Se alguém publica um item novo enquanto você pagina, os itens se deslocam e você vê duplicados ou perde itens. Em tabelas enormes, pular milhares de linhas também custa caro.",
      ],
      watch: "Sem limite máximo, um cliente pede <code>limit=10000000</code> e derruba o servidor.",
      scene: {
        nodes: { spec: { badge: "limit ≤ 100" } },
        flows: [f("app", "api", "?limit=20&offset=40", "req", 2), f("api", "app", "itens 41–60", "res", 2)],
        metrics: [m("limit", "padrão 20, máximo 100", "info"), m("offset", "quantos pular", "info"), m("Risco", "itens deslocados", "warn")],
      },
    },
    {
      title: "Cursor",
      short: "Cursor",
      tag: "solução",
      body: [
        "Na paginação por <b>cursor</b>, a resposta traz um ponteiro opaco para a próxima página (<code>next_cursor</code>) e o cliente o devolve: <code>?limit=20&amp;cursor=abc</code>. O cursor marca <i>onde você parou</i>, então novos itens não deslocam a leitura, e o banco usa um índice em vez de pular linhas.",
        "É a melhor escolha para feeds, rolagem infinita e conjuntos grandes. Em troca, perde-se o &quot;ir para a página 7&quot;. Na resposta, informe também se há mais páginas.",
      ],
      idea: "Offset diz &quot;pule N&quot;. Cursor diz &quot;continue daqui&quot;.",
      scene: {
        nodes: { spec: { badge: "next_cursor" } },
        flows: [f("app", "api", "?limit=20&cursor=abc", "req", 2), f("api", "app", "20 itens + next_cursor", "res", 2)],
        metrics: [m("Estável", "novos itens não deslocam", "ok"), m("Custo", "usa índice", "ok"), m("Limite", "sem pular de página", "warn")],
      },
    },
    {
      title: "Ordenação",
      short: "Ordenação",
      tag: "ideia",
      body: [
        "Toda coleção tem uma ordem. Se o consumidor puder mudá-la, são necessárias duas informações: o <b>campo</b> e a <b>direção</b>. Escolha um estilo e mantenha-o em toda a API, por exemplo <code>?sort=-created_at,title</code> (o <code>-</code> indica decrescente) ou <code>?sort=created_at&amp;order=desc</code>.",
        "Só permita ordenar por campos simples (texto, número, data) e <b>indexados</b>. Para paginação estável, adicione um critério de desempate único, como o id.",
      ],
      scene: {
        nodes: { spec: { badge: "sort: campo + direção" } },
        flows: [f("app", "api", "?sort=-created_at", "req", 2), f("api", "app", "mais novos primeiro", "res", 2)],
        metrics: [m("Campo", "simples e indexado", "info"), m("Direção", "asc ou desc", "info"), m("Desempate", "id", "info")],
      },
    },
    {
      title: "Resumo: o formato da resposta",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Responda com um <b>objeto</b> que carrega a lista, em vez de um array solto: <code>{&quot;items&quot;: [...], &quot;next_cursor&quot;: &quot;abc&quot;}</code>. Adicionar metadados de paginação depois, a um array solto, quebra todos os clientes (e seria uma mudança incompatível).",
        "Decida filtros, paginação e ordenação <b>antes</b> do lançamento, descreva os parâmetros no OpenAPI (com limites mínimo e máximo) e use os mesmos nomes em todas as coleções.",
      ],
      idea: "Pense na coleção como produto: filtrar, paginar e ordenar fazem parte do contrato.",
      scene: {
        nodes: { spec: { badge: "items + next_cursor" } },
        flows: [line("app", "api"), line("api", "db"), line("spec", "api")],
        metrics: [m("Resposta", "objeto com items", "ok"), m("Parâmetros", "no contrato", "ok"), m("Consistência", "mesmos nomes", "ok")],
      },
    },
  ],
};
