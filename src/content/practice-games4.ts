import type { PracticeItem, Lesson } from "./types";

type Lv = Lesson["level"];

/** Caça ao bug: as linhas com problema são achadas pelo trecho de texto, para não depender de contagem manual. */
const B = (id: string, title: string, blurb: string, lesson: string, level: Lv, situation: string, language: string, code: string[], bugs: [string, string][]): PracticeItem => {
  const idx = bugs.map(([sub]) => {
    const hits = code.map((l, i) => (l.includes(sub) ? i : -1)).filter((i) => i >= 0);
    if (hits.length !== 1) throw new Error(`bug ${id}: "${sub}" casa com ${hits.length} linhas`);
    return hits[0];
  });
  return { kind: "bug", id, title, blurb, lesson, level, minutes: 5, situation, language, code, bugs: idx, explain: Object.fromEntries(idx.map((i, k) => [i, bugs[k][1]])) };
};
const Z = (id: string, title: string, blurb: string, lesson: string, level: Lv, situation: string, language: string, template: string[], answers: string[], distractors: string[], why: string[]): PracticeItem => ({ kind: "cloze", id, title, blurb, lesson, level, minutes: 4, situation, language, template, answers, distractors, why });
const R = (id: string, title: string, blurb: string, lesson: string, level: Lv, situation: string, goal: string, fields: { label: string; options: string[] }[], correct: number[], replies: [[number, number][], number, string][], fallback: [number, string], success: [number, string]): PracticeItem => ({
  kind: "request", id, title, blurb, lesson, level, minutes: 4, situation, goal, fields, correct,
  replies: replies.map(([when, status, text]) => ({ when, status, text })),
  fallback: { status: fallback[0], text: fallback[1] },
  success: { status: success[0], text: success[1] },
});

export const GAME_PRACTICE_4: PracticeItem[] = [
  /* ---------- Caça ao bug ---------- */
  B("bug-jwt-middleware", "Caça ao bug: middleware de JWT", "Um middleware que parece validar o token, mas não valida.", "jwt", "Intermediário", "Este middleware protege todas as rotas da API. Ache o que está errado.", "javascript", [
    "const jwt = require('jsonwebtoken');",
    "function auth(req, res, next) {",
    "  const token = req.headers.authorization.split(' ')[1];",
    "  const claims = jwt.decode(token);",
    "  if (claims.exp < Date.now()) return res.sendStatus(401);",
    "  req.user = claims;",
    "  next();",
    "}",
  ], [
    ["authorization.split", "Se o header não vier, a linha lança uma exceção (erro 500). Cheque a presença e o esquema Bearer."],
    ["jwt.decode", "`decode` só lê o token e não verifica a assinatura. Use `jwt.verify` com a chave, o algoritmo, o emissor e a audiência."],
    ["Date.now()", "`exp` está em segundos e `Date.now()` em milissegundos. A comparação está errada."],
  ]),
  B("bug-sql-listagem", "Caça ao bug: listagem de produtos", "Uma busca simples com injeção, sem limite e com dados demais.", "owasp-api-top-10", "Intermediário", "Este endpoint busca produtos pelo nome. Ele chegou ao seu code review.", "python", [
    "@app.get('/produtos')",
    "def listar(q: str, limite: int = 1000000):",
    "    sql = f\"SELECT * FROM produtos WHERE nome LIKE '%{q}%' LIMIT {limite}\"",
    "    rows = db.execute(sql).fetchall()",
    "    logger.info('busca', extra={'q': q})",
    "    resposta = [dict(r) for r in rows]",
    "    return resposta",
  ], [
    ["limite: int = 1000000", "Sem um máximo, o cliente pede milhões de linhas e esgota a API (consumo irrestrito). Defina um teto e pagine."],
    ["f\"SELECT", "A entrada vai direto para o SQL: é injeção. Use parâmetros (consultas parametrizadas)."],
    ["return resposta", "Devolve a linha inteira, com colunas internas como custo e margem. Serialize só os campos públicos."],
  ]),
  B("bug-cors-config", "Caça ao bug: configuração de CORS", "Poucas linhas, duas brechas sérias.", "zero-trust-e-validacao", "Intermediário", "Esta é a configuração de middleware de uma API usada por um SPA.", "javascript", [
    "app.use(cors({",
    "  origin: '*',",
    "  credentials: true,",
    "  methods: ['GET', 'POST', 'PUT', 'DELETE'],",
    "}));",
    "app.use(express.json({ limit: '500mb' }));",
    "app.use(helmet());",
    "app.disable('x-powered-by');",
  ], [
    ["origin: '*'", "Qualquer site pode chamar a API pelo navegador do usuário. Liste as origens permitidas."],
    ["credentials: true", "Credenciais junto de uma origem aberta permitem que outros sites usem a sessão do usuário."],
    ["limit: '500mb'", "Um corpo de 500 MB esgota memória e banda. Use um limite de poucos KB ou MB."],
  ]),
  B("bug-kong-declarativo", "Caça ao bug: configuração do Kong", "Autenticação e limites configurados de um jeito que não protege.", "kong-autenticacao", "Avançado", "Este arquivo declarativo expõe a API de pedidos ao público. Revise.", "yaml", [
    "services:",
    "  - name: pedidos",
    "    url: http://pedidos.interno:8080",
    "    routes:",
    "      - name: pedidos-rota",
    "        paths: [/pedidos]",
    "        protocols: [http, https]",
    "    plugins:",
    "      - name: key-auth",
    "        config:",
    "          key_in_query: true",
    "          hide_credentials: false",
    "      - name: rate-limiting",
    "        config:",
    "          minute: 1000000",
  ], [
    ["protocols: [http, https]", "Aceitar HTTP puro expõe chaves e dados em claro. Use só https."],
    ["key_in_query: true", "Chave na URL vai parar em logs, históricos e proxies. Receba só por header."],
    ["hide_credentials: false", "A chave é repassada ao backend e pode vazar em logs dele. Use `true`."],
    ["minute: 1000000", "Um milhão por minuto não limita nada. Defina um valor condizente com o uso."],
  ]),
  B("bug-iam-lambda", "Caça ao bug: política IAM da Lambda", "A função só precisa gravar logs e ler um bucket, mas pode tudo.", "aws-autenticacao", "Avançado", "Esta política está anexada à função Lambda que atende a API de pedidos.", "json", [
    "{",
    "  \"Version\": \"2012-10-17\",",
    "  \"Statement\": [",
    "    {",
    "      \"Effect\": \"Allow\",",
    "      \"Action\": \"s3:*\",",
    "      \"Resource\": \"*\"",
    "    },",
    "    {",
    "      \"Effect\": \"Allow\",",
    "      \"Action\": \"logs:PutLogEvents\",",
    "      \"Resource\": \"arn:aws:logs:sa-east-1:123456789012:log-group:/aws/lambda/pedidos:*\"",
    "    }",
    "  ]",
    "}",
  ], [
    ["s3:*", "Todas as ações do S3 dão acesso demais. Conceda só as ações necessárias, como `s3:GetObject`."],
    ["\"Resource\": \"*\"", "O recurso `*` vale para todos os buckets da conta. Aponte para o ARN do bucket específico."],
  ]),
  B("bug-openapi-pagamentos", "Caça ao bug: contrato de pagamentos", "O contrato permite valores negativos e vaza detalhes internos.", "design-seguro-de-schemas", "Avançado", "Revise este trecho do contrato de pagamentos antes de o time implementar.", "yaml", [
    "/pagamentos:",
    "  post:",
    "    security:",
    "      - oauth2: [pagamentos:escrever]",
    "    requestBody:",
    "      content:",
    "        application/json:",
    "          schema:",
    "            type: object",
    "            properties:",
    "              valor: { type: number }",
    "              destino: { type: string, format: uuid }",
    "    responses:",
    "      '200':",
    "        description: Pagamento criado",
    "      '500':",
    "        description: Erro",
    "        content:",
    "          text/plain:",
    "            example: \"NullPointerException at com.banco.Pagamento.processar(Pagamento.java:88)\"",
  ], [
    ["valor: { type: number }", "Sem `minimum`, o valor aceita números negativos ou zero. Defina `exclusiveMinimum: 0`."],
    ["'200':", "Criar um recurso devolve 201 Created, com o header Location."],
    ["NullPointerException", "Mostrar o stack trace vaza detalhes internos. Use application/problem+json com uma mensagem genérica."],
  ]),
  B("bug-webhook-teste", "Caça ao bug: teste de webhook", "Um botão \"testar webhook\" que vira porta de entrada para a rede interna.", "abuso-de-fluxos-e-ssrf", "Avançado", "Este endpoint deixa o usuário testar a URL do próprio webhook.", "javascript", [
    "app.post('/webhooks/testar', auth, async (req, res) => {",
    "  const { url } = req.body;",
    "  const r = await fetch(url, { redirect: 'follow' });",
    "  const corpo = await r.text();",
    "  logger.info('webhook testado');",
    "  res.status(200).send(corpo);",
    "});",
  ], [
    ["fetch(url", "O servidor chama qualquer URL: é SSRF. Valide o destino com uma allowlist, bloqueie IPs internos e não siga redirecionamentos às cegas."],
    ["send(corpo)", "Devolver o corpo da resposta mostra ao atacante o que o servidor viu na rede interna. Devolva só o status."],
  ]),
  B("bug-login-hash", "Caça ao bug: endpoint de login", "Pequeno, mas tem armadilhas de autenticação.", "owasp-api-top-10", "Intermediário", "Este é o login de uma API de clientes.", "python", [
    "def login(email, senha):",
    "    u = db.users.find_one({'email': email})",
    "    if u is None:",
    "        return {'erro': 'E-mail não cadastrado'}, 404",
    "    if hashlib.md5(senha.encode()).hexdigest() != u['senha_hash']:",
    "        return {'erro': 'Credenciais inválidas'}, 401",
    "    return {'token': gerar_token(u['id'], expira_em=None)}",
  ], [
    ["E-mail não cadastrado", "A mensagem diferente revela quais e-mails existem (enumeração de usuários). Responda igual nos dois casos."],
    ["md5", "MD5 é rápido e fraco para senhas. Use argon2, bcrypt ou scrypt, com salt."],
    ["expira_em=None", "Um token que nunca expira vale para sempre se vazar. Use vida curta."],
  ]),

  /* ---------- Lacunas ---------- */
  Z("lacuna-jwt-verify", "Lacunas: verificação de JWT", "Complete a chamada que valida o token de verdade.", "jwt", "Intermediário", "Complete o `jwt.verify` para validar assinatura, algoritmo, audiência e emissor.", "javascript", [
    "const claims = jwt.verify(token, [[0]], {",
    "  algorithms: ['[[1]]'],",
    "  audience: '[[2]]',",
    "  issuer: '[[3]]',",
    "});",
  ], ["chavePublica", "RS256", "api-pedidos", "https://auth.exemplo.com"], ["senha123", "none", "HS256"], [
    "Em tokens assimétricos, a API verifica com a chave pública do emissor.",
    "Fixe o algoritmo esperado. Isso barra o truque do `none`.",
    "A audiência garante que o token foi emitido para esta API.",
    "O emissor garante que o token veio do servidor de autorização esperado.",
  ]),
  Z("lacuna-kong-plugins", "Lacunas: plugins do Kong", "Autenticação e limites num arquivo declarativo.", "kong-rate-limiting", "Avançado", "O Kong roda com várias instâncias. A API usa chave de API e deve limitar a 60 chamadas por minuto, de forma compartilhada.", "yaml", [
    "plugins:",
    "  - name: [[0]]",
    "  - name: [[1]]",
    "    config:",
    "      minute: [[2]]",
    "      policy: [[3]]",
  ], ["key-auth", "rate-limiting", "60", "redis"], ["cors", "request-termination", "none"], [
    "O plugin key-auth exige a chave de API.",
    "O plugin rate-limiting aplica o limite.",
    "O limite pedido é de 60 por minuto.",
    "Com várias instâncias, `redis` compartilha o contador entre elas. Com `local`, cada nó contaria por conta própria.",
  ]),
  Z("lacuna-openapi-seguranca", "Lacunas: segurança no OpenAPI", "Declare a autenticação Bearer no contrato.", "openapi-anatomia", "Iniciante", "Complete o trecho que declara um esquema Bearer com JWT e o aplica a toda a API.", "yaml", [
    "components:",
    "  [[0]]:",
    "    bearerAuth:",
    "      type: [[1]]",
    "      scheme: [[2]]",
    "      bearerFormat: JWT",
    "security:",
    "  - [[3]]: []",
  ], ["securitySchemes", "http", "bearer", "bearerAuth"], ["schemas", "apiKey", "basic"], [
    "Os esquemas de segurança ficam em `components/securitySchemes`.",
    "Autenticação Bearer é do tipo `http`.",
    "O esquema (scheme) é `bearer`.",
    "A seção `security` referencia o esquema pelo nome.",
  ]),
  Z("lacuna-resposta-429", "Lacunas: resposta de rate limit", "A resposta HTTP de uma API que limita chamadas.", "rate-limiting", "Intermediário", "O cliente passou do limite. Complete a resposta, que deve ser clara e não ser guardada em cache.", "http", [
    "HTTP/1.1 [[0]] Too Many Requests",
    "[[1]]: 30",
    "[[2]]: application/problem+json",
    "Cache-Control: [[3]]",
  ], ["429", "Retry-After", "Content-Type", "no-store"], ["503", "Location", "public"], [
    "429 é o status para excesso de requisições.",
    "Retry-After diz ao cliente quantos segundos esperar.",
    "O erro segue o formato Problem Details.",
    "Respostas de erro desse tipo não devem ser guardadas em cache.",
  ]),
  Z("lacuna-iam-sqs", "Lacunas: política IAM mínima", "O menor acesso possível para enviar mensagens a uma fila.", "aws-autenticacao", "Avançado", "A API só precisa enviar mensagens à fila de pedidos. Complete a política com o menor privilégio.", "json", [
    "{",
    "  \"Effect\": \"[[0]]\",",
    "  \"Action\": \"[[1]]\",",
    "  \"Resource\": \"[[2]]\"",
    "}",
  ], ["Allow", "sqs:SendMessage", "arn:aws:sqs:sa-east-1:123456789012:pedidos"], ["Deny", "sqs:*", "*"], [
    "A declaração concede uma permissão, então o efeito é Allow.",
    "Só a ação necessária, e não `sqs:*`.",
    "O ARN da fila específica, e não `*`.",
  ]),
  Z("lacuna-retry-backoff", "Lacunas: retry com backoff e jitter", "Repetir sem derrubar a dependência.", "timeouts-retries-idempotencia", "Avançado", "Complete o laço de retry: poucas tentativas, timeout curto, espera exponencial com jitter.", "python", [
    "for tentativa in range([[0]]):",
    "    try:",
    "        return chamar(timeout=[[1]])",
    "    except Timeout:",
    "        espera = min(30, 2 ** tentativa) + random.[[2]](0, 1)",
    "        time.[[3]](espera)",
  ], ["5", "3", "uniform", "sleep"], ["1000", "None", "choice", "wait"], [
    "Um número pequeno de tentativas evita a amplificação da carga.",
    "Todo chamado precisa de um timeout curto. `None` esperaria para sempre.",
    "`uniform(0, 1)` gera o jitter, um número aleatório entre 0 e 1.",
    "`time.sleep` espera pelo tempo calculado.",
  ]),
  Z("lacuna-cache-http", "Lacunas: cache HTTP", "Headers de uma resposta cacheável.", "cache", "Intermediário", "O catálogo de produtos é público e muda pouco. Complete os headers para que a resposta possa ser guardada por 5 minutos e revalidada.", "http", [
    "HTTP/1.1 200 OK",
    "Cache-Control: [[0]], max-age=[[1]]",
    "[[2]]: \"v42\"",
    "Vary: [[3]]",
  ], ["public", "300", "ETag", "Accept-Encoding"], ["no-store", "0", "Retry-After", "Set-Cookie"], [
    "`public` permite o cache compartilhado, como CDNs e proxies.",
    "Cinco minutos são 300 segundos.",
    "O ETag identifica a versão e permite revalidar com If-None-Match.",
    "`Vary: Accept-Encoding` evita servir uma versão compactada a quem não a suporta.",
  ]),
  Z("lacuna-mtls-curl", "Lacunas: chamada com mTLS", "O cliente também se identifica com um certificado.", "tokens-vinculados-e-oidc", "Avançado", "A API exige TLS mútuo. Complete o comando com o certificado do cliente, a chave dele e a CA que assina o servidor.", "bash", [
    "curl https://api.interna.exemplo.com/saldo \\",
    "  --cert [[0]] \\",
    "  --key [[1]] \\",
    "  --cacert [[2]]",
  ], ["cliente.crt", "cliente.key", "ca.crt"], ["--insecure", "servidor.key", "-k"], [
    "O certificado do cliente prova a identidade dele ao servidor.",
    "A chave privada correspondente fica só com o cliente.",
    "A CA valida o certificado do servidor. Nunca use `--insecure`.",
  ]),

  /* ---------- Monte a requisição ---------- */
  R("req-paginacao", "Monte a requisição: listar com paginação", "Liste produtos sem derrubar a API.", "colecoes-filtros-paginacao", "Iniciante", "A API de produtos exige token, responde em JSON e limita a página a 100 itens.", "Listar produtos de forma paginada (200).", [
    { label: "Método", options: ["POST", "GET"] },
    { label: "Autenticação", options: ["Nenhuma", "Bearer válido"] },
    { label: "Accept", options: ["text/html", "application/json"] },
    { label: "Parâmetros", options: ["(nenhum)", "page=-1", "limit=10000", "limit=20&cursor=abc"] },
  ], [1, 1, 1, 3], [
    [[[0, 0]], 405, "POST não lista. Use GET."],
    [[[1, 0]], 401, "Falta o token."],
    [[[2, 0]], 406, "A API só produz JSON (406 Not Acceptable)."],
    [[[3, 0]], 504, "Sem paginação, a API tenta devolver todos os produtos e estoura o timeout."],
    [[[3, 1]], 400, "page=-1 é inválido."],
    [[[3, 2]], 400, "O limite máximo é 100. Peça páginas menores."],
  ], [400, "Parâmetros inválidos."], [200, "Uma página com 20 produtos e o cursor da próxima."]),
  R("req-etag-concorrencia", "Monte a requisição: atualizar sem sobrescrever", "Controle de concorrência com ETag e If-Match.", "rest-e-contratos", "Avançado", "Duas pessoas editam o mesmo produto. O produto está na versão \"v2\" do ETag.", "Atualizar o produto sem apagar a alteração de outra pessoa (200).", [
    { label: "Método", options: ["PUT", "GET"] },
    { label: "Autenticação", options: ["Nenhuma", "Bearer válido"] },
    { label: "If-Match", options: ["(ausente)", "\"v1\" (versão antiga)", "\"v2\" (versão atual)"] },
    { label: "Corpo", options: ["(vazio)", "JSON válido do produto"] },
  ], [0, 1, 2, 1], [
    [[[0, 1]], 405, "GET não atualiza."],
    [[[1, 0]], 401, "Falta o token."],
    [[[2, 0]], 428, "A API exige If-Match para atualizar (428 Precondition Required)."],
    [[[2, 1]], 412, "Alguém já alterou o produto: a sua versão está velha (412 Precondition Failed). Busque o recurso de novo e refaça a edição."],
    [[[3, 0]], 400, "Corpo vazio."],
  ], [400, "Requisição inválida."], [200, "Atualizado. A resposta traz o novo ETag."]),
  R("req-cors-preflight", "Monte a requisição: preflight de CORS", "O navegador pergunta antes de enviar.", "zero-trust-e-validacao", "Avançado", "O app em https://app.exemplo.com vai enviar um POST com JSON para a API. A API só libera essa origem, o método POST e o header Content-Type.", "Fazer o preflight ser aprovado (204).", [
    { label: "Método", options: ["GET", "OPTIONS"] },
    { label: "Origin", options: ["https://site-malicioso.com", "https://app.exemplo.com"] },
    { label: "Access-Control-Request-Method", options: ["DELETE", "POST"] },
    { label: "Access-Control-Request-Headers", options: ["x-debug", "content-type"] },
  ], [1, 1, 1, 1], [
    [[[0, 0]], 400, "O preflight é sempre uma requisição OPTIONS."],
    [[[1, 0]], 403, "Origem não permitida: a resposta vem sem headers de CORS e o navegador bloqueia."],
    [[[2, 0]], 405, "DELETE não está liberado para esta origem."],
    [[[3, 0]], 403, "O header x-debug não está liberado."],
  ], [403, "Preflight recusado."], [204, "Aprovado. A resposta traz Access-Control-Allow-Origin, -Methods e -Headers."]),
  R("req-token-client-credentials", "Monte a requisição: obter token de serviço", "Um serviço pede um token ao servidor de autorização.", "oauth2-pkce", "Intermediário", "O serviço de relatórios precisa ler pedidos de outro serviço, sem usuário envolvido. Ele só tem permissão para o escopo pedidos:ler.", "Obter um access token (200).", [
    { label: "Método", options: ["GET", "POST"] },
    { label: "grant_type", options: ["password", "client_credentials", "authorization_code"] },
    { label: "Credenciais do cliente", options: ["(ausentes)", "client_id e secret corretos", "secret errado"] },
    { label: "scope", options: ["admin:*", "pedidos:ler"] },
  ], [1, 1, 1, 1], [
    [[[0, 0]], 405, "O endpoint de token só aceita POST."],
    [[[1, 0]], 400, "unsupported_grant_type: o fluxo de senha está desativado."],
    [[[1, 2]], 400, "invalid_grant: esse fluxo precisa de um código de autorização, e aqui não há usuário."],
    [[[2, 0]], 401, "invalid_client: faltam as credenciais do cliente."],
    [[[2, 2]], 401, "invalid_client: o secret não confere."],
    [[[3, 0]], 400, "invalid_scope: o cliente não tem permissão para esse escopo."],
  ], [400, "Requisição inválida."], [200, "Access token emitido, com escopo pedidos:ler e vida curta."]),
  R("req-upload-arquivo", "Monte a requisição: enviar um avatar", "Upload seguro: tipo, tamanho e formato.", "design-seguro-de-schemas", "Intermediário", "A API aceita imagens PNG ou JPEG de até 5 MB, em multipart/form-data, e exige token.", "Enviar uma imagem de avatar (201).", [
    { label: "Autenticação", options: ["Nenhuma", "Bearer válido"] },
    { label: "Content-Type", options: ["application/json", "multipart/form-data"] },
    { label: "Tamanho", options: ["50 MB", "2 MB"] },
    { label: "Arquivo", options: ["programa.exe", "foto.png"] },
  ], [1, 1, 1, 1], [
    [[[0, 0]], 401, "Falta o token."],
    [[[1, 0]], 415, "Para enviar arquivos, use multipart/form-data."],
    [[[2, 0]], 413, "O arquivo passa do limite de 5 MB (413 Content Too Large)."],
    [[[3, 0]], 422, "Tipo de arquivo não permitido. A API confere o conteúdo, e não só a extensão."],
  ], [400, "Requisição inválida."], [201, "Avatar enviado. A resposta traz o Location do arquivo."]),
  R("req-webhook-assinatura", "Monte a requisição: receber um webhook", "Aceitar eventos só de quem pode enviar.", "abuso-de-fluxos-e-ssrf", "Avançado", "Sua API recebe webhooks de um parceiro. Cada chamada traz uma assinatura HMAC do corpo e um timestamp. Você aceita até 5 minutos de diferença.", "Ter o webhook aceito (200).", [
    { label: "Método", options: ["GET", "POST"] },
    { label: "Assinatura", options: ["(ausente)", "calculada com outro segredo", "calculada com o segredo correto"] },
    { label: "Timestamp", options: ["de 2 horas atrás", "de agora"] },
    { label: "Corpo", options: ["alterado depois de assinar", "o mesmo que foi assinado"] },
  ], [1, 2, 1, 1], [
    [[[0, 0]], 405, "Webhooks chegam por POST."],
    [[[1, 0]], 401, "Sem assinatura, não dá para saber quem enviou."],
    [[[1, 1]], 401, "A assinatura não confere: o segredo está errado."],
    [[[2, 0]], 400, "Timestamp antigo demais. Isso barra o replay de uma chamada capturada."],
    [[[3, 0]], 401, "O corpo foi alterado depois da assinatura, e o HMAC não bate."],
  ], [400, "Requisição inválida."], [200, "Assinatura e timestamp válidos. O evento foi aceito."]),
  R("req-teste-bola", "Monte a requisição: o seu pedido", "Você é a usuária 7. Que respostas a API dá a cada tentativa?", "autorizacao-bola", "Intermediário", "Você é a usuária 7. O seu pedido é o 701, e o pedido 702 é da usuária 9. A API checa o dono do objeto.", "Ler o seu próprio pedido (200).", [
    { label: "Token", options: ["da usuária 7, válido", "da usuária 7, expirado", "(ausente)"] },
    { label: "Método", options: ["GET", "DELETE"] },
    { label: "Caminho", options: ["/pedidos/702", "/pedidos/701", "/admin/pedidos"] },
  ], [0, 0, 1], [
    [[[0, 1]], 401, "O token expirou."],
    [[[0, 2]], 401, "Falta o token."],
    [[[1, 1]], 403, "O escopo do seu token é só de leitura."],
    [[[2, 0]], 404, "O pedido 702 é de outra pessoa. A API responde 404 para nem confirmar que ele existe."],
    [[[2, 2]], 403, "/admin é função administrativa, e o seu papel não permite (BFLA)."],
  ], [400, "Requisição inválida."], [200, "O seu pedido, porque o dono confere com o token."]),
  R("req-criar-usuario", "Monte a requisição: criar um usuário", "Validação de entrada, status por status.", "erros-problem-json", "Iniciante", "A API de cadastro exige JSON, e-mail único e válido, e idade maior ou igual a 0. O e-mail ana@exemplo.com já existe.", "Criar um novo usuário (201).", [
    { label: "Método", options: ["POST", "PUT"] },
    { label: "Content-Type", options: ["application/json", "application/xml"] },
    { label: "E-mail", options: ["ana(arroba)exemplo", "ana@exemplo.com", "bia@exemplo.com"] },
    { label: "Idade", options: ["-3", "30"] },
  ], [0, 0, 2, 1], [
    [[[0, 1]], 405, "Para criar um recurso novo, use POST."],
    [[[1, 1]], 415, "A API só aceita JSON."],
    [[[2, 0]], 422, "O e-mail é inválido, e a validação falha com 422 e um problem+json que aponta o campo."],
    [[[2, 1]], 409, "Esse e-mail já está cadastrado (409 Conflict)."],
    [[[3, 0]], 422, "A idade não pode ser negativa."],
  ], [400, "Requisição inválida."], [201, "Usuário criado. A resposta traz o Location com o endereço dele."]),
];
