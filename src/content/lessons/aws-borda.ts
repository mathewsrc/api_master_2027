import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const awsBorda: Lesson = {
  slug: "aws-borda",
  module: "aws",
  title: "Proteja a borda: WAF, CloudFront e APIs privadas",
  summary: "Camadas na frente da API: filtrar ataques com WAF, absorver tráfego com CloudFront e esconder a API na VPC.",
  level: "Avançado",
  minutes: 11,
  keywords: ["waf", "cloudfront", "shield", "mtls", "private api", "vpc endpoint", "vpc link", "aws", "borda", "ddos"],
  learn: [
    "Por que autenticação sozinha não basta na borda",
    "AWS WAF: regras gerenciadas e rate-based rules",
    "CloudFront na frente da API",
    "mTLS para parceiros e dispositivos",
    "APIs privadas, VPC endpoints e VPC link",
  ],
  baseNodes: [
    { id: "net", kind: "user", label: "Internet", x: 100, y: 220 },
    { id: "cdn", kind: "cdn", label: "CloudFront", x: 390, y: 60 },
    { id: "waf", kind: "gateway", label: "AWS WAF", x: 390, y: 220 },
    { id: "gw", kind: "gateway", label: "API Gateway", x: 680, y: 220 },
    { id: "app", kind: "server", label: "Backend (VPC)", x: 680, y: 380 },
  ],
  steps: [
    {
      title: "Autenticar não é filtrar",
      short: "Problema",
      tag: "problema",
      body: [
        "Seu authorizer só roda depois que a requisição chega. Até lá, scanners testam SQL injection em cada parâmetro, bots tentam milhares de senhas e alguém dispara uma inundação de requisições.",
        "Mesmo as respostas 401 custam: cada chamada consome capacidade e entra na fatura. A borda precisa descartar o lixo antes.",
      ],
      watch: "Uma API autenticada ainda pode sofrer abuso. Autenticação decide o acesso, não o volume nem o formato do ataque.",
      scene: {
        nodes: { cdn: null, waf: null, app: null, gw: { tone: "warn", load: 80 } },
        flows: [f("net", "gw", "scanners + bots", "bad", 4)],
        metrics: [m("Requisições maliciosas", "30%", "bad"), m("Custo", "sobe", "warn"), m("Filtro", "nenhum", "bad")],
      },
    },
    {
      title: "AWS WAF",
      short: "WAF",
      tag: "solução",
      body: [
        "O <b>AWS WAF</b> inspeciona as requisições com regras: grupos <b>gerenciados</b> (SQL injection, XSS, IPs com má reputação), regras por país ou IP e <b>rate-based rules</b>, que bloqueiam IPs que passam de um número de requisições por janela.",
        "Ele se associa a uma <b>REST API</b>, a um CloudFront ou a um ALB. A HTTP API não aceita WAF diretamente, então coloque o CloudFront na frente dela.",
      ],
      idea: "O WAF barra padrões de ataque e volume anormal antes do gateway.",
      scene: {
        nodes: { cdn: null, app: null, waf: { badge: "regras gerenciadas" } },
        flows: [f("net", "waf", "tráfego", "bad", 4), f("waf", "net", "403 · bloqueado", "bad", 2), f("waf", "gw", "tráfego limpo", "ok", 2)],
        metrics: [m("Bloqueadas", "30%", "ok"), m("Rate-based rule", "IP > limite", "info"), m("Backend", "só tráfego limpo", "ok")],
      },
    },
    {
      title: "CloudFront na frente",
      short: "CloudFront",
      tag: "ideia",
      body: [
        "O <b>CloudFront</b> recebe o tráfego em pontos de presença espalhados pelo mundo, mantém conexões otimizadas com a origem e pode <b>cachear</b> respostas de rotas públicas, como catálogos.",
        "O <b>AWS Shield Standard</b> protege automaticamente contra ataques comuns de rede e transporte. Para esconder a origem, exija um header secreto ou use controle de origem, para que ninguém contorne o CloudFront chamando o API Gateway direto.",
      ],
      watch: "Se a URL original do gateway continua aberta, o atacante ignora o WAF e o CloudFront. Feche esse caminho.",
      scene: {
        nodes: { app: null, waf: { badge: "no CloudFront" } },
        flows: [f("net", "cdn", "borda global", "req", 2), f("cdn", "waf", "cache miss", "req", 1), f("waf", "gw", undefined, "ok", 1), f("cdn", "net", "cache hit", "res", 2)],
        metrics: [m("Cache hit", "70%", "ok"), m("Shield Standard", "automático", "ok"), m("Latência", "menor", "ok")],
      },
    },
    {
      title: "mTLS",
      short: "mTLS",
      tag: "ideia",
      body: [
        "Em <b>mutual TLS</b>, o cliente também apresenta um certificado. Você guarda a lista de CAs confiáveis (a <i>truststore</i>) em um bucket S3 e o gateway recusa a conexão de quem não tem um certificado válido.",
        "Funciona bem para <b>parceiros B2B, dispositivos IoT e APIs internas</b>. Está disponível em REST e HTTP APIs (não em WebSocket), com domínio personalizado.",
      ],
      idea: "mTLS prova qual máquina está chamando, antes de qualquer token.",
      scene: {
        nodes: { cdn: null, app: null, waf: null, net: { kind: "client", label: "Parceiro", badge: "certificado cliente" }, gw: { badge: "truststore (S3)" } },
        flows: [f("net", "gw", "handshake mTLS", "req", 2), f("gw", "net", "200 ou handshake falho", "res", 1)],
        metrics: [m("Prova", "certificado do cliente", "ok"), m("Ideal para", "B2B e IoT", "info"), m("Exige", "domínio próprio", "warn")],
      },
    },
    {
      title: "API privada e VPC link",
      short: "API privada",
      tag: "ideia",
      body: [
        "Para APIs internas, use uma <b>private REST API</b>: ela só é acessível por <b>interface VPC endpoints</b> e uma resource policy controla quais VPCs podem chamar. Ela nunca fica na internet.",
        "No outro lado, o backend (ECS, EC2) fica em sub-redes privadas, sem IP público. O gateway chega a ele por um <b>VPC link</b> para um ALB ou NLB. Assim, só existe um caminho até o backend.",
      ],
      watch: "Backend com IP público e security group aberto anula tudo isso. Libere só o tráfego vindo do gateway ou do link.",
      scene: {
        nodes: { cdn: null, waf: null, net: { kind: "client", label: "Serviço interno", badge: "na VPC" }, gw: { badge: "API privada" }, app: { badge: "sem IP público" } },
        flows: [f("net", "gw", "VPC endpoint", "req", 2), f("gw", "app", "VPC link", "ok", 2)],
        metrics: [m("Exposição", "só dentro da VPC", "ok"), m("Backend", "sub-rede privada", "ok"), m("Caminhos", "um só", "ok")],
      },
    },
    {
      title: "Resumo: camadas",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Pense em camadas: <b>CloudFront e Shield</b> absorvem volume, <b>WAF</b> filtra padrões e abuso, o <b>gateway</b> autentica e aplica limites, e o <b>backend</b> fica privado. Se uma camada falha, a próxima ainda segura.",
        "Por fim, registre tudo: logs do WAF e do gateway são a sua evidência. Ative-os antes de precisar deles.",
      ],
      idea: "Defesa em profundidade: cada camada cobre o que a outra não vê.",
      scene: {
        nodes: { gw: { badge: "authorizer + limites" }, waf: { badge: "filtra ataques" }, cdn: { badge: "absorve volume" }, app: { badge: "privado" } },
        flows: [line("net", "cdn"), line("cdn", "waf"), line("waf", "gw"), line("gw", "app")],
        metrics: [m("Borda", "CloudFront + Shield", "ok"), m("Filtro", "WAF", "ok"), m("Acesso", "authorizer", "ok"), m("Backend", "privado", "ok")],
      },
    },
  ],
};
