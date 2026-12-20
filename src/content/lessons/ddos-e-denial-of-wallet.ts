import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const ddosEDenialOfWallet: Lesson = {
  slug: "ddos-e-denial-of-wallet",
  module: "programa",
  title: "DDoS por camada e denial of wallet",
  summary: "Ataques volumétricos e de aplicação, o HTTP/2 Rapid Reset e o ataque que não derruba a API, mas esvazia a conta da nuvem.",
  level: "Avançado",
  minutes: 12,
  keywords: ["ddos", "dos", "denial of wallet", "serverless", "rapid reset", "http/2", "syn flood", "waf", "rate limiting", "camadas", "custo", "concorrência reservada", "orçamento"],
  learn: [
    "Ataques volumétricos e de aplicação",
    "HTTP/2 Rapid Reset",
    "Defesa em camadas",
    "Denial of wallet em ambientes serverless",
    "Proteções de custo",
  ],
  baseNodes: [
    { id: "atk", kind: "attacker", label: "Botnet", x: 110, y: 120 },
    { id: "edge", kind: "shield", label: "CDN e WAF", x: 400, y: 120 },
    { id: "gw", kind: "gateway", label: "API gateway", x: 690, y: 120 },
    { id: "fn", kind: "server", label: "Funções serverless", x: 690, y: 320 },
    { id: "bill", kind: "monitor", label: "Fatura da nuvem", x: 400, y: 320 },
    { id: "alarm", kind: "monitor", label: "Alarme de orçamento", x: 110, y: 320 },
  ],
  steps: [
    {
      title: "Duas famílias de ataque",
      short: "Camadas",
      tag: "ideia",
      body: [
        "Os ataques <b>volumétricos</b> (camadas de rede e transporte, como SYN flood e amplificação por UDP) entopem a banda e as conexões. Os ataques de <b>aplicação</b> (camada 7) parecem tráfego legítimo: milhares de requisições HTTP, muitas delas caras, como buscas e exportações.",
        "A defesa muda conforme a camada. Volume se absorve na borda. Aplicação se filtra por comportamento, autenticação e limites.",
      ],
      scene: {
        nodes: { fn: null, bill: null, alarm: null, gw: { tone: "warn", badge: "saturado" } },
        flows: [f("atk", "edge", "SYN flood / HTTP flood", "bad", 4), f("edge", "gw", "tráfego", "bad", 2)],
        metrics: [m("Camadas 3 e 4", "volume", "warn"), m("Camada 7", "requisições caras", "warn")],
      },
    },
    {
      title: "HTTP/2 Rapid Reset",
      short: "Rapid Reset",
      tag: "caso",
      body: [
        "Em 2023, o ataque <b>HTTP/2 Rapid Reset</b> (CVE-2023-44487) bateu recordes. Ele abre muitos streams HTTP/2 e os cancela na hora, com <code>RST_STREAM</code>. O servidor gasta recursos para começar cada requisição, mas o atacante quase não gasta nada para cancelá-la.",
        "A defesa é de quem opera a borda: atualizar servidores e proxies, limitar streams e resets por conexão e usar CDN e WAF que já absorvem esse padrão.",
      ],
      watch: "Um protocolo eficiente pode ser eficiente também para o atacante. O limite por conexão é parte da defesa.",
      scene: {
        nodes: { fn: null, bill: null, alarm: null },
        flows: [f("atk", "edge", "abre e cancela streams", "bad", 4), f("edge", "gw", "limita resets", "ok", 1)],
        metrics: [m("Custo do atacante", "baixíssimo", "bad"), m("Custo do servidor", "alto", "warn")],
      },
    },
    {
      title: "Defesa em camadas",
      short: "Defesa",
      tag: "solução",
      body: [
        "Nenhuma camada resolve sozinha. Na <b>borda</b>, CDN e anycast absorvem o volume. O <b>WAF</b> bloqueia padrões maliciosos. No <b>gateway</b>, rate limiting por cliente, limites de conexões, de tamanho de corpo e timeouts. No <b>backend</b>, autoscaling com teto e proteção das operações caras.",
        "Exija autenticação antes do trabalho pesado. Uma requisição anônima nunca deveria disparar uma consulta cara.",
      ],
      scene: {
        nodes: { fn: null, bill: null, alarm: null },
        flows: [f("atk", "edge", "volume absorvido", "bad", 3), f("edge", "gw", "tráfego limpo", "ok", 1)],
        metrics: [m("Borda", "absorve o volume", "ok"), m("Gateway", "limita por cliente", "ok")],
      },
    },
    {
      title: "Denial of wallet",
      short: "Denial of wallet",
      tag: "problema",
      body: [
        "Em ambientes <b>serverless</b> e de autoscaling, o ataque pode ter outro objetivo: não derrubar a API, e sim <b>fazer a conta explodir</b>. Cada requisição vira uma execução cobrada. Se o sistema escala sem limite, o atacante transforma tráfego em fatura.",
        "A API continua no ar e responde bem, e o dono só percebe no fim do mês. Esse ataque é conhecido como <b>denial of wallet</b>.",
      ],
      scene: {
        nodes: { alarm: null, edge: null },
        flows: [f("atk", "gw", "milhões de chamadas", "bad", 4), f("gw", "fn", "escala sem teto", "bad", 3), f("fn", "bill", "custo cresce", "bad", 2)],
        metrics: [m("Disponibilidade", "ótima", "ok"), m("Fatura", "disparando", "bad")],
      },
    },
    {
      title: "Proteja o orçamento",
      short: "Proteções",
      tag: "solução",
      body: [
        "Para o custo, use <b>alarmes de orçamento</b> com aviso e ação, <b>limites de concorrência</b> nas funções (um teto de execuções simultâneas), <b>throttling</b> e <b>cotas</b> por cliente no gateway e <b>cache</b> para evitar trabalho repetido.",
        "Defina, de antemão, o que acontece quando o limite é atingido: aceitar perder disponibilidade é melhor do que aceitar uma fatura ilimitada.",
      ],
      scene: {
        nodes: { edge: null },
        flows: [f("atk", "gw", "limite por cliente", "bad", 2), f("gw", "fn", "teto de concorrência", "ok", 1), f("fn", "bill", "custo previsível", "ok", 1), f("bill", "alarm", "estourou 80%", "req", 1)],
        metrics: [m("Concorrência", "com teto", "ok"), m("Alarme", "avisa antes do estouro", "ok")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "<b>Volume</b> se absorve na borda, <b>aplicação</b> se filtra por comportamento e <b>custo</b> se limita com tetos e alarmes. Tenha também um <b>runbook</b>: quem decide, como ativar proteções extras e quem avisa os clientes.",
        "Teste a resposta antes do ataque real: simule carga, confira se os alarmes disparam e se os limites seguram.",
      ],
      idea: "Planeje o que vai acontecer quando o limite for atingido, antes de ele ser atingido.",
      scene: {
        flows: [line("atk", "edge"), line("edge", "gw"), line("gw", "fn"), line("fn", "bill"), line("bill", "alarm")],
        metrics: [m("Borda", "CDN e WAF", "ok"), m("Gateway", "rate limit", "ok"), m("Custo", "teto e alarme", "ok")],
      },
    },
  ],
};
