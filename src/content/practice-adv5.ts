import type { PracticeItem } from "./types";
import { A, L, W, MEM, DET } from "./practice-h";

export const ADV_5: PracticeItem[] = [
  /* ---------- Arquitetura ---------- */
  A("arq-webhooks-plataforma", "Monte a arquitetura: plataforma de webhooks", "Entregar eventos a milhares de clientes sem derrubar ninguém.", "filas-e-eventos", "Avançado", "Sua plataforma envia webhooks e os clientes têm endpoints instáveis. Hoje a entrega é síncrona.", [
    ["Eventos perdidos", "%", 8, 0.1, "max"], ["Atraso na API de pedidos", " ms", 900, 200, "max"], ["Entregas duplicadas sem controle", "%", 6, 0.5, "max"], ["Custo mensal", " mil R$", 4, 12, "max"],
  ], [
    ["Fila de entrega", "Desacopla a API do envio", "queue", [-6, -700, 0, 2]],
    ["Retry com backoff e jitter", "Repete falhas sem sobrecarregar", "bot", [-2, 0, 0, 1]],
    ["Dead letter queue", "Guarda o que não entregou", "queue", [-0.2, 0, 0, 1]],
    ["Assinatura e id do evento", "Receptor consegue deduplicar", "key", [0, 0, -5.5, 0.5]],
    ["Entrega em tempo real, sem fila", "Chama o cliente na hora", "client", [0, 400, 0, 0]],
    ["Cluster dedicado por cliente", "Um conjunto de máquinas para cada um", "server", [-1, -100, 0, 20]],
  ]),
  A("arq-graphql-gateway", "Monte a arquitetura: GraphQL em produção", "Proteger um endpoint único contra consultas abusivas.", "owasp-api-top-10", "Avançado", "Uma API GraphQL pública sofre com consultas caras e leitura indevida de campos.", [
    ["Consultas abusivas aceitas", "%", 30, 1, "max"], ["Campos sem autorização", "%", 25, 0, "max"], ["Latência p95", " ms", 1200, 400, "max"], ["Custo mensal", " mil R$", 5, 10, "max"],
  ], [
    ["Limite de profundidade e custo", "Recusa antes de executar", "shield", [-25, 0, -300, 1]],
    ["Autorização nos resolvers", "Permissão por campo e objeto", "auth", [0, -25, 40, 1]],
    ["Dataloader", "Agrupa as consultas ao banco", "db", [0, 0, -600, 1]],
    ["Persisted queries", "Só consultas aprovadas", "doc", [-6, 0, -50, 1]],
    ["Aumentar o banco 4x", "Mais hardware", "db", [0, 0, -200, 6]],
    ["Introspecção ligada para todos", "Facilita os clientes", "doc", [4, 0, 0, 0]],
  ]),
  A("arq-multitenant-saas", "Monte a arquitetura: SaaS multi-tenant", "Isolamento forte com um custo razoável.", "autorizacao-bola", "Avançado", "Uma plataforma B2B atende 300 clientes em um mesmo banco e já teve um quase vazamento entre tenants.", [
    ["Risco de acesso entre tenants", "%", 40, 2, "max"], ["Tenants afetados por um vizinho barulhento", "%", 60, 5, "max"], ["Custo mensal", " mil R$", 10, 25, "max"],
  ], [
    ["Tenant no token (claim)", "Não vem do cliente", "auth", [-20, 0, 0.5]],
    ["Row-level security", "O banco filtra por tenant", "db", [-18, 0, 2]],
    ["Cotas por tenant no gateway", "Limita cada cliente", "gateway", [0, -50, 2]],
    ["Fila separada para jobs pesados", "Isola o trabalho caro", "queue", [0, -10, 3]],
    ["Banco isolado por tenant", "300 bancos", "db", [-10, -20, 40]],
    ["Cache compartilhado sem chave de tenant", "Barato", "cache", [15, 0, -1]],
  ]),
  A("arq-eventos-consistencia", "Monte a arquitetura: pedidos com saga", "Consistência entre três serviços sem transação global.", "filas-e-eventos", "Avançado", "Pedido, pagamento e estoque falham de forma independente, e há cobranças sem entrega.", [
    ["Pedidos inconsistentes", "%", 5, 0.1, "max"], ["Eventos perdidos", "%", 3, 0, "max"], ["Cobranças duplicadas", "%", 2, 0, "max"], ["Complexidade", " pts", 2, 8, "max"],
  ], [
    ["Outbox", "Dado e evento na mesma transação", "db", [-1, -3, 0, 1.5]],
    ["Saga com compensações", "Desfaz os passos concluídos", "monitor", [-4, 0, 0, 2.5]],
    ["Consumidores idempotentes", "A repetição não duplica", "server", [0, 0, -2, 1]],
    ["Chaves de idempotência na cobrança", "Evita cobrar duas vezes", "key", [0, 0, -2, 1]],
    ["Transação distribuída (2PC)", "Bloqueios entre serviços", "db", [-4.5, 0, 0, 6]],
    ["Retry infinito", "Tentar até funcionar", "bot", [0, 0, 3, 0.5]],
  ]),
  A("arq-borda-ddos", "Monte a arquitetura: defesa em camadas", "Segurar um ataque volumétrico e abusos de aplicação.", "ddos-e-denial-of-wallet", "Avançado", "Uma API de varejo sofreu um HTTP flood de 200 mil req/s e um bot que abusa de cupons.", [
    ["Tráfego malicioso que chega à origem", "%", 70, 5, "max"], ["Abuso de cupons", "%", 40, 5, "max"], ["Latência p95", " ms", 900, 300, "max"], ["Custo mensal", " mil R$", 8, 20, "max"],
  ], [
    ["CDN com proteção DDoS", "Absorve na borda", "cdn", [-50, 0, -400, 4]],
    ["WAF com regras gerenciadas", "Filtra assinaturas de ataque", "shield", [-18, -5, -80, 2]],
    ["Rate limiting por chave e IP", "Gateway limita o volume", "gateway", [-10, -15, -120, 1]],
    ["Regra de negócio: um cupom por conta", "Barra o abuso lógico", "auth", [0, -25, 0, 0.5]],
    ["Dobrar a frota de servidores", "Mais capacidade", "server", [0, 0, -300, 12]],
    ["Liberar a API sem autenticação", "Simplifica", "client", [15, 10, 0, 0]],
  ]),
  A("arq-token-seguro", "Monte a arquitetura: tokens ligados à chave", "Reduzir o dano de um token roubado.", "tokens-vinculados-e-oidc", "Avançado", "Tokens bearer de um app móvel foram roubados e reutilizados em outros aparelhos.", [
    ["Tokens roubados que funcionam", "%", 100, 5, "max"], ["Janela de uso de um token", " min", 60, 10, "max"], ["Atrito no login", " pts", 1, 4, "max"],
  ], [
    ["DPoP", "O token só vale com a chave do app", "key", [-85, 0, 1]],
    ["Access token de 10 minutos", "Menos tempo para o roubo ser útil", "auth", [-10, -50, 0.5]],
    ["Rotação do refresh token", "Detecta o reuso", "auth", [-5, 0, 0.5]],
    ["Armazenamento seguro do sistema", "Keychain e Keystore", "shield", [-10, 0, 0]],
    ["Verificação por SMS a cada chamada", "Muito atrito", "user", [-20, 0, 6]],
    ["Token de 30 dias", "Menos logins", "auth", [5, 40000, -1]],
  ]),
  A("arq-cache-hierarquico", "Monte a arquitetura: cache em camadas", "Latência baixa sem servir dados de outro usuário.", "cache", "Avançado", "Uma API de catálogo e perfil sofre com picos. O banco chega a 95% de CPU.", [
    ["CPU do banco", "%", 95, 50, "max"], ["Latência p95", " ms", 800, 200, "max"], ["Vazamento de dados pessoais em cache", "%", 10, 0, "max"], ["Custo mensal", " mil R$", 6, 14, "max"],
  ], [
    ["CDN para o catálogo", "Cache público com TTL", "cdn", [-30, -300, 0, 2]],
    ["Cache de aplicação com chave por usuário", "Para dados pessoais", "cache", [-25, -250, 0, 2]],
    ["Cache-Control: private em respostas pessoais", "Cache compartilhado não guarda", "shield", [0, 0, -10, 0]],
    ["stale-while-revalidate", "Serve o velho e atualiza", "cache", [-10, -100, 0, 0]],
    ["Cache compartilhado por URL para tudo", "Barato e simples", "cache", [-30, -300, 10, 0]],
    ["Banco 3x maior", "Mais hardware", "db", [-35, -250, 0, 9]],
  ]),
  A("arq-observabilidade-slo", "Monte a arquitetura: confiabilidade com SLO", "Detectar cedo e achar a causa depressa.", "observabilidade", "Avançado", "Os incidentes demoram 90 minutos para serem detectados e 3 horas para serem resolvidos.", [
    ["Tempo para detectar", " min", 90, 5, "max"], ["Tempo para resolver", " min", 180, 45, "max"], ["Alertas falsos por semana", " alertas", 60, 5, "max"], ["Custo mensal", " mil R$", 3, 9, "max"],
  ], [
    ["SLOs com alerta de burn rate", "Alerta sobre o impacto no usuário", "monitor", [-85, 0, -56, 1]],
    ["Tracing distribuído", "Mostra onde o tempo se perde", "monitor", [0, -90, 0, 3]],
    ["Logs estruturados com correlation id", "Liga os logs de uma requisição", "doc", [0, -35, 0, 1]],
    ["Runbooks e rollback automatizado", "Mitigação rápida", "bot", [-3, -40, 0, 1]],
    ["Alerta em toda métrica de CPU", "Muito ruído", "monitor", [-5, 0, 80, 1]],
    ["Contratar um time de plantão extra", "Mais gente", "user", [-10, -20, 0, 10]],
  ]),
  A("arq-gateway-evolucao", "Monte a arquitetura: gateway e evolução", "Lançar versões novas sem quebrar os clientes.", "kong-em-producao", "Avançado", "As mudanças de API causam quebras mensais em parceiros, e os lançamentos são arriscados.", [
    ["Quebras de clientes por mês", "", 6, 0, "max"], ["Impacto de um lançamento ruim", "% do tráfego", 100, 5, "max"], ["Custo mensal", " mil R$", 5, 12, "max"],
  ], [
    ["Lançamento canário no gateway", "Começa com 5% do tráfego", "gateway", [0, -95, 2]],
    ["Teste de contrato no CI", "Evita quebrar consumidores", "doc", [-4, 0, 1]],
    ["Depreciação com Sunset e telemetria", "Aposenta com aviso", "monitor", [-2, 0, 1]],
    ["Versão na URL e roteamento por caminho", "Duas versões ao mesmo tempo", "gateway", [0, 0, 1]],
    ["Congelar a API para sempre", "Sem mudanças, sem quebras", "doc", [-6, 0, 0]],
    ["Lançar às sextas, para todos", "Rápido", "server", [3, 0, 0]],
  ]),
  A("arq-mesh-zero-trust", "Monte a arquitetura: zero trust entre serviços", "Barrar o movimento lateral dentro do cluster.", "zero-trust-e-validacao", "Avançado", "Um pod comprometido consegue chamar qualquer serviço interno, e o tráfego não é criptografado.", [
    ["Serviços alcançáveis pelo pod comprometido", "%", 100, 10, "max"], ["Tráfego interno sem criptografia", "%", 100, 0, "max"], ["Latência adicionada", " ms", 0, 15, "max"], ["Custo mensal", " mil R$", 5, 12, "max"],
  ], [
    ["Service mesh com mTLS", "Criptografa e identifica", "shield", [0, -100, 5, 3]],
    ["AuthorizationPolicy por serviço", "Quem chama quem", "auth", [-85, 0, 2, 0.5]],
    ["Certificados de vida curta", "Rotação automática", "key", [0, 0, 1, 1]],
    ["Network policies", "Bloqueio na rede", "shield", [-10, 0, 0, 0.5]],
    ["Inspeção profunda de todo pacote", "Tudo é analisado", "monitor", [-5, 0, 40, 6]],
    ["Nada, a rede é interna", "Confiar", "client", [0, 0, 0, 0]],
  ]),

  /* ---------- Debug de log ---------- */
  L("log-webhook-replay", "Debug de log: eventos repetidos", "Um mesmo evento processado várias vezes.", "filas-e-eventos", "Avançado", "O financeiro reclama de créditos duplicados. Veja o log do receptor de webhooks.", [
    "09:00:01 evento=evt_81 tipo=pagamento.aprovado assinatura=ok ts=09:00:00 -> creditado",
    "09:05:12 evento=evt_82 tipo=pagamento.aprovado assinatura=ok ts=09:05:11 -> creditado",
    "09:05:42 evento=evt_82 tipo=pagamento.aprovado assinatura=ok ts=09:05:11 -> creditado",
    "09:06:12 evento=evt_82 tipo=pagamento.aprovado assinatura=ok ts=09:05:11 -> creditado",
    "09:10:00 evento=evt_83 tipo=pagamento.aprovado assinatura=ok ts=09:09:59 -> creditado",
  ], "09:05:42", "O que o log mostra?", [
    "O mesmo evento chega várias vezes e o receptor credita todas, sem checar o id",
    "A assinatura está inválida",
    "O timestamp está no futuro",
    "O emissor usa o segredo errado",
  ], "O evt_82 foi creditado três vezes. O receptor precisa registrar o id do evento e ser idempotente."),
  L("log-graphql-custo", "Debug de log: consultas pesadas", "A API cai quando um cliente específico chama.", "owasp-api-top-10", "Avançado", "A CPU dispara a cada poucos minutos. Veja o log de consultas.", [
    "14:00:01 client=app-web op=ListaProdutos depth=3 cost=40 ms=35",
    "14:00:02 client=app-web op=Produto depth=2 cost=12 ms=18",
    "14:00:04 client=k-9981 op=anon depth=47 cost=88000 ms=29000",
    "14:00:05 client=app-web op=Carrinho depth=3 cost=30 ms=28",
    "14:00:30 client=k-9981 op=anon depth=51 cost=94000 ms=31000",
  ], "depth=47", "Qual a causa da CPU alta?", [
    "Consultas anônimas muito profundas e caras, sem limite de profundidade nem custo",
    "O app web faz consultas demais",
    "O banco está sem índices",
    "Falta cache de CDN",
  ], "O cliente k-9981 manda consultas de 47 e 51 níveis. Limites de profundidade e custo barrariam isso."),
  L("log-ratelimit-redis", "Debug de log: o limite que vaza", "Um cliente passa de 100 por minuto.", "rate-limiting", "Avançado", "O limite é 100 chamadas por minuto por chave, mas um cliente fez muito mais. O contador é lido e depois incrementado.", [
    "10:00:00.001 chave=k1 inst=a get=99 permitido",
    "10:00:00.002 chave=k1 inst=b get=99 permitido",
    "10:00:00.002 chave=k1 inst=c get=99 permitido",
    "10:00:00.003 chave=k1 inst=a incr=100",
    "10:00:00.004 chave=k1 inst=b incr=101",
    "10:00:00.004 chave=k1 inst=c incr=102",
  ], "inst=b get=99", "Qual a causa?", [
    "Ler e incrementar em dois passos: instâncias concorrentes leem o mesmo valor antes de qualquer incremento",
    "O Redis está fora do ar",
    "O limite foi configurado em 200",
    "A chave expirou",
  ], "A leitura e o incremento precisam ser atômicos (INCR com verificação, ou um script Lua)."),
  L("log-cache-pessoal", "Debug de log: o perfil trocado", "Um usuário viu o perfil de outro.", "cache", "Avançado", "Um cliente relatou ver dados de outra pessoa. Veja o log da camada de cache.", [
    "11:02:10 user=u-41 GET /perfil cache=MISS grava chave=/perfil ttl=3600",
    "11:02:15 user=u-77 GET /perfil cache=HIT chave=/perfil",
    "11:02:20 user=u-12 GET /perfil cache=HIT chave=/perfil",
    "11:03:00 user=u-41 GET /pedidos cache=MISS grava chave=/pedidos?u=41",
  ], "user=u-77 GET /perfil cache=HIT", "O que explica o problema?", [
    "A chave de cache de /perfil não inclui o usuário, e todos recebem o perfil de u-41",
    "O TTL é longo demais",
    "O usuário u-77 não está autenticado",
    "A CDN está fora do ar",
  ], "Compare a chave de /pedidos, que inclui o usuário, com /perfil, que não inclui."),
  L("log-jwks-rotacao", "Debug de log: depois da rotação de chaves", "Falhas de autenticação depois de trocar a chave.", "jwt", "Avançado", "Logo após a rotação da chave de assinatura, as APIs rejeitam parte dos tokens.", [
    "16:00:00 auth-server rotacao kid=k2 ativa; kid=k1 removida do JWKS",
    "16:00:05 api-pedidos token kid=k1 -> 401 chave desconhecida",
    "16:00:06 api-pedidos token kid=k1 -> 401 chave desconhecida",
    "16:00:07 api-pedidos token kid=k2 -> 200",
    "16:00:30 api-pedidos token kid=k1 -> 401 chave desconhecida",
  ], "kid=k1 removida do JWKS", "Qual o erro no procedimento?", [
    "A chave antiga saiu do JWKS enquanto ainda havia tokens vivos assinados com ela",
    "O novo kid está incorreto",
    "O token está expirado",
    "A API usa o algoritmo errado",
  ], "A chave antiga deve ficar no JWKS até o último token assinado com ela expirar."),
  L("log-saga-falha", "Debug de log: cobrança sem entrega", "O cliente foi cobrado e não recebeu nada.", "filas-e-eventos", "Avançado", "O suporte tem chamados de clientes cobrados sem pedido confirmado.", [
    "12:00:00 pedido=p-5 criado status=pendente",
    "12:00:01 pagamento p-5 cobrado R$ 120",
    "12:00:02 estoque p-5 reservar ERRO sem_estoque",
    "12:00:02 orquestrador p-5 erro registrado, seguindo",
    "12:00:03 pedido=p-5 status=cancelado",
  ], "erro registrado, seguindo", "Qual a causa?", [
    "O orquestrador registra o erro mas não executa a compensação (estorno do pagamento)",
    "O estoque está lento",
    "O pedido foi criado duas vezes",
    "A cobrança foi recusada",
  ], "O pedido foi cancelado, mas o pagamento continua cobrado: falta o estorno."),
  L("log-mtls-recusa", "Debug de log: chamadas recusadas", "Um serviço novo não consegue chamar outro.", "zero-trust-e-validacao", "Avançado", "O serviço de relatórios, recém-implantado, recebe 403 do serviço de faturas.", [
    "13:00:00 faturas conexao mtls ok peer=spiffe://prod/ns/pedidos",
    "13:00:02 faturas conexao mtls ok peer=spiffe://prod/ns/relatorios",
    "13:00:02 faturas authz DENY principal=spiffe://prod/ns/relatorios",
    "13:00:03 faturas authz ALLOW principal=spiffe://prod/ns/pedidos",
  ], "DENY principal", "Qual a causa?", [
    "O mTLS funciona, mas a política não inclui o serviço de relatórios entre os chamadores permitidos",
    "O certificado do serviço expirou",
    "O TLS não está habilitado",
    "A rede está bloqueada",
  ], "A conexão mTLS está ok (identidade confirmada). Quem nega é a política de autorização."),
  L("log-etag-412", "Debug de log: edições que falham", "Usuários perdem o que escreveram.", "cache", "Avançado", "Dois editores trabalham no mesmo produto. Um deles reclama de erro, e outro, de edição perdida.", [
    "15:00:00 PUT /produtos/7 if-match=\"v4\" -> 200 etag=\"v5\"",
    "15:00:01 PUT /produtos/7 if-match=\"v4\" -> 412",
    "15:00:09 PUT /produtos/8 (sem if-match) -> 200 etag=\"v3\"",
    "15:00:09 PUT /produtos/8 (sem if-match) -> 200 etag=\"v4\"",
  ], "PUT /produtos/8 (sem if-match) -> 200 etag=\"v3\"", "O que o log mostra?", [
    "O produto 7 é protegido por If-Match (o 412 evita sobrescrever), mas o 8 aceita escritas sem If-Match, e uma sobrescreve a outra",
    "O produto 7 está corrompido",
    "O servidor devolve ETags aleatórios",
    "O cache não funciona",
  ], "O 412 é o comportamento desejado. O problema é aceitar PUT sem If-Match."),
  L("log-tenant-vazamento", "Debug de log: um tenant lê dados de outro", "Uma consulta sem filtro por tenant.", "autorizacao-bola", "Avançado", "O time de segurança viu um volume atípico de linhas retornadas para um tenant pequeno.", [
    "17:00:00 tenant=t-12 GET /faturas rows=14 sql=\"... WHERE tenant_id = 't-12'\"",
    "17:00:02 tenant=t-12 GET /faturas/exportar rows=48210 sql=\"SELECT * FROM faturas\"",
    "17:00:05 tenant=t-33 GET /faturas rows=9 sql=\"... WHERE tenant_id = 't-33'\"",
  ], "rows=48210", "O que aconteceu?", [
    "A rota de exportação não filtra por tenant e devolve as faturas de todos os clientes",
    "O tenant t-12 tem muitas faturas",
    "O banco duplicou as linhas",
    "A paginação está desligada, e só isso",
  ], "A consulta de exportação foi escrita sem o filtro. Row-level security evitaria o vazamento mesmo com o erro no código."),
  L("log-circuit-breaker", "Debug de log: o breaker que não abre", "A dependência está fora e o serviço também.", "timeouts-retries-idempotencia", "Avançado", "O serviço de checkout travou quando o parceiro de frete caiu.", [
    "18:00:00 frete cotar ms=210 ok",
    "18:00:30 frete cotar timeout=30000ms",
    "18:00:60 frete cotar timeout=30000ms retry=2",
    "18:01:30 frete cotar timeout=30000ms retry=3",
    "18:01:45 checkout threads=200/200 fila=1800",
  ], "timeout=30000ms retry=2", "Qual a causa da queda do checkout?", [
    "Timeout de 30 s com retries e sem circuit breaker: as threads se esgotam esperando o parceiro",
    "O parceiro de frete é rápido demais",
    "O checkout usa muitos índices",
    "Falta mais memória",
  ], "Timeout curto e circuit breaker fariam o checkout falhar rápido ou usar um frete padrão."),
  L("log-sse-reconexao", "Debug de log: o painel que perde eventos", "Reconexões que recomeçam do zero.", "filas-e-eventos", "Avançado", "O painel em tempo real mostra lacunas depois de quedas de rede.", [
    "19:00:00 SSE abre conn=c1 last-event-id=-",
    "19:00:12 evento id=41 enviado conn=c1",
    "19:00:13 evento id=42 enviado conn=c1",
    "19:00:14 conn=c1 caiu",
    "19:00:15 evento id=43 gerado sem conexoes",
    "19:00:20 SSE abre conn=c2 last-event-id=42",
    "19:00:20 servidor retoma a partir do tempo atual",
  ], "retoma a partir do tempo atual", "Qual a falha?", [
    "O servidor ignora o Last-Event-ID, e o evento 43, gerado durante a queda, se perde",
    "O cliente enviou o id errado",
    "O evento 41 foi duplicado",
    "A conexão c1 nunca abriu",
  ], "O cliente pediu para retomar depois do 42, mas o servidor retoma do tempo atual."),

  /* ---------- Termo ---------- */
  W("termo-av-hmac", "Decifre o termo: assinatura com segredo", "filas-e-eventos", "Avançado", "HMAC", ["Um código que prova que a mensagem não foi alterada e veio de quem tem o segredo.", "Os webhooks costumam usá-lo, com SHA-256.", "Sigla de Hash-based Message Authentication Code."], "HMAC combina uma função de hash e um segredo compartilhado."),
  W("termo-av-saga", "Decifre o termo: transação em etapas", "filas-e-eventos", "Avançado", "SAGA", ["Padrão para operações que passam por vários serviços.", "Cada passo local tem uma ação que o desfaz.", "Substitui a transação distribuída."], "Uma saga encadeia passos locais e compensa os já feitos se um falhar."),
  W("termo-av-outbox", "Decifre o termo: evento na mesma transação", "filas-e-eventos", "Avançado", "OUTBOX", ["Tabela que guarda os eventos a publicar.", "Grava o dado e o evento juntos, na mesma transação.", "Um processo separado publica depois."], "O outbox evita gravar sem publicar e publicar sem gravar."),
  W("termo-av-jwks", "Decifre o termo: as chaves públicas", "jwt", "Avançado", "JWKS", ["Documento JSON com as chaves públicas de um emissor.", "As APIs usam para verificar a assinatura dos tokens.", "Facilita a rotação: cada chave tem um kid."], "O JWKS publica as chaves que verificam os JWTs."),
  W("termo-av-etag", "Decifre o termo: a versão do recurso", "cache", "Avançado", "ETAG", ["Header que identifica a versão de um recurso.", "Permite devolver 304 sem enviar o corpo.", "Com If-Match, evita sobrescrever edições."], "O ETag é o identificador da versão usado em validação e concorrência."),
  W("termo-av-bulkhead", "Decifre o termo: compartimentos estanques", "aws-resiliencia", "Avançado", "BULKHEAD", ["Padrão de isolar recursos por função ou dependência.", "O nome vem dos compartimentos de um navio.", "Uma falha em um pool não afoga os outros."], "O bulkhead limita o alcance de uma falha."),
  W("termo-av-sidecar", "Decifre o termo: o proxy ao lado", "zero-trust-e-validacao", "Avançado", "SIDECAR", ["Processo que roda junto de cada serviço.", "Cuida de TLS, retries e métricas.", "É a base de muitos service meshes."], "O sidecar leva as preocupações de rede para fora do código do serviço."),

  /* ---------- Memória ---------- */
  MEM("memoria-av-graphql", "Memória: GraphQL", "owasp-api-top-10", "Avançado", [["Profundidade", "Limite de níveis"], ["Custo", "Teto por consulta"], ["Dataloader", "Resolve o N+1"], ["Persisted query", "Consulta pré-aprovada"], ["Introspecção", "Mapa do schema"], ["Alias", "Várias operações em uma"]]),
  MEM("memoria-av-webhooks", "Memória: webhooks", "filas-e-eventos", "Avançado", [["HMAC", "Assinatura do corpo"], ["Timestamp", "Barra o replay"], ["Event id", "Deduplicação"], ["2xx rápido", "Evita reenvio"], ["DLQ", "Eventos que falharam"], ["Rotação", "Dois segredos por um tempo"]]),
  MEM("memoria-av-mensageria", "Memória: mensageria", "filas-e-eventos", "Avançado", [["Outbox", "Publica sem perder"], ["Saga", "Passos com compensação"], ["At-least-once", "Pode duplicar"], ["Partição", "Mantém a ordem"], ["CQRS", "Leitura separada"], ["Event sourcing", "Estado como eventos"], ["Idempotência", "Repetir sem efeito"]]),
  MEM("memoria-av-cache", "Memória: cache HTTP", "cache", "Avançado", [["ETag", "Versão do recurso"], ["304", "Não modificado"], ["If-Match", "Escrita condicional"], ["412", "Precondição falhou"], ["Vary", "Chave por header"], ["s-maxage", "TTL de CDN"], ["no-store", "Não guardar"]]),
  MEM("memoria-av-ratelimit", "Memória: limites de taxa", "rate-limiting", "Avançado", [["Token bucket", "Permite rajadas"], ["Leaky bucket", "Saída constante"], ["Fixed window", "Janela fixa"], ["Sliding window", "Janela móvel"], ["429", "Muitas requisições"], ["Retry-After", "Quando voltar"]]),
  MEM("memoria-av-tokens", "Memória: tokens avançados", "tokens-vinculados-e-oidc", "Avançado", [["DPoP", "Prova de posse da chave"], ["aud", "Destinatário do token"], ["JWKS", "Chaves públicas"], ["kid", "Id da chave"], ["Token exchange", "Troca por outra audiência"], ["Introspecção", "Consulta de validade"], ["Revogação", "Invalida antes do fim"]]),
  MEM("memoria-av-multitenant", "Memória: multi-tenancy", "autorizacao-bola", "Avançado", [["Tenant", "Cliente da plataforma"], ["RLS", "Filtro no banco"], ["Noisy neighbor", "Vizinho barulhento"], ["Cota", "Limite por cliente"], ["Silo", "Stack isolada"], ["Pool", "Recursos compartilhados"]]),
  MEM("memoria-av-slo", "Memória: confiabilidade", "observabilidade", "Avançado", [["SLI", "O que se mede"], ["SLO", "A meta"], ["SLA", "Contrato"], ["Error budget", "Falha permitida"], ["Burn rate", "Velocidade de gasto"], ["Span", "Etapa de um trace"], ["Cardinalidade", "Valores distintos"]]),
  MEM("memoria-av-resiliencia", "Memória: resiliência", "aws-resiliencia", "Avançado", [["Circuit breaker", "Interrompe chamadas"], ["Bulkhead", "Isolamento de recursos"], ["Backoff", "Espera crescente"], ["Jitter", "Aleatoriedade na espera"], ["Load shedding", "Descartar o excedente"], ["Timeout", "Limite de espera"], ["Fallback", "Plano alternativo"]]),
  MEM("memoria-av-servicos", "Memória: segurança entre serviços", "zero-trust-e-validacao", "Avançado", [["mTLS", "Certificado dos dois lados"], ["SPIFFE", "Identidade da carga"], ["Sidecar", "Proxy ao lado"], ["Mesh", "Malha de serviços"], ["East-west", "Tráfego interno"], ["Policy", "Quem chama quem"]]),

  /* ---------- Detetive ---------- */
  DET("det-av-webhook-duplicado", "Detetive: créditos duplicados", "filas-e-eventos", "Avançado", "O financeiro encontrou créditos duplicados vindos de webhooks de pagamento. Abra até 3 pistas.", [
    ["Assinaturas dos eventos", "Todas as assinaturas conferem, e o segredo não vazou.", false],
    ["Ids de evento processados", "O evento evt_82 aparece três vezes com o mesmo id, em intervalos de 30 segundos.", true],
    ["Respostas do receptor", "O receptor respondeu 500 nas duas primeiras entregas do evt_82 depois de creditar, e 200 na terceira.", true],
    ["Tráfego de rede", "Sem picos anormais.", false],
    ["Versão do emissor", "Sem mudanças recentes.", false],
  ], "Qual a causa?", ["O receptor credita antes de confirmar e não deduplica: o emissor repete por causa do 500, e cada repetição credita de novo", "O segredo vazou e há um atacante", "O emissor tem um bug que duplica eventos", "A rede reenvia pacotes"], "A combinação de erro depois do efeito e a falta de idempotência cria duplicatas."),
  DET("det-av-vazamento-tenant", "Detetive: dados de outro cliente", "autorizacao-bola", "Avançado", "Um cliente da plataforma afirma ter visto faturas de outra empresa em um relatório. Abra até 3 pistas.", [
    ["Autenticação", "O login do usuário é válido, e o token traz o tenant t-12.", false],
    ["Consulta do relatório", "O relatório novo executa SELECT * FROM faturas, sem filtro por tenant.", true],
    ["Row-level security", "Está desativada para a tabela de faturas desde a migração de ontem.", true],
    ["Cota do tenant", "Dentro do limite.", false],
    ["Logs de login", "Sem tentativas suspeitas.", false],
  ], "Qual a causa?", ["Uma consulta sem filtro e sem RLS, que deixou de proteger o banco depois da migração", "Um atacante roubou o token", "O cache da CDN guardou o relatório", "O usuário é administrador"], "Código sem filtro e a defesa em profundidade desligada se somaram."),
  DET("det-av-cobranca-dobrada", "Detetive: cobrança em dobro", "timeouts-retries-idempotencia", "Avançado", "Clientes foram cobrados duas vezes depois de um dia de lentidão. Abra até 3 pistas.", [
    ["Latência do provedor", "O p99 do provedor de pagamentos passou de 2 s para 14 s durante a tarde.", true],
    ["Retries do cliente", "O app repete a chamada de cobrança após 10 s, com uma nova Idempotency-Key a cada tentativa.", true],
    ["Antifraude", "Sem alterações.", false],
    ["Versão do app", "Sem lançamentos na semana.", false],
    ["Taxa de recusa", "Normal, em 2%.", false],
  ], "Qual a causa?", ["Timeout curto e retries com uma chave de idempotência nova: a primeira cobrança conclui, e a repetição cria outra", "O antifraude cobrou de novo", "O provedor duplicou as cobranças por conta própria", "Houve ataque de força bruta"], "A mesma Idempotency-Key deve ser usada em todas as tentativas da mesma operação."),
  DET("det-av-token-roubado", "Detetive: sessão em dois países", "tokens-vinculados-e-oidc", "Avançado", "Um usuário tem chamadas simultâneas do Brasil e da Romênia com o mesmo token. Abra até 3 pistas.", [
    ["Tipo do token", "Bearer, de 24 horas, sem vínculo com o aparelho.", true],
    ["Origem das chamadas romenas", "Um IP de hospedagem, com user-agent de script, repetindo o mesmo token.", true],
    ["Senha do usuário", "Não houve troca de senha nem tentativas falhas de login.", false],
    ["Atividade de login", "Um único login hoje, no Brasil.", false],
    ["Versão da API", "Sem mudanças.", false],
  ], "Qual a causa mais provável?", ["O token bearer vazou e foi reutilizado por outro cliente, porque nada o liga ao aparelho original", "A senha foi descoberta por força bruta", "O usuário viajou", "A API é lenta"], "Tokens ligados a uma chave (DPoP ou mTLS) e de vida curta reduziriam o dano."),
  DET("det-av-fila-travada", "Detetive: a fila que não anda", "filas-e-eventos", "Avançado", "A fila de pedidos parou de ser consumida, e a latência dos clientes subiu. Abra até 3 pistas.", [
    ["Consumidores", "Os consumidores estão em execução, com CPU baixa.", false],
    ["Mensagem na cabeça da fila", "A mensagem m-901 está sendo processada de novo a cada 30 segundos há horas, com erro de parsing.", true],
    ["Configuração da fila", "Sem dead letter queue e com retries ilimitados.", true],
    ["Tamanho da fila", "Cresce sem parar, mas em ritmo normal de entrada.", false],
    ["Rede", "Sem perdas.", false],
  ], "Qual a causa?", ["Uma mensagem inválida sem limite de retries nem DLQ trava a fila", "Os consumidores estão sem CPU", "A rede está lenta", "A fila está cheia demais"], "Uma dead letter queue e um número máximo de tentativas resolveriam."),
  DET("det-av-cache-perfil", "Detetive: o perfil errado", "cache", "Avançado", "Alguns usuários veem o perfil de outras pessoas. Abra até 3 pistas.", [
    ["Autenticação", "Os tokens são válidos e diferentes entre os usuários.", false],
    ["Chave de cache", "A chave de /perfil é só o caminho, sem o usuário.", true],
    ["Cache-Control da resposta", "public, max-age=3600 em /perfil.", true],
    ["Banco de dados", "Os dados no banco estão corretos.", false],
    ["Logs de erro", "Sem erros.", false],
  ], "Qual a causa?", ["Uma resposta pessoal marcada como pública e com chave sem o usuário, guardada em um cache compartilhado", "O banco devolve dados trocados", "Os tokens se misturam", "A CDN falhou"], "Respostas pessoais precisam de private ou no-store e de chaves por usuário."),
  DET("det-av-graphql-cpu", "Detetive: a CPU que dispara", "owasp-api-top-10", "Avançado", "A API GraphQL derruba o banco todo dia por volta das 15h. Abra até 3 pistas.", [
    ["Consultas mais lentas", "Uma consulta lista pedidos e, para cada pedido, itens, produtos e fornecedores, a uma profundidade de 9 níveis.", true],
    ["Consultas ao banco por requisição", "Essa requisição gera 4.800 consultas ao banco, uma por item.", true],
    ["Volume de tráfego", "Estável.", false],
    ["Deploys", "Nenhum.", false],
    ["Cache da CDN", "Fora do caminho do GraphQL.", false],
  ], "Qual a causa?", ["Consultas profundas com N+1 nos resolvers, sem limite de custo", "Pico de tráfego", "Um deploy com bug", "Falha de rede"], "Dataloader e limites de profundidade e custo resolvem."),
  DET("det-av-contrato-quebra", "Detetive: o parceiro que parou", "versionamento-e-checklist", "Avançado", "Um parceiro passou a receber erros às 10h de ontem, sem mudança do lado dele. Abra até 3 pistas.", [
    ["Deploy da API", "Ontem às 9h50, a API mudou o campo valor de número para texto, como \"10.50\".", true],
    ["Erros do parceiro", "Falha de parsing: o campo valor esperado como número.", true],
    ["Disponibilidade", "100%.", false],
    ["Certificados TLS", "Válidos.", false],
    ["Rate limiting", "O parceiro está longe do limite.", false],
  ], "Qual a causa?", ["Uma breaking change no tipo do campo, sem versão nem teste de contrato", "Queda da API", "Certificado expirado", "Rate limiting"], "Mudar o tipo de um campo quebra os clientes. Um teste de contrato o detectaria no CI."),
  DET("det-av-fatura-serverless", "Detetive: custo de funções", "ddos-e-denial-of-wallet", "Avançado", "A fatura de funções serverless dobrou, e o tráfego legítimo é o mesmo. Abra até 3 pistas.", [
    ["Invocações por rota", "A rota /exportar passou de 2 mil para 5 milhões de invocações.", true],
    ["Autenticação", "93% das chamadas à rota /exportar não têm token.", true],
    ["Taxa de erros", "Baixa.", false],
    ["Latência", "Normal.", false],
    ["Região da nuvem", "Sem mudanças.", false],
  ], "Qual a causa?", ["Abuso anônimo de uma rota cara, sem autenticação, rate limiting nem limite de concorrência", "Aumento de preço do provedor", "Mais usuários legítimos", "Uma falha de cache"], "Autenticação antes do trabalho caro e limites protegem contra denial of wallet."),
  DET("det-av-mesh-negado", "Detetive: chamadas negadas", "zero-trust-e-validacao", "Avançado", "Depois de ativar o mTLS estrito, o serviço de relatórios não consegue chamar o de faturas. Abra até 3 pistas.", [
    ["Certificado do serviço de relatórios", "Válido, com identidade spiffe://prod/ns/relatorios.", false],
    ["Política de autorização", "A AuthorizationPolicy do serviço de faturas permite só pedidos e pagamentos.", true],
    ["Resposta recebida", "403 RBAC: access denied, vindo do sidecar, e não da aplicação.", true],
    ["Rede", "Sem bloqueios.", false],
    ["Versão do serviço", "Sem mudanças.", false],
  ], "Qual a causa?", ["A política de autorização não lista o serviço de relatórios como chamador permitido", "O certificado expirou", "A rede bloqueia o tráfego", "O serviço de faturas caiu"], "O mTLS funciona. A negação vem da política, que precisa incluir o novo chamador."),
];
