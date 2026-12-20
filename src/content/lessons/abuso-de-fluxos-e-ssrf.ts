import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const abusoDeFluxosESsrf: Lesson = {
  slug: "abuso-de-fluxos-e-ssrf",
  module: "segdesign",
  title: "Fluxos de negócio, recursos e SSRF",
  summary: "Bots que esgotam o estoque, requisições que derrubam o servidor e URLs que transformam a API em ponte para a rede interna.",
  level: "Avançado",
  minutes: 12,
  keywords: ["ssrf", "webhook", "scalping", "bot", "fluxo de negócio", "dos", "ddos", "consumo de recursos", "allowlist", "captcha", "metadata"],
  learn: [
    "Fluxos de negócio sensíveis e o abuso em escala",
    "Consumo irrestrito de recursos, DoS e custo na nuvem",
    "SSRF: o servidor fazendo a chamada do atacante",
    "Webhooks e URLs de avatar como vetores",
    "Como bloquear SSRF com listas e isolamento",
  ],
  baseNodes: [
    { id: "bot", kind: "bot", label: "Bot / atacante", x: 100, y: 220 },
    { id: "api", kind: "server", label: "API", x: 390, y: 220 },
    { id: "db", kind: "db", label: "Estoque", x: 680, y: 330 },
    { id: "int", kind: "service", label: "Serviço interno", x: 680, y: 110 },
    { id: "ext", kind: "cdn", label: "Site do atacante", x: 100, y: 60 },
  ],
  steps: [
    {
      title: "Esgotando o estoque",
      short: "Scalping",
      tag: "problema",
      body: [
        "Quem tentou comprar um console no lançamento ou um ingresso de show famoso já viu: tudo esgotado em segundos. O responsável costuma ser um <b>bot</b> que consulta a API a cada poucos segundos, de IPs diferentes, e compra o estoque inteiro para revender (<b>scalping</b>).",
        "É a categoria <b>fluxos de negócio sensíveis</b> da OWASP: um fluxo que o atacante explora em benefício próprio e prejuízo do negócio. Mesmo uma API sem bug técnico pode ser abusada assim.",
      ],
      scene: {
        nodes: { ext: null, int: null, db: { tone: "bad", badge: "estoque: 0", load: 100 } },
        flows: [f("bot", "api", "GET /catalogo?filtro=ps5", "bad", 3), f("bot", "api", "POST /pedidos x 500", "bad", 3), f("api", "db", undefined, "bad", 2)],
        metrics: [m("Estoque", "esgotado em 4 s", "bad"), m("Clientes reais", "sem acesso", "bad")],
      },
    },
    {
      title: "Defesas por fluxo",
      short: "Defesas",
      tag: "solução",
      body: [
        "Combine camadas: <b>rate limiting</b> por cliente e por fluxo, <b>desafios</b> como CAPTCHA no ponto crítico, limite de quantidade por conta e por cartão, verificação de que o usuário é real (e não uma conta recém-criada) e <b>monitoramento</b> de padrões como consultas repetidas.",
        "Em programas de indicação, valide a autenticidade do convidado, senão um usuário convida milhares de contas falsas e acumula recompensas sem fim. Decida o que é aceitável: em fase de crescimento, algum abuso pode ser um risco aceito.",
      ],
      idea: "Proteja o fluxo, não só a rota. O abuso está na soma das chamadas.",
      scene: {
        nodes: { ext: null, int: null, bot: { badge: "detectado" }, api: { tone: "ok", badge: "limite + captcha" } },
        flows: [f("bot", "api", "500 pedidos", "bad", 3), f("api", "bot", "429 / captcha", "bad", 2), f("api", "db", "1 por conta", "ok", 1)],
        metrics: [m("Por conta", "1 unidade", "ok"), m("Desafio", "captcha no checkout", "ok"), m("Estoque", "preservado", "ok")],
      },
    },
    {
      title: "Consumo irrestrito de recursos",
      short: "DoS",
      tag: "ideia",
      body: [
        "O caso clássico é o <b>DoS</b> (e o DDoS, distribuído): muitas requisições simultâneas esgotam o servidor. Em plataformas que escalam sem limite, como funções serverless, o ataque pode <b>explodir a conta de nuvem</b> em vez de derrubar o serviço.",
        "Defesa em camadas: serviços de proteção na borda (CDN, WAF) contra volume, <b>rate limiting</b> por cliente, limites de tamanho de corpo, de página e de tempo de execução, e orçamento e alertas de custo.",
      ],
      watch: "Nada no código impede o ataque se a infraestrutura escala sem teto. Defina tetos.",
      scene: {
        nodes: { ext: null, int: null, db: null, api: { tone: "bad", load: 99 } },
        flows: [f("bot", "api", "100.000 req/s de milhares de IPs", "bad", 4)],
        metrics: [m("CPU", "99%", "bad"), m("Conta de nuvem", "dispara", "bad"), m("Defesa", "borda + limites + teto de custo", "info")],
      },
    },
    {
      title: "SSRF: a API como ponte",
      short: "SSRF",
      tag: "ideia",
      body: [
        "<b>SSRF</b> (Server-Side Request Forgery) é a capacidade de fazer o <b>servidor</b> disparar requisições para serviços internos e externos. O vetor típico é uma URL fornecida pelo usuário que o servidor precisa chamar: a URL do avatar, a URL de um webhook.",
        "Um cliente configura o webhook de &quot;pagamento aprovado&quot; apontando para <code>http://10.0.0.5:5432</code> ou <code>http://localhost:8080/admin</code>. As respostas e os erros revelam a arquitetura interna: um PostgreSQL aqui, um Jenkins ali. Também dá para varrer portas e ler metadados de nuvem.",
      ],
      scene: {
        nodes: { db: null, bot: { kind: "attacker", label: "Atacante" }, ext: null, int: { tone: "bad", badge: "10.0.0.5 · rede privada" } },
        flows: [f("bot", "api", "webhook → 10.0.0.5", "bad", 2), f("api", "int", "a API chama por ele", "bad", 2), f("int", "api", "responde", "bad", 1)],
        metrics: [m("Quem fez a chamada", "o seu servidor", "bad"), m("Alcance", "rede privada", "bad"), m("Vazamento", "arquitetura e dados", "bad")],
      },
    },
    {
      title: "Bloqueando SSRF",
      short: "Defesa SSRF",
      tag: "solução",
      body: [
        "A melhor defesa é <b>eliminar</b> a funcionalidade, se ela não for essencial. Se for, valide a URL: aceite só <code>https</code>, compare o host com uma <b>lista de permissões</b> e resolva o DNS para recusar endereços privados, <i>loopback</i> e de metadados (<code>169.254.169.254</code>). Não siga redirecionamentos às cegas.",
        "Reforce com rede: o serviço que faz chamadas externas roda numa sub-rede sem acesso ao interno (saída por um proxy com regras), e <b>não devolva</b> ao usuário a resposta crua da URL chamada.",
      ],
      idea: "Lista de permissões, DNS resolvido e rede isolada: três barreiras para a mesma falha.",
      scene: {
        nodes: { db: null, bot: { kind: "attacker", label: "Atacante" }, ext: null, int: { tone: "ok", badge: "inalcançável" }, api: { badge: "valida a URL" } },
        flows: [f("bot", "api", "webhook → 10.0.0.5", "bad", 2), f("api", "bot", "422 host não permitido", "bad", 1)],
        metrics: [m("Esquema", "só https", "ok"), m("Hosts", "lista de permissões", "ok"), m("IP privado", "recusado", "ok")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Três perguntas de proteção: <b>quem pode repetir este fluxo mil vezes?</b> (limites e desafios), <b>quanto este cliente pode consumir?</b> (tetos e rate limiting) e <b>para onde meu servidor pode chamar?</b> (lista de permissões e rede isolada).",
        "Em todas, vale o mesmo método da modelagem de ameaças: ache o fluxo, imagine o abuso e escolha entre mitigar, eliminar, transferir ou aceitar.",
      ],
      scene: {
        nodes: { bot: { badge: "limitado" }, int: { tone: "ok" }, api: { tone: "ok" } },
        flows: [line("bot", "api", "low"), line("api", "db"), line("api", "int")],
        metrics: [m("Fluxos", "limitados e monitorados", "ok"), m("Recursos", "com teto", "ok"), m("Chamadas de saída", "só o permitido", "ok")],
      },
    },
  ],
};
