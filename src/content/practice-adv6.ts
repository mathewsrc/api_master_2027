import type { PracticeItem } from "./types";
import { PA, ST, G, K, B2 } from "./practice-h";

export const ADV_6: PracticeItem[] = [
  /* ---------- Conserte o código ---------- */
  PA("patch-webhook", "Conserte o código: receptor de webhook", "Assinatura, replay e duplicatas.", "filas-e-eventos", "Avançado", "O receptor de webhooks de pagamento aceita eventos falsos e repetidos.", "javascript", [
    "app.post('/hook', express.json(), (req, res) => {",
    "  if (req.headers['x-sig'] == hmac(req.body)) {",
    "    creditar(req.body.pedido);",
    "  }",
    "  res.sendStatus(200);",
    "});",
  ], [
    ["express.json()", "Como obter o corpo para a assinatura?", ["express.raw({ type: 'application/json' })", "express.json()", "express.text()", "Ler o JSON e reserializar"], "app.post('/hook', express.raw({ type: 'application/json' }), (req, res) => {", "A assinatura é calculada sobre os bytes originais, e não sobre o JSON reserializado."],
    ["== hmac", "Como comparar a assinatura?", ["crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(hmac(req.body)))", "==", "===", "includes"], "  if (crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(hmac(req.body)))) {", "Uma comparação em tempo constante não vaza informação pelo tempo."],
    ["creditar(", "O que checar antes de creditar?", ["Se o id do evento já foi processado", "Nada, o emissor repete só se falhar", "O tamanho do corpo", "O user-agent"], "    if (!(await jaProcessado(evento.id))) creditar(req.body.pedido);", "A entrega é at-least-once: sem idempotência, o crédito se repete."],
  ]),
  PA("patch-graphql", "Conserte o código: servidor GraphQL", "Limites e introspecção.", "owasp-api-top-10", "Avançado", "Um servidor GraphQL público está aberto a consultas abusivas.", "javascript", [
    "const server = new ApolloServer({",
    "  typeDefs, resolvers,",
    "  introspection: true,",
    "  validationRules: [],",
    "});",
  ], [
    ["introspection", "O que fazer em produção pública?", ["introspection: false", "introspection: true", "introspection: 'auto'", "Remover o schema"], "  introspection: false,", "A introspecção entrega o mapa do schema inteiro a quem queira atacar."],
    ["validationRules", "Quais regras aplicar?", ["[depthLimit(7), costLimit({ maximo: 1000 })]", "[]", "[depthLimit(1000)]", "[logOnly()]"], "  validationRules: [depthLimit(7), costLimit({ maximo: 1000 })],", "Limites de profundidade e custo recusam consultas caras antes de executar."],
  ]),
  PA("patch-ratelimit", "Conserte o código: contador atômico", "Um limite que não vaza sob concorrência.", "rate-limiting", "Avançado", "O limitador lê e depois incrementa, e a janela nunca expira.", "javascript", [
    "async function permitir(chave) {",
    "  const n = Number(await redis.get(chave));",
    "  if (n >= 100) return false;",
    "  await redis.incr(chave);",
    "  return true;",
    "}",
  ], [
    ["redis.get(chave)", "Como contar sem condição de corrida?", ["const n = await redis.incr(chave);", "const n = Number(await redis.get(chave));", "await redis.set(chave, n + 1)", "Usar uma variável local"], "  const n = await redis.incr(chave);", "O INCR é atômico: cada chamada concorrente recebe um número diferente."],
    ["redis.incr(chave);", "Como fazer a janela expirar?", ["if (n === 1) await redis.expire(chave, 60);", "Nada, o Redis limpa sozinho", "await redis.del(chave) a cada chamada", "await redis.incr(chave);"], "  if (n === 1) await redis.expire(chave, 60);", "Sem um EXPIRE, o contador nunca zera e o cliente fica bloqueado para sempre."],
  ]),
  PA("patch-tenant", "Conserte o código: isolamento de tenant", "O tenant vem do token, e não do cliente.", "autorizacao-bola", "Avançado", "A API multi-tenant aceita o tenant pela URL e consulta sem filtro.", "python", [
    "@app.get('/faturas')",
    "def listar():",
    "    tenant = request.args['tenant']",
    "    return db.query('SELECT * FROM faturas')",
  ], [
    ["request.args", "De onde vem o tenant?", ["tenant = g.claims['tenant_id']", "tenant = request.args['tenant']", "tenant = request.headers['X-Tenant']", "tenant = request.cookies['tenant']"], "    tenant = g.claims['tenant_id']", "O tenant precisa vir de um claim confiável, e não de algo que o cliente controla."],
    ["SELECT *", "Como filtrar?", ["db.query('SELECT id, valor FROM faturas WHERE tenant_id = %s', (tenant,))", "db.query('SELECT * FROM faturas')", "db.query(f'SELECT * FROM faturas WHERE tenant_id = {tenant}')", "db.query('SELECT * FROM faturas LIMIT 10')"], "    return db.query('SELECT id, valor FROM faturas WHERE tenant_id = %s', (tenant,))", "Filtro por tenant, parâmetros ligados (sem injeção) e só as colunas necessárias."],
  ]),
  PA("patch-cache-chave", "Conserte o código: cache de perfil", "A chave e os headers da resposta.", "cache", "Avançado", "O cache compartilhado mistura os perfis dos usuários.", "javascript", [
    "app.get('/perfil', auth, async (req, res) => {",
    "  const chave = 'perfil';",
    "  const hit = await cache.get(chave);",
    "  res.set('Cache-Control', 'public, max-age=3600');",
    "  res.json(hit ?? await carregar(req.user.id));",
    "});",
  ], [
    ["const chave", "Qual deve ser a chave?", ["'perfil:' + req.user.id", "'perfil'", "req.path", "'perfil:' + Date.now()"], "  const chave = 'perfil:' + req.user.id;", "A chave precisa conter o usuário, ou todos recebem o perfil do primeiro."],
    ["public, max-age", "Qual o Cache-Control correto?", ["private, max-age=60", "public, max-age=3600", "public, s-maxage=3600", "max-age=86400"], "  res.set('Cache-Control', 'private, max-age=60');", "Dado pessoal não deve ficar em cache compartilhado, e o TTL deve ser curto."],
  ]),
  PA("patch-jwks", "Conserte o código: chaves do emissor", "Não confie na URL do token.", "jwt", "Avançado", "A verificação busca as chaves em uma URL vinda do próprio token.", "javascript", [
    "async function verificar(token) {",
    "  const { jku, kid } = decodeHeader(token);",
    "  const jwks = await fetch(jku).then(r => r.json());",
    "  return jwt.verify(token, achar(jwks, kid));",
    "}",
  ], [
    ["fetch(jku)", "De onde vêm as chaves?", ["await jwksCache.get(ISSUER_JWKS_URL)", "await fetch(jku)", "await fetch(req.headers.origin)", "await fetch(kid)"], "  const jwks = await jwksCache.get(ISSUER_JWKS_URL);", "A URL do JWKS é configurada na API, e não escolhida pelo token. O cache evita buscas a cada requisição."],
    ["jwt.verify(", "Quais opções passar?", ["{ algorithms: ['RS256'], audience: 'api-pedidos', issuer: ISSUER }", "{}", "{ algorithms: ['none'] }", "{ ignoreExpiration: true }"], "  return jwt.verify(token, achar(jwks, kid), { algorithms: ['RS256'], audience: 'api-pedidos', issuer: ISSUER });", "Algoritmo, audiência e emissor precisam ser fixados."],
  ]),
  PA("patch-circuit-breaker", "Conserte o código: chamada ao parceiro", "Timeout, backoff e um plano alternativo.", "timeouts-retries-idempotencia", "Avançado", "O checkout para quando o serviço de frete fica lento.", "javascript", [
    "async function frete(pedido) {",
    "  for (;;) {",
    "    try { return await http.post('/cotar', pedido); }",
    "    catch (e) { continue; }",
    "  }",
    "}",
  ], [
    ["for (;;)", "Como limitar as tentativas?", ["for (let i = 0; i < 3; i++) {", "for (;;) {", "while (true) {", "for (let i = 0; i < 1e9; i++) {"], "  for (let i = 0; i < 3; i++) {", "Retry infinito amplifica a carga de uma dependência que já está sofrendo."],
    ["http.post", "O que acrescentar à chamada?", ["{ timeout: 2000 }", "{ timeout: 0 }", "{ retries: Infinity }", "Nada"], "    try { return await http.post('/cotar', pedido, { timeout: 2000 }); }", "Sem timeout, a chamada lenta prende a thread."],
    ["continue", "Como esperar entre as tentativas?", ["await sleep(2 ** i * 200 + Math.random() * 100)", "continue", "Repetir na hora", "Ignorar"], "    catch (e) { await sleep(2 ** i * 200 + Math.random() * 100); }", "Backoff exponencial com jitter dá tempo ao parceiro para se recuperar."],
  ]),
  PA("patch-ssrf-url", "Conserte o código: baixar uma imagem por URL", "Bloqueie destinos internos.", "abuso-de-fluxos-e-ssrf", "Avançado", "A API baixa uma imagem de uma URL enviada pelo usuário.", "python", [
    "def baixar(url):",
    "    r = requests.get(url, allow_redirects=True)",
    "    return r.content",
  ], [
    ["requests.get", "Como proteger a chamada?", ["requests.get(url, allow_redirects=False, timeout=3, stream=True)", "requests.get(url, allow_redirects=True)", "requests.get(url, verify=False)", "requests.get(url, timeout=None)"], "    r = requests.get(url, allow_redirects=False, timeout=3, stream=True)", "Sem redirecionamentos, com timeout e leitura em fluxo, para limitar o tamanho."],
    ["def baixar", "O que validar antes?", ["Que o host resolve para um IP público e está em uma lista permitida", "Que a URL termina em .jpg", "Que a URL começa com http", "Nada"], "def baixar(url):\n    validar_destino(url)  # host permitido e IP público", "Extensão e esquema não impedem alcançar 169.254.169.254 ou a rede interna."],
  ]),
  PA("patch-etag-put", "Conserte o código: edição concorrente", "If-Match para não perder alterações.", "cache", "Avançado", "Duas pessoas editam o produto e uma sobrescreve a outra.", "javascript", [
    "app.put('/produtos/:id', async (req, res) => {",
    "  const p = await db.produto(req.params.id);",
    "  await db.salvar(req.params.id, req.body);",
    "  res.json(req.body);",
    "});",
  ], [
    ["const p =", "O que checar antes de salvar?", ["if (req.headers['if-match'] !== p.etag) return res.sendStatus(412);", "Nada", "Se o corpo é JSON", "Se o produto existe, e só isso"], "  if (req.headers['if-match'] !== p.etag) return res.sendStatus(412);", "A escrita só vale se a versão continua a mesma que o cliente leu."],
    ["res.json(req.body)", "O que devolver?", ["O produto salvo, com o novo ETag no header", "O corpo recebido, sem mudanças", "204 sem nada", "O produto antigo"], "  res.set('ETag', novoEtag).json(salvo);", "O cliente precisa do novo ETag para a próxima edição."],
  ]),
  PA("patch-outbox", "Conserte o código: pedido e evento", "Publicação sem perder eventos.", "filas-e-eventos", "Avançado", "O serviço grava o pedido e publica na fila, e às vezes só uma das coisas acontece.", "python", [
    "def criar(pedido):",
    "    db.insert('pedidos', pedido)",
    "    fila.publicar('pedido.criado', pedido)",
  ], [
    ["fila.publicar", "Como garantir consistência?", ["db.insert('outbox', evento) na mesma transação", "fila.publicar antes de gravar", "Duas chamadas seguidas, sem transação", "Ignorar falhas"], "    db.insert('outbox', evento('pedido.criado', pedido))", "O evento entra na mesma transação do dado e é publicado depois por outro processo."],
    ["db.insert('pedidos'", "O que usar em volta?", ["with db.transaction():", "try/except que ignora o erro", "time.sleep(1)", "Nada"], "    with db.transaction():\n        db.insert('pedidos', pedido)", "A transação garante que dado e evento existem juntos ou nenhum existe."],
  ]),
  PA("patch-mesh-policy", "Conserte o código: política de mesh", "Quem pode chamar o serviço de faturas.", "zero-trust-e-validacao", "Avançado", "Qualquer serviço do cluster pode chamar o de faturas, sem criptografia obrigatória.", "yaml", [
    "mtls:",
    "  mode: PERMISSIVE",
    "rules:",
    "  - from:",
    "      - source:",
    "          principals: [\"*\"]",
  ], [
    ["PERMISSIVE", "Qual modo usar?", ["mode: STRICT", "mode: PERMISSIVE", "mode: DISABLE", "mode: OFF"], "  mode: STRICT", "STRICT recusa conexões sem mTLS."],
    ["principals", "Quem deve poder chamar?", ["principals: [\"cluster.local/ns/prod/sa/pedidos\"]", "principals: [\"*\"]", "principals: []", "principals: [\"anonimo\"]"], "          principals: [\"cluster.local/ns/prod/sa/pedidos\"]", "A identidade é a do serviço que de fato precisa chamar."],
  ]),

  /* ---------- Aventuras ---------- */
  ST("aventura-webhook-forjado", "Aventura: o webhook forjado", "Créditos aparecendo sem pagamento. Quem está por trás?", "filas-e-eventos", "Avançado", "O financeiro achou 40 créditos de pagamentos que o provedor nunca confirmou. Você investiga o receptor de webhooks.", {
    t: "O endpoint /hook não confere nenhuma assinatura. O que você faz primeiro?",
    c: [
      ["Bloquear o endpoint até corrigir", { t: "Os pagamentos legítimos deixam de ser creditados e a fila de suporte cresce, mas o abuso para.", c: [
        ["Implementar HMAC, timestamp e idempotência e reabrir", G("Os eventos legítimos voltam, e os falsos são recusados. Você reprocessa os pagamentos perdidos pela API do provedor.", "Assinatura, janela de tempo e deduplicação formam a defesa mínima de um receptor de webhooks.")],
        ["Reabrir só com um filtro de IPs", K("O ataque diminui, mas IPs mudam e um atacante pode forjar o cabeçalho de um proxy.", "IP não substitui a assinatura: use os dois, se quiser, mas a assinatura é o que prova a origem.")],
      ] }],
      ["Reverter os 40 créditos e seguir como está", B2("Na semana seguinte, outros 120 créditos falsos aparecem.", "Sem verificar a assinatura, qualquer um forja eventos. Corrigir os efeitos sem a causa não resolve.")],
    ],
  }),
  ST("aventura-graphql-queda", "Aventura: a consulta que derruba", "A API GraphQL cai toda tarde.", "owasp-api-top-10", "Avançado", "A API GraphQL pública cai por volta das 15h. Os logs mostram uma consulta com 47 níveis.", {
    t: "Qual a sua primeira medida?",
    c: [
      ["Dobrar a capacidade do servidor", { t: "A queda demora mais, mas o atacante simplesmente manda consultas maiores.", c: [
        ["Insistir: mais um servidor", B2("A conta da nuvem triplica e o serviço cai do mesmo jeito.", "Capacidade não resolve um problema de custo ilimitado por consulta.")],
        ["Mudar para limites de profundidade e custo", K("As consultas abusivas passam a ser recusadas, mas o N+1 ainda deixa as consultas normais lentas.", "Os limites barram o abuso, e o dataloader resolve o desempenho normal.")],
      ] }],
      ["Limitar profundidade e custo e usar persisted queries", { t: "Os ataques passam a receber 400 antes de gastar CPU. Agora, a latência das consultas normais.", c: [
        ["Adicionar dataloader nos resolvers", G("O número de consultas ao banco por requisição cai de 4.800 para 12. A API fica estável.", "Limites protegem de abusos, dataloader corrige o N+1, e as duas medidas se complementam.")],
        ["Considerar o problema encerrado", K("O ataque parou, mas a latência continua alta nas listas grandes.", "A causa de desempenho é outra. Revise os resolvers.")],
      ] }],
    ],
  }),
  ST("aventura-tenant-vazamento", "Aventura: o relatório que vazou", "Um tenant viu dados de outro.", "autorizacao-bola", "Avançado", "Um cliente da plataforma SaaS diz que viu faturas de outra empresa em uma exportação.", {
    t: "Primeira ação?",
    c: [
      ["Pedir ao cliente que apague o arquivo e esquecer", B2("Outros clientes já baixaram exportações semelhantes. O vazamento só vira público meses depois.", "Um relato de vazamento entre tenants é um incidente: investigue, contenha e comunique.")],
      ["Desativar a exportação e reproduzir o problema", { t: "A consulta da exportação não tem filtro por tenant.", c: [
        ["Corrigir a consulta e acrescentar row-level security e um teste que tenta ler dados de outro tenant", G("A falha é corrigida, o banco passa a filtrar sozinho e o CI barra o erro. Os clientes afetados são avisados.", "Corrigir o código, reforçar a defesa em profundidade e testar o acesso entre tenants impede a repetição.")],
        ["Corrigir só a consulta", K("A exportação volta a funcionar, mas na próxima rota esquecida o problema volta.", "Sem RLS e testes, a segurança depende de ninguém esquecer o filtro.")],
      ] }],
    ],
  }),
  ST("aventura-cobranca-dobrada", "Aventura: cobrança em dobro", "A lentidão do provedor duplicou as cobranças.", "timeouts-retries-idempotencia", "Avançado", "Depois de uma tarde de lentidão do provedor de pagamentos, 300 clientes foram cobrados duas vezes.", {
    t: "Como começar?",
    c: [
      ["Estornar as duplicatas manualmente e seguir", { t: "O problema volta na próxima lentidão do provedor.", c: [
        ["Esperar que não se repita", B2("Duas semanas depois, outra lentidão causa mais 500 cobranças em dobro.", "Estornar trata o efeito, e a causa continua lá.")],
        ["Investigar a causa", K("Você acha que o app repete a cobrança com uma chave de idempotência nova a cada tentativa.", "Com a causa identificada, falta corrigir o fluxo.")],
      ] }],
      ["Investigar por que as repetições criaram novas cobranças", { t: "O app repete após o timeout, com uma Idempotency-Key diferente a cada tentativa.", c: [
        ["Gerar a chave uma vez por operação e reaproveitá-la, e fazer o servidor devolver a resposta guardada", G("Repetições passam a devolver a mesma cobrança. Você estorna as 300 duplicatas e a falha não se repete.", "A chave identifica a operação, e não a tentativa.")],
        ["Remover os retries do app", K("As duplicatas param, mas as falhas transitórias passam a falhar para o usuário.", "Sem idempotência, retries são perigosos. Com idempotência, são seguros e úteis.")],
      ] }],
    ],
  }),
  ST("aventura-token-roubado", "Aventura: o token em dois países", "Um token usado em dois lugares ao mesmo tempo.", "tokens-vinculados-e-oidc", "Avançado", "O monitoramento mostra o mesmo token bearer usado no Brasil e em um IP de hospedagem na Romênia.", {
    t: "O que você faz?",
    c: [
      ["Revogar o token e a sessão do usuário", { t: "O uso ilegítimo cessa. Agora, como evitar que o problema se repita?", c: [
        ["Adotar tokens de curta duração, rotação do refresh e vínculo à chave do cliente (DPoP)", G("Um token roubado passa a valer minutos e, sem a chave do cliente, não vale nada. O dano de vazamentos futuros fica pequeno.", "Revogação mais redução de dano: vida curta e prova de posse.")],
        ["Só pedir ao usuário que troque a senha", K("O token revogado já não funciona, mas o próximo vazamento terá o mesmo efeito.", "A senha não era o problema: o token bearer vale para quem o tiver.")],
      ] }],
      ["Esperar o token expirar em 24 horas", B2("Durante o dia, o atacante exporta os dados do usuário.", "Tokens longos sem revogação dão um dia inteiro de acesso a quem os roubar.")],
    ],
  }),
  ST("aventura-fila-travada", "Aventura: a fila parada", "Uma mensagem inválida bloqueia tudo.", "filas-e-eventos", "Avançado", "Os pedidos não são processados há 40 minutos. A fila cresce.", {
    t: "Qual é o primeiro passo?",
    c: [
      ["Reiniciar os consumidores", { t: "Eles voltam, pegam a mesma mensagem m-901 e travam de novo.", c: [
        ["Reiniciar de novo", B2("Outro reinício, o mesmo travamento. A fila passa de 100 mil mensagens.", "Repetir o que não funcionou não ajuda. Olhe a mensagem.")],
        ["Olhar o que o consumidor está processando", K("É a m-901, um JSON malformado que gera um erro e volta à fila sem limite de retries.", "Agora o problema está localizado, e falta consertar a configuração.")],
      ] }],
      ["Inspecionar a mensagem que está na cabeça da fila", { t: "É um JSON inválido que volta para a fila a cada falha.", c: [
        ["Mover para uma DLQ, limitar retries e criar um alerta de profundidade da fila", G("A fila volta a andar em minutos. A mensagem inválida fica na DLQ para análise e um alerta avisa antes do próximo travamento.", "DLQ, limite de tentativas e alertas evitam que uma mensagem bloqueie todo o resto.")],
        ["Apagar a mensagem sem registrar", K("A fila anda, mas ninguém sabe de onde veio a mensagem inválida, e ela volta a aparecer.", "Mova para a DLQ, e não apague: você precisa investigar a origem.")],
      ] }],
    ],
  }),
  ST("aventura-slo-decisao", "Aventura: lançar ou estabilizar?", "O error budget do mês acabou.", "observabilidade", "Avançado", "Faltam 10 dias para o fim do mês e o error budget da API de pagamentos já foi todo consumido. Há um lançamento importante agendado.", {
    t: "O que você propõe?",
    c: [
      ["Lançar mesmo assim: o negócio manda", { t: "O lançamento introduz um bug e a taxa de erros sobe, com o budget já estourado.", c: [
        ["Insistir no lançamento e corrigir depois", B2("Os clientes enfrentam falhas por dias, e o SLA é violado, com crédito aos clientes.", "O error budget existe para decidir: sem budget, a prioridade é estabilizar.")],
        ["Fazer rollback e congelar lançamentos", K("O serviço se recupera, mas o lançamento atrasa e a confiança do negócio fica abalada.", "Foi a decisão certa, só que tardia. O ideal era ter decidido antes.")],
      ] }],
      ["Congelar lançamentos de funcionalidades e priorizar a estabilidade", { t: "Você mostra os dados do burn rate ao negócio. O que sugere para o lançamento?", c: [
        ["Reagendar para depois de reduzir a taxa de erros, com canário", G("A estabilidade volta, e o lançamento acontece em duas semanas, em canário, sem incidentes.", "O error budget transforma uma discussão de opiniões em uma decisão com dados.")],
        ["Cancelar o lançamento", K("A estabilidade volta, mas o negócio perde a janela comercial sem necessidade.", "Congelar e reagendar com cuidado costuma servir melhor do que cancelar.")],
      ] }],
    ],
  }),
  ST("aventura-mesh-adocao", "Aventura: ligando o mTLS estrito", "Segurança entre serviços sem quebrar ninguém.", "zero-trust-e-validacao", "Avançado", "Você vai ativar o mTLS estrito em um cluster com 60 serviços, e alguns ainda falam HTTP simples.", {
    t: "Como ativar?",
    c: [
      ["Ligar o modo estrito em todo o cluster agora", { t: "Dez serviços deixam de se comunicar e o checkout cai.", c: [
        ["Manter o modo estrito e consertar os serviços um a um", B2("O checkout fica fora por horas, até todos os serviços serem consertados.", "Mudanças globais de segurança precisam de um caminho gradual.")],
        ["Voltar ao modo permissivo e planejar a migração", K("Tudo volta, mas você perdeu a confiança do time e o tempo.", "Foi o rollback certo, mas o plano deveria ter vindo antes.")],
      ] }],
      ["Começar em modo permissivo e medir quem ainda usa HTTP simples", { t: "A telemetria mostra 8 serviços sem mTLS.", c: [
        ["Migrar esses serviços e passar ao modo estrito namespace por namespace", G("A migração acontece sem incidentes, e o cluster fica com mTLS estrito e políticas de autorização.", "Observar antes de impor e migrar por partes evita quebras.")],
        ["Deixar o modo permissivo para sempre", K("Nada quebra, mas o mTLS é só decoração: o tráfego sem criptografia continua aceito.", "O modo permissivo é uma etapa, e não o destino.")],
      ] }],
    ],
  }),
  ST("aventura-cache-envenenado", "Aventura: o cache envenenado", "Uma resposta maliciosa está servida a todos.", "cache", "Avançado", "Usuários de vários países recebem uma página de erro estranha com um link malicioso, vinda da CDN.", {
    t: "O que você faz primeiro?",
    c: [
      ["Limpar o cache da CDN e investigar", { t: "Depois da limpeza, você descobre que um header X-Forwarded-Host alterava a resposta, mas não entrava na chave de cache.", c: [
        ["Normalizar ou ignorar o header e incluir só o que influencia a chave", G("A resposta deixa de ser influenciada por um header fora da chave. O ataque não se repete.", "O cache poisoning explora headers que mudam a resposta sem mudar a chave.")],
        ["Só limpar o cache de novo quando acontecer", B2("O atacante repete o ataque a cada hora.", "Sem tratar a causa, a limpeza do cache é uma corrida perdida.")],
      ] }],
      ["Esperar o TTL expirar", B2("Durante uma hora, milhares de usuários recebem o link malicioso.", "Limpe o cache assim que identificar o envenenamento.")],
    ],
  }),
  ST("aventura-quebra-parceiro", "Aventura: o parceiro que parou", "Uma mudança de tipo quebrou uma integração.", "versionamento-e-checklist", "Avançado", "Um parceiro importante liga: desde ontem, todas as chamadas dele falham. Você mudou o campo valor de número para texto.", {
    t: "O que você faz?",
    c: [
      ["Reverter a mudança e analisar o impacto", { t: "O parceiro volta a funcionar em minutos. Agora, como mudar o tipo com segurança?", c: [
        ["Adicionar um campo novo (valorTexto), manter o antigo, depreciar com Sunset e criar testes de contrato", G("A migração acontece em seis semanas, sem quebras. Os testes de contrato impedem novos incidentes.", "Mudanças incompatíveis exigem convivência de versões, depreciação com prazo e contratos testados.")],
        ["Mudar de novo no fim de semana", B2("A mudança quebra outros parceiros, e o incidente se repete.", "Sem compatibilidade, o mesmo risco continua.")],
      ] }],
      ["Pedir que o parceiro se adapte", B2("O parceiro ameaça cancelar o contrato, e outros clientes quebrados aparecem durante a semana.", "A responsabilidade de não quebrar clientes é de quem mantém a API.")],
    ],
  }),
];
