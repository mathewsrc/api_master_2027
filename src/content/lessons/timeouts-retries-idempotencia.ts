import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const timeoutsRetries: Lesson = {
  slug: "timeouts-retries-idempotencia",
  module: "confiabilidade",
  title: "Timeouts, retries e idempotência",
  summary: "Falhe rápido, tente de novo sem causar tempestade e nunca cobre duas vezes.",
  level: "Intermediário",
  minutes: 12,
  keywords: ["timeout", "retry", "backoff", "jitter", "idempotency key", "circuit breaker", "resiliência", "tempestade"],
  learn: [
    "Por que chamadas sem timeout derrubam o sistema",
    "Retry com backoff exponencial e jitter",
    "Idempotency-Key para repetir com segurança",
    "Circuit breaker e falha rápida",
  ],
  baseNodes: [
    { id: "app", kind: "client", label: "App", x: 100, y: 220 },
    { id: "api", kind: "server", label: "Pagamentos", x: 400, y: 220 },
    { id: "psp", kind: "service", label: "Provedor", x: 690, y: 220 },
  ],
  steps: [
    {
      title: "Esperar para sempre",
      short: "Sem timeout",
      tag: "problema",
      body: [
        "O provedor de pagamento ficou lento. Sua API chama o provedor <b>sem timeout</b> e fica esperando. Cada chamada presa segura uma thread e uma conexão.",
        "Em poucos segundos todas as threads estão ocupadas e a API para de responder, mesmo para rotas que nem usam o provedor.",
      ],
      watch: "Lentidão é mais perigosa que falha: ela consome recursos enquanto espera.",
      scene: {
        nodes: { psp: { tone: "bad", badge: "lento" }, api: { tone: "bad", load: 100, badge: "threads presas" } },
        flows: [f("app", "api", "GET /status", "req", 3), f("api", "psp", "esperando…", "bad", 1)],
        metrics: [m("Threads ocupadas", "100%", "bad"), m("Latência", "30 s+", "bad"), m("Erros", "48%", "bad")],
      },
    },
    {
      title: "Timeout: falhe rápido",
      short: "Timeouts",
      tag: "solução",
      body: [
        "Defina um <b>timeout</b> em toda chamada externa, baseado no que é razoável (por exemplo, o p99 normal com folga). Passou do tempo, a chamada é abandonada e a thread é liberada.",
        "Falhar em 2 segundos e responder um erro claro é bem melhor do que travar por 30.",
      ],
      idea: "Todo salto de rede precisa de um limite de tempo.",
      scene: {
        nodes: { psp: { tone: "bad", badge: "lento" }, api: { load: 40 } },
        flows: [f("app", "api", undefined, "req", 2), f("api", "psp", "timeout 2 s", "low", 1), f("api", "app", "503 rápido", "bad", 1)],
        metrics: [m("Threads ocupadas", "40%", "ok"), m("Latência do erro", "2 s", "warn"), m("Outras rotas", "normais", "ok")],
      },
    },
    {
      title: "Retry ingênuo",
      short: "Retry ingênuo",
      tag: "problema",
      body: [
        "Tentar de novo ajuda em falhas passageiras. Mas se cada cliente repete <b>imediatamente</b>, até três vezes, o tráfego triplica justamente quando o serviço está fraco.",
        "Esse efeito é a <b>tempestade de retries</b>: o sistema só se recupera se o tráfego parar de crescer.",
      ],
      watch: "Retry sem limite e sem espera é um ataque feito pelos seus próprios clientes.",
      scene: {
        nodes: { psp: { tone: "warn" }, api: { tone: "bad", load: 100 } },
        flows: [f("app", "api", "3 tentativas seguidas", "bad", 4), f("api", "psp", undefined, "bad", 3)],
        metrics: [m("Tráfego", "3x", "bad"), m("Tentativas", "imediatas", "bad"), m("Recuperação", "não", "bad")],
      },
    },
    {
      title: "Backoff exponencial com jitter",
      short: "Backoff",
      tag: "solução",
      body: [
        "Espere mais a cada tentativa: 1 s, 2 s, 4 s, 8 s (<b>backoff exponencial</b>), com um limite máximo de tentativas. Some um valor aleatório (<b>jitter</b>) para que os clientes não voltem todos no mesmo instante.",
        "Só repita o que é repetível: erros de rede, <code>429</code> e <code>503</code>. Nunca repita <code>400</code> ou <code>404</code>.",
      ],
      idea: "Espaçar e randomizar as tentativas dá fôlego ao serviço.",
      scene: {
        nodes: { api: { load: 45 } },
        flows: [f("app", "api", "espera 1 s, 2 s, 4 s ± jitter", "req", 1), f("api", "psp", undefined, "req", 1)],
        metrics: [m("Tráfego", "1,1x", "ok"), m("Tentativas máx.", "4", "info"), m("Recuperação", "sim", "ok")],
      },
    },
    {
      title: "Idempotency-Key",
      short: "Idempotência",
      tag: "solução",
      body: [
        "O cliente envia <code>POST /cobrancas</code>, o timeout estoura e ele não sabe se a cobrança foi feita. Repetir pode cobrar duas vezes.",
        "A solução é o header <code>Idempotency-Key: abc-123</code>. O servidor guarda o resultado dessa chave. Se a mesma chave chegar de novo, devolve a resposta original em vez de executar outra vez.",
      ],
      idea: "A chave transforma um POST repetido em uma operação segura.",
      scene: {
        nodes: { api: { badge: "guarda a chave" } },
        flows: [f("app", "api", "POST + chave única", "req", 1), f("api", "app", "mesma resposta", "res", 1)],
        metrics: [m("Header", "Idempotency-Key", "info"), m("Chave", "abc-123", "info"), m("Tentativas", "2", "info"), m("Cobranças reais", "1", "ok")],
      },
    },
    {
      title: "Circuit breaker",
      short: "Circuit breaker",
      tag: "solução",
      body: [
        "Se o provedor falha muito, continuar chamando só gasta recursos. O <b>circuit breaker</b> abre depois de uma taxa de erro e <b>falha imediatamente</b> por um tempo, sem nem tentar a chamada.",
        "Depois ele deixa passar algumas chamadas de teste. Se tiverem sucesso, o circuito fecha e o tráfego volta ao normal.",
      ],
      scene: {
        nodes: { psp: { tone: "bad", badge: "fora do ar" }, api: { tone: "warn", badge: "circuito aberto", load: 20 } },
        flows: [f("app", "api", undefined, "req", 2), f("api", "app", "falha rápida + fallback", "low", 2), line("api", "psp", "bad")],
        metrics: [m("Chamadas ao provedor", "0", "ok"), m("Latência do erro", "5 ms", "ok"), m("Teste de recuperação", "a cada 30 s", "info")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Receita para chamadas externas: <b>timeout</b> em tudo, <b>retry limitado com backoff e jitter</b> só para o que é repetível, <b>idempotência</b> nas operações com efeito e <b>circuit breaker</b> para parar de insistir.",
      ],
      idea: "Resiliência é conter a falha, não escondê-la.",
      scene: {
        nodes: { api: { load: 35 } },
        flows: [line("app", "api"), line("api", "psp")],
        metrics: [m("Timeout", "sim", "ok"), m("Backoff + jitter", "sim", "ok"), m("Idempotência", "sim", "ok")],
      },
    },
  ],
};
