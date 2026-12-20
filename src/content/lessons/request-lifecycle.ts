import type { Lesson } from "../types";

export const requestLifecycle: Lesson = {
  slug: "ciclo-da-requisicao",
  module: "fundamentos",
  title: "Como uma requisição viaja",
  summary: "Siga uma chamada de API salto a salto e descubra onde o tempo realmente vai.",
  level: "Iniciante",
  minutes: 10,
  keywords: ["dns", "tls", "latência", "http", "request", "response", "tcp"],
  learn: [
    "O que o DNS faz e por que ele é cacheado",
    "Por que abrir uma conexão custa viagens de ida e volta",
    "O caminho: cliente, API, banco e de volta",
    "Onde o tempo de uma chamada realmente é gasto",
    "Casos: uma query lenta e um usuário distante",
  ],
  baseNodes: [
    { id: "app", kind: "client", label: "App", x: 110, y: 220, badge: "no navegador" },
    { id: "dns", kind: "doc", label: "DNS", x: 400, y: 70, badge: "nomes → IPs" },
    { id: "api", kind: "server", label: "API", x: 400, y: 220, badge: "api.loja.example" },
    { id: "db", kind: "db", label: "Banco", x: 690, y: 220, badge: "pedidos" },
  ],
  steps: [
    {
      title: "Usuários dizem que a loja está lenta",
      short: "O problema",
      tag: "problema",
      body: [
        "Antes de acelerar qualquer coisa, é preciso saber <b>onde o tempo é gasto</b>. Vamos seguir uma única chamada: o app pede <code>GET /pedidos/42</code> para a API.",
        "Cada seta que você verá é uma conversa entre duas máquinas, e cada conversa custa tempo.",
      ],
      idea: "Uma chamada de API é uma cadeia de conversas. O tempo total é a soma delas.",
      scene: {
        nodes: { dns: null, db: { tone: "dim" }, api: { tone: "dim" } },
        metrics: [
          { label: "DNS", value: "—" },
          { label: "Conexão", value: "—" },
          { label: "API + banco", value: "—" },
          { label: "Total", value: "—" },
        ],
      },
    },
    {
      title: "Achar o endereço (DNS)",
      short: "DNS",
      tag: "ideia",
      body: [
        "O app só conhece o nome <code>api.loja.example</code>. Ele pergunta ao <b>DNS</b> qual é o endereço IP. A resposta costuma ficar em cache por minutos ou horas, então na maioria das chamadas esse passo é quase de graça.",
      ],
      idea: "DNS traduz nome em IP. O TTL do registro diz por quanto tempo a resposta pode ser reaproveitada.",
      scene: {
        nodes: { db: { tone: "dim" } },
        flows: [
          { from: "app", to: "dns", label: "api.loja.example?", tone: "req" },
          { from: "dns", to: "app", label: "203.0.113.7", tone: "res", count: 1 },
        ],
        metrics: [
          { label: "DNS", value: "20 ms", tone: "info" },
          { label: "Conexão", value: "—" },
          { label: "API + banco", value: "—" },
          { label: "Total", value: "20 ms" },
        ],
      },
    },
    {
      title: "Abrir uma conexão",
      short: "Conexão",
      tag: "ideia",
      body: [
        "Antes de enviar dados, cliente e servidor se cumprimentam: o handshake do <b>TCP</b> e, em HTTPS, o do <b>TLS</b>. São de uma a três viagens de ida e volta antes do primeiro byte útil.",
        "Quanto mais longe o servidor, mais cara cada viagem.",
      ],
      idea: "Reutilizar conexões (keep-alive, HTTP/2) evita pagar esse custo em toda chamada.",
      scene: {
        nodes: { db: { tone: "dim" } },
        flows: [
          { from: "app", to: "api", label: "TCP + TLS", tone: "req" },
          { from: "api", to: "app", label: "pronto", tone: "res", count: 1 },
        ],
        metrics: [
          { label: "DNS", value: "20 ms", tone: "dim" },
          { label: "Conexão", value: "60 ms", tone: "info" },
          { label: "API + banco", value: "—" },
          { label: "Total", value: "80 ms" },
        ],
      },
    },
    {
      title: "Enviar a requisição",
      short: "Requisição",
      tag: "ideia",
      body: [
        "Agora vai o pedido de verdade: método, caminho, headers e, às vezes, um corpo (payload).",
      ],
      idea: "A requisição inclui o método (<code>GET</code>), o caminho e headers como <code>Authorization</code>.",
      scene: {
        nodes: { db: { tone: "dim" } },
        flows: [{ from: "app", to: "api", label: "GET /pedidos/42", tone: "req", count: 3 }],
        metrics: [
          { label: "DNS", value: "20 ms", tone: "dim" },
          { label: "Conexão", value: "60 ms", tone: "dim" },
          { label: "API + banco", value: "…", tone: "info" },
          { label: "Total", value: "80 ms+" },
        ],
      },
    },
    {
      title: "A API consulta o banco",
      short: "Banco",
      tag: "ideia",
      body: [
        "A API valida o token, monta a consulta e pergunta ao banco de dados. Esse trecho costuma ser <b>o maior pedaço</b> do tempo do servidor.",
      ],
      watch: "Uma consulta sem índice pode transformar milissegundos em segundos quando a tabela cresce.",
      scene: {
        nodes: { api: { load: 35 }, db: { load: 40 } },
        flows: [
          { from: "api", to: "db", label: "SELECT ...", tone: "req" },
          { from: "db", to: "api", label: "linhas", tone: "res", count: 1 },
        ],
        metrics: [
          { label: "DNS", value: "20 ms", tone: "dim" },
          { label: "Conexão", value: "60 ms", tone: "dim" },
          { label: "API + banco", value: "45 ms", tone: "info" },
          { label: "Total", value: "125 ms" },
        ],
      },
    },
    {
      title: "A resposta volta para casa",
      short: "Resposta",
      tag: "ideia",
      body: [
        "A API serializa o resultado em JSON e responde com um status, por exemplo <code>200 OK</code>. O app recebe, interpreta e desenha a tela.",
      ],
      idea: "Status code e corpo contam ao cliente o que aconteceu. Isso é parte do contrato da API.",
      scene: {
        nodes: { api: { load: 20 } },
        flows: [{ from: "api", to: "app", label: "200 OK + JSON", tone: "res", count: 3 }],
        metrics: [
          { label: "DNS", value: "20 ms", tone: "dim" },
          { label: "Conexão", value: "60 ms", tone: "dim" },
          { label: "API + banco", value: "45 ms", tone: "dim" },
          { label: "Total", value: "150 ms", tone: "ok" },
        ],
      },
    },
    {
      title: "Caso: uma query lenta",
      short: "Query lenta",
      tag: "caso",
      body: [
        "Um índice sumiu e a consulta agora lê a tabela inteira. O banco passa a demorar 900 ms e a API fica esperando, segurando uma conexão e memória.",
        "Quando muitas chamadas fazem isso ao mesmo tempo, o problema deixa de ser só lentidão e vira fila.",
      ],
      watch: "Lentidão no banco se espalha: threads presas na API, timeouts no cliente e retries que pioram tudo.",
      scene: {
        nodes: { db: { tone: "bad", load: 96, badge: "scan completo" }, api: { tone: "warn", load: 70 } },
        flows: [
          { from: "app", to: "api", label: "GET /pedidos", tone: "req" },
          { from: "api", to: "db", label: "espera 900 ms", tone: "bad", count: 1 },
        ],
        metrics: [
          { label: "DNS", value: "20 ms", tone: "dim" },
          { label: "Conexão", value: "60 ms", tone: "dim" },
          { label: "API + banco", value: "945 ms", tone: "bad" },
          { label: "Total", value: "1,0 s", tone: "bad" },
        ],
      },
    },
    {
      title: "Caso: um usuário em Sydney",
      short: "Distância",
      tag: "caso",
      body: [
        "O servidor está em São Paulo e o usuário em Sydney. A luz leva ~160 ms só de ida e volta, e o handshake faz isso várias vezes antes do primeiro byte.",
        "Nenhuma otimização de código resolve a física. Aproximar os dados do usuário, com CDN ou réplicas regionais, resolve.",
      ],
      idea: "Latência de rede é um piso. Para reduzi-la, aproxime o servidor ou reduza o número de viagens.",
      scene: {
        nodes: { app: { badge: "Sydney" }, api: { badge: "São Paulo" } },
        flows: [{ from: "app", to: "api", label: "~160 ms por viagem", tone: "low", count: 2 }],
        metrics: [
          { label: "DNS", value: "30 ms", tone: "dim" },
          { label: "Conexão", value: "480 ms", tone: "warn" },
          { label: "API + banco", value: "45 ms", tone: "dim" },
          { label: "Total", value: "~0,7 s", tone: "warn" },
        ],
      },
    },
    {
      title: "Onde o tempo foi",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Uma chamada simples tem quatro partes: <b>DNS</b>, <b>conexão</b>, <b>trabalho do servidor</b> e <b>download</b>. Medir cada parte mostra onde otimizar.",
        "Nas próximas lições vamos ver como balancear carga, usar cache e proteger a API quando o tráfego cresce.",
      ],
      idea: "Meça antes de otimizar. O gargalo quase nunca está onde você supõe.",
      scene: {
        flows: [
          { from: "app", to: "api", tone: "req", still: true },
          { from: "api", to: "db", tone: "req", still: true },
        ],
        metrics: [
          { label: "DNS", value: "13%", tone: "info" },
          { label: "Conexão", value: "40%", tone: "info" },
          { label: "API + banco", value: "30%", tone: "info" },
          { label: "Download", value: "17%", tone: "info" },
        ],
      },
    },
  ],
};
