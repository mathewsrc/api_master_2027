import type { PracticeItem, Lesson, SceneNode, Flow, Metric, NodeKind, Tone } from "./types";
import { m, f, line } from "./lessons/helpers";

type Lv = Lesson["level"];
const nd = (id: string, kind: NodeKind, label: string, x: number, y: number, badge?: string, tone?: Tone, load?: number): SceneNode => ({ id, kind, label, x, y, badge, tone, load });

type Op = [string, "good" | "ok" | "bad", string, Metric[]];
const INC = (id: string, title: string, blurb: string, lesson: string, level: Lv, situation: string, baseNodes: SceneNode[], flows: Flow[], metrics: Metric[], options: Op[]): PracticeItem => ({
  kind: "incident", id, title, blurb, lesson, level, minutes: 3, situation, baseNodes, flows, metrics,
  options: options.map(([label, verdict, outcome, mm]) => ({ label, verdict, outcome, metrics: mm })),
});
const WK = (id: string, title: string, blurb: string, lesson: string, level: Lv, situation: string, nodes: SceneNode[], flows: Flow[], answers: string[], explain: Record<string, string>): PracticeItem => ({
  kind: "weak", id, title, blurb, lesson, level, minutes: 2, situation, nodes, flows, answers, explain,
});
const QZ = (id: string, title: string, blurb: string, lesson: string, level: Lv, qs: [string, string[], number, string][]): PracticeItem => ({
  kind: "quiz", id, title, blurb, lesson, level, minutes: 4, questions: qs.map(([q, options, answer, why], i) => {
    // Gira as opções para a resposta certa não ficar sempre na mesma posição.
    const n = options.length;
    const r = (i * 3 + 1) % n;
    return { q, options: options.map((_, j) => options[(j + r) % n]), answer: (answer - r + n) % n, why };
  }),
});

export const ADV_7: PracticeItem[] = [
  /* ---------- Incidentes ---------- */
  INC("webhooks-em-massa", "Os webhooks que não param", "Um cliente fora do ar recebe milhões de tentativas.", "filas-e-eventos", "Avançado", "O endpoint de um cliente retorna 500 há horas. Seu emissor repete a cada 5 segundos, para sempre, e a fila de entrega está lotada para todos os clientes.", [
    nd("api", "server", "Pedidos", 110, 220), nd("fila", "queue", "Fila de entrega", 400, 220, "3,2 milhões", "bad", 98), nd("cli", "client", "Cliente A", 690, 220, "500 há 6 h", "bad"),
  ], [f("api", "fila", "eventos", "req", 3), f("fila", "cli", "retry a cada 5 s", "bad", 4)], [m("Fila", "3,2 mi", "bad"), m("Atraso para outros clientes", "45 min", "bad"), m("Taxa de sucesso do cliente A", "0%", "bad")], [
    ["Backoff exponencial com jitter, limite de tentativas e DLQ por cliente", "good", "O cliente A passa a receber poucas tentativas, e os eventos que não entregam vão para a DLQ. A fila volta ao normal e os outros clientes não sentem.", [m("Fila", "4 mil", "ok"), m("Atraso para outros clientes", "2 s", "ok"), m("Eventos guardados na DLQ", "180 mil", "info")]],
    ["Adicionar mais workers de entrega", "bad", "Mais workers batem mais no endpoint quebrado e consomem recursos que deveriam atender os outros.", [m("Fila", "2,9 mi", "bad"), m("Atraso para outros clientes", "40 min", "bad"), m("Custo", "2x", "warn")]],
    ["Apagar a fila inteira", "bad", "Todos os eventos pendentes dos clientes saudáveis se perdem.", [m("Fila", "0", "ok"), m("Eventos perdidos", "3,2 mi", "bad"), m("Reclamações", "alta", "bad")]],
    ["Pausar só as entregas do cliente A e avisá-lo", "ok", "Resolve o impacto imediato, mas sem política de retry e DLQ, o próximo cliente com problema repete o incidente.", [m("Fila", "900 mil", "warn"), m("Atraso para outros clientes", "5 min", "warn"), m("Risco de repetição", "alto", "warn")]],
  ]),
  INC("graphql-consulta-profunda", "A consulta de 50 níveis", "Uma única requisição derruba a API GraphQL.", "owasp-api-top-10", "Avançado", "Uma consulta com 50 níveis de aninhamento e mil aliases, enviada por um cliente anônimo, deixa a CPU a 100% a cada poucos minutos.", [
    nd("c", "bot", "Cliente anônimo", 110, 220), nd("gql", "server", "API GraphQL", 400, 220, "100% CPU", "bad", 100), nd("db", "db", "Banco", 690, 220, "4.800 consultas", "bad", 90),
  ], [f("c", "gql", "consulta de 50 níveis", "bad", 3), f("gql", "db", "N+1", "bad", 4)], [m("CPU", "100%", "bad"), m("Latência p95", "12 s", "bad"), m("Consultas ao banco por requisição", "4.800", "bad")], [
    ["Limitar profundidade e custo, bloquear aliases em excesso e usar dataloader", "good", "A consulta abusiva recebe 400 antes de executar. As consultas legítimas passam de milhares para poucas dezenas de consultas ao banco.", [m("CPU", "30%", "ok"), m("Latência p95", "120 ms", "ok"), m("Consultas ao banco", "12", "ok")]],
    ["Dobrar o tamanho do servidor", "bad", "A queda demora mais, mas o atacante manda consultas maiores. O custo dobra.", [m("CPU", "100%", "bad"), m("Latência p95", "8 s", "bad"), m("Custo", "2x", "warn")]],
    ["Bloquear o IP do atacante", "ok", "Ajuda por algumas horas, mas um atacante troca de IP, e a falta de limites continua.", [m("CPU", "40%", "warn"), m("Latência p95", "400 ms", "warn"), m("Risco", "alto", "warn")]],
    ["Desligar a API GraphQL", "bad", "Acaba com o ataque e com o negócio: todos os clientes ficam sem serviço.", [m("CPU", "5%", "ok"), m("Disponibilidade", "0%", "bad"), m("Clientes afetados", "todos", "bad")]],
  ]),
  INC("cache-perfil-trocado", "O perfil de outro usuário", "A CDN entrega dados pessoais para as pessoas erradas.", "cache", "Avançado", "Usuários reclamam que veem o nome e o e-mail de outras pessoas ao abrir o perfil. A resposta de /perfil tem Cache-Control: public.", [
    nd("u1", "user", "Usuário A", 110, 120), nd("u2", "user", "Usuário B", 110, 330), nd("cdn", "cdn", "CDN", 400, 220, "guardou /perfil", "bad"), nd("api", "server", "API", 690, 220),
  ], [f("u1", "cdn", "GET /perfil", "req", 2), f("cdn", "api", "só no primeiro", "low", 1), f("cdn", "u2", "perfil de A", "bad", 3)], [m("Usuários afetados", "1.800", "bad"), m("Cache hit", "96%", "info"), m("TTL", "1 h", "warn")], [
    ["Limpar o cache e responder com Cache-Control: private (ou no-store) nas respostas pessoais", "good", "O vazamento para na hora, e a CDN passa a guardar só respostas públicas. Você avisa os usuários afetados e registra o incidente.", [m("Usuários afetados", "0 novos", "ok"), m("Cache hit (público)", "88%", "ok"), m("Vazamento de dados", "contido", "ok")]],
    ["Reduzir o TTL para 1 minuto", "bad", "Os dados continuam a ser guardados e servidos a pessoas erradas, só por menos tempo.", [m("Usuários afetados", "crescendo", "bad"), m("TTL", "1 min", "warn"), m("Vazamento", "ativo", "bad")]],
    ["Limpar o cache sem mudar os headers", "ok", "O vazamento para por um tempo, mas volta com a primeira requisição depois da limpeza.", [m("Usuários afetados", "novos em minutos", "warn"), m("Vazamento", "recorrente", "warn"), m("Causa", "intacta", "warn")]],
    ["Desligar a CDN para tudo", "ok", "Resolve o vazamento, mas o site fica lento e a origem aguenta mal o tráfego.", [m("Latência p95", "1,6 s", "bad"), m("CPU da origem", "92%", "bad"), m("Vazamento", "contido", "ok")]],
  ]),
  INC("segredo-no-app", "A chave dentro do aplicativo", "Uma chave embutida no app foi extraída e abusada.", "programa-de-seguranca", "Avançado", "Uma chave de API de produção estava no código do app móvel. Alguém a extraiu e a usa em um script que dispara 4 mil chamadas por segundo.", [
    nd("script", "bot", "Script do atacante", 110, 220), nd("gw", "gateway", "Gateway", 400, 220, "chave app-mobile", "warn"), nd("api", "server", "API", 690, 220, "sobrecarga", "bad", 95),
  ], [f("script", "gw", "4.000 req/s", "bad", 4), f("gw", "api", "aceita a chave", "bad", 3)], [m("Chamadas por segundo", "4.000", "bad"), m("Custo", "subindo", "warn"), m("Usuários reais afetados", "alguns", "warn")], [
    ["Revogar a chave, aplicar limites por cliente e migrar o app para login do usuário e tokens de curta duração", "good", "O ataque cai, e o app passa a usar identidade do usuário em vez de um segredo embutido que qualquer um extrai.", [m("Chamadas do atacante", "0", "ok"), m("Custo", "normal", "ok"), m("Usuários reais", "ok", "ok")]],
    ["Ofuscar o código do app e continuar com a chave", "bad", "Quem já tem a chave a usa, e uma nova chave embutida será extraída de novo.", [m("Chamadas por segundo", "4.000", "bad"), m("Risco", "recorrente", "bad"), m("Custo", "alto", "bad")]],
    ["Revogar a chave sem plano de migração", "ok", "O atacante para, e todos os usuários do app ficam sem acesso até a próxima versão sair.", [m("Chamadas do atacante", "0", "ok"), m("Usuários reais", "sem acesso", "bad"), m("Tempo para corrigir", "dias", "warn")]],
    ["Aumentar a capacidade da API", "bad", "Você paga mais para atender o atacante.", [m("Chamadas por segundo", "4.000", "bad"), m("Custo", "3x", "bad"), m("Disponibilidade", "ok", "ok")]],
  ]),
  INC("mesh-certificado-expirado", "O certificado que expirou", "Serviços param de se falar às 3h da manhã.", "zero-trust-e-validacao", "Avançado", "Às 3h, vários serviços passam a falhar com erros de handshake TLS. O certificado de um serviço central expirou, e a renovação era manual.", [
    nd("pedidos", "server", "Pedidos", 110, 220), nd("faturas", "server", "Faturas", 400, 220, "cert. expirado", "bad"), nd("pag", "server", "Pagamentos", 690, 220, "erros", "bad"),
  ], [f("pedidos", "faturas", "handshake TLS falha", "bad", 3), f("faturas", "pag", "erros em cascata", "bad", 2)], [m("Taxa de erros", "63%", "bad"), m("Serviços afetados", "9", "bad"), m("Renovação", "manual", "warn")], [
    ["Emitir o certificado novo agora e automatizar a rotação com certificados de vida curta e alertas de expiração", "good", "O serviço volta em minutos, e a rotação passa a ser automática: nunca mais depende de uma pessoa lembrar.", [m("Taxa de erros", "0,3%", "ok"), m("Serviços afetados", "0", "ok"), m("Renovação", "automática", "ok")]],
    ["Desligar a verificação de certificados", "bad", "Tudo volta a funcionar, mas qualquer um que se faça passar por um serviço é aceito.", [m("Taxa de erros", "0%", "ok"), m("Segurança", "sem verificação", "bad"), m("Risco", "crítico", "bad")]],
    ["Renovar manualmente por mais um ano", "ok", "Resolve a madrugada, mas o incidente se repete daqui a um ano.", [m("Taxa de erros", "0,3%", "ok"), m("Renovação", "manual", "warn"), m("Risco de repetição", "alto", "warn")]],
    ["Reiniciar todos os serviços", "bad", "O certificado continua expirado e tudo reinicia sem resolver nada.", [m("Taxa de erros", "70%", "bad"), m("Serviços afetados", "9", "bad"), m("Tempo perdido", "40 min", "warn")]],
  ]),
  INC("saga-estorno-esquecido", "Cobrado e sem pedido", "Falhas parciais deixam clientes cobrados.", "filas-e-eventos", "Avançado", "Quando o estoque falha, o pedido é cancelado, mas o pagamento nunca é estornado. Já são 420 clientes cobrados sem produto.", [
    nd("ped", "server", "Pedidos", 110, 220, "cancelado", "warn"), nd("pag", "server", "Pagamentos", 400, 220, "cobrado", "bad"), nd("est", "server", "Estoque", 690, 220, "falhou", "bad"),
  ], [f("ped", "pag", "cobrar", "ok", 2), f("ped", "est", "reservar", "bad", 2)], [m("Clientes cobrados sem pedido", "420", "bad"), m("Chamados", "sobem", "warn"), m("Compensação", "ausente", "bad")], [
    ["Implementar a compensação na saga (estorno), com chave de idempotência, e reconciliar os 420 casos", "good", "Falhas no estoque passam a disparar o estorno automaticamente, e os 420 clientes são reembolsados por uma rotina de reconciliação.", [m("Clientes cobrados sem pedido", "0", "ok"), m("Compensação", "automática", "ok"), m("Chamados", "caem", "ok")]],
    ["Estornar manualmente quando alguém reclamar", "bad", "O problema continua, e cada novo caso depende de um chamado.", [m("Clientes cobrados sem pedido", "crescendo", "bad"), m("Custo de suporte", "alto", "warn"), m("Confiança", "cai", "bad")]],
    ["Cobrar só depois de reservar o estoque", "ok", "Reduz o problema, mas outras falhas (entrega, nota fiscal) continuam sem compensação.", [m("Clientes cobrados sem pedido", "menos", "warn"), m("Compensação", "parcial", "warn"), m("Risco", "médio", "warn")]],
    ["Remover o passo de estoque do fluxo", "bad", "Vende o que não existe.", [m("Pedidos sem estoque", "sobem", "bad"), m("Cancelamentos", "alto", "bad"), m("Confiança", "cai", "bad")]],
  ]),
  INC("ratelimit-por-ip", "Um IP, mil clientes", "O limite por IP bloqueia uma empresa inteira.", "rate-limiting", "Avançado", "Uma grande empresa parceira acessa a API por um único IP de saída (NAT). O limite por IP bloqueia todos os funcionários dela, e, enquanto isso, um atacante com mil IPs passa livre.", [
    nd("empresa", "client", "Empresa parceira", 110, 120, "1 IP, 2 mil usuários", "warn"), nd("bot", "bot", "Botnet", 110, 330, "1.000 IPs"), nd("gw", "gateway", "Gateway", 400, 220, "limite por IP", "warn"), nd("api", "server", "API", 690, 220),
  ], [f("empresa", "gw", "bloqueada com 429", "bad", 3), f("bot", "gw", "passa", "bad", 3), f("gw", "api", "tráfego", "req", 2)], [m("Usuários legítimos bloqueados", "2.000", "bad"), m("Chamadas do atacante aceitas", "95%", "bad"), m("Chave de limite", "IP", "warn")], [
    ["Limitar por chave de API ou identidade, com cotas por plano e limites por IP só como camada extra", "good", "A empresa tem a sua cota por chave, e cada identidade do atacante é limitada separadamente.", [m("Usuários legítimos bloqueados", "0", "ok"), m("Chamadas do atacante aceitas", "4%", "ok"), m("Chave de limite", "identidade", "ok")]],
    ["Aumentar o limite por IP em 100x", "bad", "A empresa passa, e o atacante também, com muito mais volume.", [m("Usuários legítimos bloqueados", "0", "ok"), m("Chamadas do atacante aceitas", "100%", "bad"), m("Carga", "sobe", "bad")]],
    ["Colocar a empresa em uma lista de exceções, sem limite", "ok", "Resolve o parceiro, mas cria uma porta aberta e não resolve o atacante.", [m("Usuários legítimos bloqueados", "0", "ok"), m("Chamadas do atacante aceitas", "95%", "bad"), m("Risco", "médio", "warn")]],
    ["Remover o rate limiting", "bad", "Todos passam, inclusive o atacante.", [m("Usuários legítimos bloqueados", "0", "ok"), m("Carga", "100%", "bad"), m("Disponibilidade", "cai", "bad")]],
  ]),

  /* ---------- Ponto fraco ---------- */
  WK("pf-webhooks", "Ache as falhas: receptor de webhooks", "O que nesta arquitetura permite eventos falsos ou duplicados?", "filas-e-eventos", "Avançado", "Marque os pontos que precisam de correção para o receptor ser seguro.", [
    nd("prov", "service", "Provedor", 90, 220), nd("rec", "server", "Receptor", 330, 220, "sem assinatura"), nd("db", "db", "Banco", 560, 120, "sem id de evento"), nd("saldo", "service", "Créditos", 690, 330),
  ], [f("prov", "rec", "POST /hook"), f("rec", "db", "gravar"), f("rec", "saldo", "creditar")], ["rec", "db"], {
    rec: "O receptor não confere a assinatura nem o timestamp: aceita qualquer evento, forjado ou repetido.",
    db: "Sem guardar o id do evento, o banco não permite detectar duplicatas, e cada reenvio credita de novo.",
  }),
  WK("pf-graphql", "Ache as falhas: gateway GraphQL", "Onde estão as brechas desta API?", "owasp-api-top-10", "Avançado", "Marque os pontos que deixam a API aberta a abusos.", [
    nd("c", "client", "Clientes", 90, 220), nd("gql", "server", "GraphQL", 330, 220, "introspecção on"), nd("res", "service", "Resolvers", 540, 120, "sem checagem de dono"), nd("db", "db", "Banco", 700, 320),
  ], [f("c", "gql", "consulta"), f("gql", "res", "executa"), f("res", "db", "N consultas")], ["gql", "res"], {
    gql: "Sem limites de profundidade e custo, e com introspecção ligada: abusos e mapeamento do schema.",
    res: "Os resolvers não conferem o dono do objeto ou do campo: BOLA e BOPLA.",
  }),
  WK("pf-cache-compartilhado", "Ache as falhas: cache da CDN", "Quais pontos podem entregar dados de um usuário a outro?", "cache", "Avançado", "Marque o que pode vazar dados pessoais.", [
    nd("u", "user", "Usuários", 90, 220), nd("cdn", "cdn", "CDN", 330, 220, "chave só pela URL"), nd("api", "server", "API", 540, 120, "Cache-Control: public"), nd("db", "db", "Banco", 700, 320),
  ], [f("u", "cdn", "GET /perfil"), f("cdn", "api", "miss"), f("api", "db", "consulta")], ["cdn", "api"], {
    cdn: "A chave de cache ignora o usuário: a primeira resposta vale para todos.",
    api: "Dado pessoal marcado como public pode ser guardado em caches compartilhados.",
  }),
  WK("pf-multitenant", "Ache as falhas: plataforma multi-tenant", "Quais componentes quebram o isolamento entre clientes?", "autorizacao-bola", "Avançado", "Marque os pontos que não isolam os tenants.", [
    nd("t1", "client", "Tenant A", 90, 120), nd("t2", "client", "Tenant B", 90, 330), nd("api", "server", "API", 330, 220, "tenant vem da URL"), nd("db", "db", "Banco único", 560, 120, "sem RLS"), nd("fila", "queue", "Fila de jobs", 690, 330, "uma só para todos"),
  ], [f("t1", "api", ""), f("t2", "api", ""), f("api", "db", ""), f("api", "fila", "")], ["api", "db", "fila"], {
    api: "O tenant vem de um parâmetro controlado pelo cliente. Deveria vir de um claim do token.",
    db: "Sem row-level security, um filtro esquecido vaza dados entre clientes.",
    fila: "Uma fila única permite que um tenant com jobs pesados atrase todos os outros.",
  }),
  WK("pf-saga", "Ache as falhas: fluxo de pedido", "O que pode deixar o sistema inconsistente?", "filas-e-eventos", "Avançado", "Marque os pontos que podem deixar pedidos e pagamentos inconsistentes.", [
    nd("ped", "server", "Pedidos", 90, 220, "grava e publica"), nd("fila", "queue", "Fila", 330, 120), nd("pag", "server", "Pagamentos", 560, 120, "sem idempotência"), nd("est", "server", "Estoque", 690, 330, "falha sem compensação"),
  ], [f("ped", "fila", ""), f("fila", "pag", ""), f("pag", "est", "")], ["ped", "pag", "est"], {
    ped: "Gravar e publicar separadamente pode perder o evento. É preciso um outbox na mesma transação.",
    pag: "Sem idempotência, a repetição de um evento cobra duas vezes.",
    est: "Quando falha, nenhum passo compensa o pagamento já feito.",
  }),
  WK("pf-tokens", "Ache as falhas: emissão de tokens", "Onde um token roubado faz mais estrago?", "tokens-vinculados-e-oidc", "Avançado", "Marque o que aumenta o dano de um token roubado.", [
    nd("app", "client", "App móvel", 90, 220, "token em arquivo"), nd("as", "auth", "Servidor de autorização", 330, 120, "tokens de 30 dias"), nd("api", "server", "API", 560, 220, "não checa aud"), nd("jwks", "key", "JWKS", 700, 340),
  ], [f("app", "as", ""), f("as", "api", ""), f("api", "jwks", "")], ["app", "as", "api"], {
    app: "Guardar tokens em um arquivo comum os expõe a qualquer app ou malware. Use o armazenamento seguro do sistema.",
    as: "Tokens de 30 dias, sem rotação ou vínculo à chave do cliente, dão uma janela enorme a quem os roubar.",
    api: "Sem conferir a audiência, a API aceita tokens emitidos para outras APIs.",
  }),
  WK("pf-mesh", "Ache as falhas: tráfego interno", "Quais pontos facilitam o movimento lateral?", "zero-trust-e-validacao", "Avançado", "Marque o que ajuda um atacante dentro do cluster.", [
    nd("gw", "gateway", "Gateway", 90, 220), nd("ped", "server", "Pedidos", 330, 120, "HTTP simples"), nd("pag", "server", "Pagamentos", 560, 120, "aceita qualquer pod"), nd("db", "db", "Banco", 690, 330, "mesma senha em tudo"),
  ], [f("gw", "ped", ""), f("ped", "pag", ""), f("pag", "db", "")], ["ped", "pag", "db"], {
    ped: "O tráfego interno sem criptografia pode ser capturado por quem estiver na rede.",
    pag: "Sem autorização por serviço, qualquer pod comprometido chama pagamentos.",
    db: "Uma senha compartilhada por todos permite que um serviço comprometido acesse tudo.",
  }),
  WK("pf-observabilidade", "Ache as falhas: monitoramento", "Por que os incidentes são descobertos pelos clientes?", "observabilidade", "Avançado", "Marque o que atrasa a detecção e a resolução.", [
    nd("api", "server", "API", 90, 220, "sem trace id"), nd("mon", "monitor", "Alertas", 330, 120, "só CPU"), nd("log", "doc", "Logs", 560, 120, "texto livre"), nd("pain", "monitor", "Painel", 690, 330, "só a média"),
  ], [f("api", "mon", ""), f("api", "log", ""), f("mon", "pain", "")], ["mon", "log", "pain"], {
    mon: "Alertar só por CPU não mede a experiência do usuário. Alertas de SLO e burn rate avisam do impacto.",
    log: "Logs em texto livre e sem correlation id não ligam as etapas de uma requisição.",
    pain: "A média esconde a cauda: use percentis.",
  }),
  WK("pf-gateway-evolucao", "Ache as falhas: ciclo de vida da API", "O que gera quebras e clientes esquecidos?", "versionamento-e-checklist", "Avançado", "Marque os pontos que permitem quebrar clientes ou manter APIs esquecidas.", [
    nd("dev", "user", "Time de API", 90, 220), nd("ci", "monitor", "CI", 330, 120, "sem teste de contrato"), nd("gw", "gateway", "Gateway", 560, 120, "sem métricas por versão"), nd("v1", "server", "API v1", 690, 330, "sem prazo de fim"),
  ], [f("dev", "ci", ""), f("ci", "gw", ""), f("gw", "v1", "")], ["ci", "gw", "v1"], {
    ci: "Sem teste de contrato, uma breaking change só aparece em produção.",
    gw: "Sem métricas por versão e cliente, ninguém sabe quem ainda usa a v1.",
    v1: "Sem data de fim e sem header Sunset, a depreciação nunca termina e a v1 vira um zumbi.",
  }),
  WK("pf-ddos", "Ache as falhas: borda e custo", "Quais componentes deixam o custo e a API expostos?", "ddos-e-denial-of-wallet", "Avançado", "Marque o que facilita um ataque de volume ou de custo.", [
    nd("net", "bot", "Internet", 90, 220), nd("api", "gateway", "Gateway", 330, 120, "rota sem auth"), nd("fn", "server", "Função de relatórios", 560, 120, "sem teto de concorrência"), nd("orc", "monitor", "Orçamento", 690, 330, "sem alarme"),
  ], [f("net", "api", ""), f("api", "fn", ""), f("fn", "orc", "")], ["api", "fn", "orc"], {
    api: "Uma rota cara sem autenticação deixa qualquer um disparar trabalho custoso.",
    fn: "Sem limite de concorrência, o ataque escala e a fatura sobe junto.",
    orc: "Sem alarme de orçamento, o abuso só aparece na fatura do mês.",
  }),
  WK("pf-ssrf-webhook", "Ache as falhas: envio de webhooks", "Onde um atacante alcança a rede interna?", "abuso-de-fluxos-e-ssrf", "Avançado", "Marque o que permite SSRF no emissor de webhooks.", [
    nd("user", "user", "Cliente", 90, 220, "cadastra a URL"), nd("cfg", "server", "Cadastro", 330, 120, "aceita qualquer URL"), nd("env", "server", "Emissor", 560, 120, "segue redirecionamentos"), nd("meta", "service", "Rede interna e metadados", 690, 330, "alcançável"),
  ], [f("user", "cfg", ""), f("cfg", "env", ""), f("env", "meta", "")], ["cfg", "env", "meta"], {
    cfg: "Aceitar qualquer URL permite apontar para endereços internos.",
    env: "Seguir redirecionamentos contorna uma validação feita só na primeira URL.",
    meta: "O endereço de metadados da nuvem deveria estar bloqueado para o emissor (e exigir IMDSv2).",
  }),
  WK("pf-contrato-doc", "Ache as falhas: contrato e documentação", "Onde o contrato deixa de ser a fonte da verdade?", "design-first", "Avançado", "Marque o que faz o contrato e a implementação divergirem.", [
    nd("spec", "doc", "OpenAPI", 90, 220, "editado à mão depois"), nd("srv", "server", "Servidor", 330, 120, "sem validação do contrato"), nd("sdk", "client", "SDK", 560, 120, "gerado uma vez"), nd("docs", "doc", "Docs", 690, 330, "copiadas à mão"),
  ], [f("spec", "srv", ""), f("spec", "sdk", ""), f("spec", "docs", "")], ["srv", "sdk", "docs"], {
    srv: "Se o servidor não valida requisições e respostas contra o contrato, ele diverge sem ninguém perceber.",
    sdk: "Um SDK gerado uma vez fica velho. Gere no CI a cada mudança do contrato.",
    docs: "Documentação copiada à mão desatualiza. Gere a partir do OpenAPI.",
  }),
  WK("pf-resiliencia-cliente", "Ache as falhas: cliente de dependências", "O que derruba o serviço quando um parceiro fica lento?", "aws-resiliencia", "Avançado", "Marque as falhas de resiliência.", [
    nd("api", "server", "Checkout", 90, 220, "pool único"), nd("cep", "service", "API de CEP", 330, 120, "timeout de 60 s"), nd("frete", "service", "API de frete", 560, 120, "retry infinito"), nd("pag", "service", "Pagamentos", 690, 330),
  ], [f("api", "cep", ""), f("api", "frete", ""), f("api", "pag", "")], ["api", "cep", "frete"], {
    api: "Um pool compartilhado: uma dependência lenta consome todas as threads (falta bulkhead).",
    cep: "Timeout de 60 s prende as threads. O correto é um timeout curto e um circuit breaker.",
    frete: "Retry infinito sem backoff amplifica a carga em um parceiro que já está sofrendo.",
  }),

  /* ---------- Questionários ---------- */
  QZ("quiz-graphql-seguranca", "Verificação: GraphQL e segurança", "Cinco perguntas sobre riscos específicos de GraphQL.", "owasp-api-top-10", "Avançado", [
    ["Qual defesa limita consultas caras e aninhadas?", ["Limites de profundidade e custo", "HTTPS", "CORS", "Compressão gzip"], 0, "Recusam a consulta antes de executar."],
    ["O que são aliases e por que importam para o rate limiting?", ["Apelidos de tipos; não importam", "Permitem muitas operações em uma requisição, driblando o limite por requisição", "Um tipo de cache", "Um tipo de autenticação"], 1, "Mil tentativas de login podem caber em uma requisição."],
    ["Onde deve ficar a autorização em GraphQL?", ["Só no gateway", "Nos resolvers, por objeto e campo", "No front-end", "No schema, apenas"], 1, "O endpoint é um só, e a permissão precisa ser avaliada onde o dado é lido."],
    ["Qual a solução padrão do N+1?", ["Aumentar o banco", "Dataloader, agrupando as buscas", "Cache de CDN", "Remover relações"], 1, "Reduz centenas de consultas a poucas."],
    ["Por que persisted queries ajudam na segurança?", ["Aceleram o HTTPS", "Limitam a execução a consultas conhecidas e aprovadas", "Escondem o schema do servidor", "Criptografam os campos"], 1, "Consultas arbitrárias deixam de ser aceitas."],
  ]),
  QZ("quiz-webhooks-eventos", "Verificação: webhooks e eventos", "Cinco perguntas sobre entrega e recepção de eventos.", "filas-e-eventos", "Avançado", [
    ["Como o receptor sabe que o webhook veio do emissor?", ["Pelo IP de origem", "Verificando a assinatura HMAC com o segredo compartilhado", "Pelo user-agent", "Pelo tamanho do corpo"], 1, "Só quem tem o segredo gera a assinatura correta."],
    ["Qual a função do timestamp assinado?", ["Ordenar eventos", "Barrar o replay de eventos antigos", "Aumentar a velocidade", "Substituir o segredo"], 1, "O receptor recusa eventos fora da janela de tempo."],
    ["Entrega at-least-once exige do receptor...", ["Nada", "Idempotência", "Mais memória", "Um banco novo"], 1, "O mesmo evento pode chegar mais de uma vez."],
    ["Para que serve uma dead letter queue?", ["Acelerar a fila", "Guardar mensagens que falham repetidamente, sem travar as demais", "Criptografar eventos", "Armazenar logs"], 1, "Elas ficam para análise posterior."],
    ["Qual risco um cliente configurar a URL do webhook traz?", ["Nenhum", "SSRF a partir do emissor", "Excesso de memória", "Perda de cache"], 1, "O destino pode apontar para a rede interna."],
  ]),
  QZ("quiz-cache-http", "Verificação: cache HTTP", "Cinco perguntas sobre validação e segurança do cache.", "cache", "Avançado", [
    ["O que o status 304 comunica?", ["Erro no servidor", "O conteúdo guardado ainda vale, sem corpo novo", "Acesso proibido", "Redirecionamento permanente"], 1, "Economiza banda e processamento."],
    ["Para que serve If-Match em um PUT?", ["Acelerar", "Evitar sobrescrever uma versão mais nova", "Autenticar", "Compactar"], 1, "Se a versão mudou, a API devolve 412."],
    ["Qual header deve proteger respostas pessoais de caches compartilhados?", ["Cache-Control: public", "Cache-Control: private ou no-store", "Vary: *", "Expires: 0 apenas"], 1, "Impede que CDNs guardem dados pessoais."],
    ["O que é cache poisoning?", ["Um erro de DNS", "Fazer o cache guardar uma resposta maliciosa para todos", "Expirar o cache cedo", "Um limite de taxa"], 1, "Todos que consultarem a URL recebem a resposta adulterada."],
    ["O que faz stale-while-revalidate?", ["Apaga o cache", "Serve o dado velho e atualiza em segundo plano", "Impede o cache", "Duplica o TTL"], 1, "Mantém a latência baixa durante a atualização."],
  ]),
  QZ("quiz-tokens-avancados", "Verificação: tokens e provas de posse", "Cinco perguntas sobre JWT, DPoP e rotação de chaves.", "tokens-vinculados-e-oidc", "Avançado", [
    ["Qual o risco principal de um bearer token?", ["É grande", "Quem o possuir pode usá-lo", "Não expira", "É sempre inválido"], 1, "O vínculo à chave do cliente (DPoP ou mTLS) reduz o risco."],
    ["O claim aud serve para...", ["Indicar a validade", "Dizer a quem o token se destina", "Guardar o refresh", "Indicar a região"], 1, "A API precisa recusar tokens de outra audiência."],
    ["Quem publica o JWKS?", ["A API de negócio", "O servidor de autorização", "O navegador", "A CDN"], 1, "Contém as chaves públicas que verificam as assinaturas."],
    ["Como rotacionar a chave de assinatura sem quebrar tokens vivos?", ["Trocar tudo de uma vez", "Publicar a nova chave e manter a antiga até os tokens expirarem", "Remover a antiga imediatamente", "Desligar a verificação"], 1, "As duas chaves convivem por um tempo."],
    ["O que é token exchange?", ["Venda de tokens", "Trocar um token por outro com outra audiência ou escopo", "Rotação de refresh", "Criptografia"], 1, "Usado quando um serviço chama outro em nome do usuário."],
  ]),
  QZ("quiz-multitenant", "Verificação: multi-tenancy", "Cinco perguntas sobre isolamento entre clientes.", "autorizacao-bola", "Avançado", [
    ["De onde vem o tenant em uma requisição autenticada?", ["Do parâmetro da URL", "De um claim confiável do token", "De um cookie livre", "Do header User-Agent"], 1, "O cliente não pode escolher o próprio tenant."],
    ["O que faz row-level security?", ["Criptografa colunas", "Filtra as linhas por sessão, dentro do banco", "Acelera consultas", "Cria réplicas"], 1, "É a defesa em profundidade contra um filtro esquecido."],
    ["Um noisy neighbor é...", ["Um ataque XSS", "Um tenant que consome recursos demais e prejudica os outros", "Um tipo de token", "Um plano"], 1, "Cotas e filas separadas o contêm."],
    ["Quando faz sentido um banco por tenant?", ["Sempre", "Quando o isolamento ou a regulação exigem, aceitando o custo", "Nunca", "Só em testes"], 1, "Isola mais e custa mais operação."],
    ["Chaves de criptografia por tenant ajudam a...", ["Reduzir latência", "Limitar o alcance de um vazamento", "Substituir o login", "Aumentar o cache"], 1, "Uma chave comprometida afeta só um cliente."],
  ]),
  QZ("quiz-resiliencia-avancada", "Verificação: resiliência", "Cinco perguntas sobre breakers, bulkheads e backoff.", "aws-resiliencia", "Avançado", [
    ["O que faz um circuit breaker?", ["Criptografa chamadas", "Para de chamar uma dependência que falha e falha rápido", "Aumenta o timeout", "Duplica requisições"], 1, "Dá tempo para a dependência se recuperar."],
    ["Qual a vantagem do jitter no backoff?", ["Tornar mais lento", "Espalhar as tentativas no tempo", "Reduzir o payload", "Autenticar"], 1, "Evita ondas sincronizadas de retries."],
    ["O que é bulkhead?", ["Um tipo de cache", "Isolar recursos para que a falha de uma função não afete as outras", "Um protocolo", "Um método HTTP"], 1, "Pools separados limitam o alcance de uma falha."],
    ["O que é load shedding?", ["Aumentar a carga", "Descartar parte do tráfego, o menos importante, para preservar o essencial", "Cachear tudo", "Reiniciar o serviço"], 1, "Atender bem parte é melhor do que atender mal a todos."],
    ["Um retry seguro de uma operação de escrita exige...", ["Nada", "Idempotência", "Mais threads", "Timeout infinito"], 1, "Sem ela, a repetição duplica o efeito."],
  ]),
  QZ("quiz-observabilidade-slo", "Verificação: SLO e observabilidade", "Cinco perguntas sobre metas de confiabilidade.", "observabilidade", "Avançado", [
    ["O que é um error budget?", ["Um orçamento de infraestrutura", "A quantidade de falha que o SLO permite", "Um tipo de log", "Um alarme"], 1, "Guia a decisão entre lançar e estabilizar."],
    ["Por que usar percentis e não a média?", ["São mais baratos", "A média esconde a cauda lenta", "A média é ilegal", "Só por convenção"], 1, "O p99 mostra o que os piores casos sentem."],
    ["O que um trace distribuído mostra?", ["A CPU de cada máquina", "O caminho e o tempo gasto por uma requisição em vários serviços", "Apenas erros", "O código-fonte"], 1, "Acha o serviço lento da cadeia."],
    ["Alta cardinalidade em métricas causa...", ["Mais segurança", "Explosão de custo e lentidão", "Menos alertas", "Cache"], 1, "Ids de usuário não devem ser rótulos."],
    ["Um alerta de burn rate avisa...", ["Que a CPU está alta", "Que o error budget está sendo gasto rápido demais", "Que há um deploy", "Que o certificado expirou"], 1, "Atua sobre o impacto no usuário."],
  ]),
  QZ("quiz-mesh-zero-trust", "Verificação: zero trust entre serviços", "Cinco perguntas sobre mTLS, mesh e políticas.", "zero-trust-e-validacao", "Avançado", [
    ["O que o mTLS acrescenta ao TLS comum?", ["Compressão", "Autenticação do cliente por certificado, além do servidor", "Cache", "Tokens"], 1, "Os dois lados se identificam."],
    ["Para que serve um sidecar em um mesh?", ["Armazenar dados", "Cuidar de TLS, retries e métricas ao lado do serviço", "Substituir o banco", "Gerar relatórios"], 1, "Tira essas preocupações do código."],
    ["Por que certificados de vida curta?", ["Para economizar", "Para limitar o uso de um certificado roubado", "Para reduzir a latência", "Por padrão de DNS"], 1, "Com rotação automática, o custo operacional é baixo."],
    ["O que uma AuthorizationPolicy define?", ["A cor da API", "Quais serviços podem chamar quais", "O tamanho do payload", "O tempo de cache"], 1, "Barra o movimento lateral."],
    ["O que é tráfego east-west?", ["O tráfego de internet para a borda", "O tráfego entre serviços internos", "O tráfego de logs", "O tráfego de DNS"], 1, "Também precisa de autenticação e autorização."],
  ]),
  QZ("quiz-contrato-evolucao", "Verificação: contratos e evolução", "Cinco perguntas sobre mudanças compatíveis e depreciação.", "versionamento-e-checklist", "Avançado", [
    ["Qual mudança costuma ser compatível?", ["Remover um campo", "Adicionar um campo opcional na resposta", "Renomear um campo", "Mudar um tipo"], 1, "Clientes tolerantes ignoram campos novos."],
    ["O header Sunset informa...", ["O horário", "A data em que um recurso deixará de existir", "A versão do cliente", "O tamanho do corpo"], 1, "Permite aos clientes planejar a migração."],
    ["O que um teste de contrato dirigido pelo consumidor verifica?", ["A velocidade", "Se o provedor continua atendendo o que o consumidor usa", "O consumo de CPU", "A UI"], 1, "A quebra aparece antes do deploy."],
    ["Uma depreciação completa tem...", ["Só um aviso", "Aviso, prazo, telemetria de uso e remoção", "Nenhum prazo", "Mudar o domínio"], 1, "O ciclo precisa terminar."],
    ["Novo valor em um enum de resposta pode ser...", ["Sempre seguro", "Uma quebra para clientes que não toleram valores desconhecidos", "Sempre proibido", "Irrelevante"], 1, "Documente que clientes devem tolerar valores novos."],
  ]),
  QZ("quiz-ddos-custo", "Verificação: DDoS e denial of wallet", "Cinco perguntas sobre ataques de volume e de custo.", "ddos-e-denial-of-wallet", "Avançado", [
    ["Onde absorver um ataque volumétrico?", ["Na aplicação", "Na borda, com CDN e proteção DDoS", "No banco", "No cliente"], 1, "O tráfego deve ser filtrado antes da sua infraestrutura."],
    ["O que é denial of wallet?", ["Roubar carteiras", "Abusar de recursos pagos por uso para estourar a fatura", "Um tipo de SQL", "Uma falha de TLS"], 1, "Comum em serverless sem limites."],
    ["Qual a defesa para rotas caras?", ["Deixar abertas", "Autenticação antes do trabalho caro, limites e alarmes de orçamento", "Mais memória", "Comprimir respostas"], 1, "Recuse o anônimo cedo e limite a concorrência."],
    ["O que é o HTTP/2 Rapid Reset?", ["Um bug de DNS", "Abrir e cancelar streams em massa para sobrecarregar o servidor", "Uma regra de cache", "Um tipo de token"], 1, "Exige mitigação em proxies e servidores."],
    ["Um ataque de lógica de negócio, como abusar de cupons...", ["É barrado pela CDN", "Precisa de regras no próprio negócio, como limites por conta", "Não existe", "Só afeta o banco"], 1, "O tráfego é legítimo, o uso é abusivo."],
  ]),
  QZ("quiz-programa-seguranca", "Verificação: programa de segurança", "Cinco perguntas sobre inventário, métricas e cultura.", "programa-de-seguranca", "Avançado", [
    ["Por que manter um inventário de APIs?", ["Por estética", "Não se protege o que não se conhece, e APIs zumbis e sombra são riscos", "Para reduzir o tráfego", "Para gerar docs"], 1, "O gateway e os logs ajudam a descobrir APIs esquecidas."],
    ["O que é uma API sombra (shadow)?", ["Uma API de teste", "Uma API em produção que a organização não conhece ou não gerencia", "Uma API em HTTPS", "Uma API com cache"], 1, "Sem dono, sem monitoramento e sem patches."],
    ["O que são consumidores inseguros de APIs?", ["Clientes sem internet", "Serviços que confiam sem validar nas respostas de APIs de terceiros", "Apps lentos", "Ferramentas de teste"], 1, "Trate dados de terceiros como entrada não confiável."],
    ["Para que serve um security champion?", ["Substituir a equipe de segurança", "Uma referência de segurança dentro de cada time, aproximando as práticas do dia a dia", "Fazer o deploy", "Revisar contratos"], 1, "Aproxima a segurança do desenvolvimento."],
    ["O que o FAPI acrescenta ao OAuth?", ["Mais telas", "Um perfil de segurança reforçado para APIs financeiras", "Um novo protocolo de rede", "Cache"], 1, "Exige PAR, tokens vinculados e assinaturas fortes."],
  ]),
];
