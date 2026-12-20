import type { PracticeItem, Lesson, Story } from "./types";

type Lv = Lesson["level"];

/** Termo: A–Z sem acento. */
const W = (id: string, title: string, lesson: string, level: Lv, answer: string, clues: [string, string, string], why: string, display?: string): PracticeItem => ({ kind: "term", id, title, blurb: "Adivinhe o termo em seis tentativas, com uma dica nova a cada erro.", lesson, level, minutes: 3, situation: "Descubra o termo técnico. As letras certas ficam verdes e as que existem em outro lugar ficam laranja.", answer, display, clues, why });

const MEM = (id: string, title: string, lesson: string, level: Lv, pairs: [string, string][]): PracticeItem => ({ kind: "memory", id, title, blurb: "Vire as cartas e junte cada termo à sua definição.", lesson, level, minutes: 3, pairs: pairs.map(([a, b]) => ({ a, b })) });

type Tree = { t: string; c?: [string, Tree][]; e?: "good" | "ok" | "bad"; l?: string };
const ST = (id: string, title: string, blurb: string, lesson: string, level: Lv, intro: string, tree: Tree): PracticeItem => {
  const nodes: Story["nodes"] = {};
  let n = 0;
  const build = (x: Tree): string => {
    const key = `n${n++}`;
    nodes[key] = { text: x.t, end: x.e, lesson: x.l, choices: x.c?.map(([label, sub]) => ({ label, next: build(sub) })) };
    return key;
  };
  const start = build(tree);
  return { kind: "story", id, title, blurb, lesson, level, minutes: 4, intro, start, nodes };
};

const DET = (id: string, title: string, lesson: string, level: Lv, situation: string, clues: [string, string, boolean][], question: string, options: string[], why: string): PracticeItem => ({
  kind: "detective", id, title, blurb: "Abra até três pistas, descarte o que não importa e aponte a causa.", lesson, level, minutes: 4, situation, budget: 3,
  clues: clues.map(([label, text, relevant]) => ({ label, text, relevant })), question, options, answer: 0, why,
});

const PA = (id: string, title: string, blurb: string, lesson: string, level: Lv, situation: string, language: string, code: string[], fixes: [string, string, string[], string, string][]): PracticeItem => ({
  kind: "patch", id, title, blurb, lesson, level, minutes: 5, situation, language, code,
  fixes: fixes.map(([sub, question, options, fixed, why]) => {
    const hits = code.map((l, i) => (l.includes(sub) ? i : -1)).filter((i) => i >= 0);
    if (hits.length !== 1) throw new Error(`patch ${id}: "${sub}" casa com ${hits.length} linhas`);
    return { line: hits[0], question, options, answer: 0, fixed, why };
  }),
});

export const GAME_PRACTICE_6: PracticeItem[] = [
  /* ---------- Decifre o termo ---------- */
  W("termo-idempotencia", "Decifre o termo: repetir sem efeito extra", "timeouts-retries-idempotencia", "Intermediário", "IDEMPOTENCIA", ["Repetir a operação tem o mesmo efeito que fazê-la uma vez.", "PUT e DELETE têm essa propriedade, e POST normalmente não.", "O header Idempotency-Key a oferece para POSTs."], "Idempotência é o que torna seguro repetir uma chamada depois de um timeout.", "IDEMPOTÊNCIA"),
  W("termo-backoff", "Decifre o termo: a espera que cresce", "timeouts-retries-idempotencia", "Iniciante", "BACKOFF", ["É a espera entre as tentativas de repetir uma chamada.", "Costuma crescer de forma exponencial: 1 s, 2 s, 4 s.", "Vem junto de um jitter para dispersar os clientes."], "O backoff evita que os retries sobrecarreguem uma dependência que está se recuperando."),
  W("termo-jitter", "Decifre o termo: aleatoriedade na espera", "timeouts-retries-idempotencia", "Intermediário", "JITTER", ["Um pouco de aleatoriedade na espera entre tentativas.", "Evita que milhares de clientes repitam no mesmo instante.", "Combina com o backoff exponencial."], "O jitter dispersa os retries no tempo e evita a tempestade de requisições."),
  W("termo-pkce", "Decifre o termo: protege o código OAuth", "oauth2-pkce", "Intermediário", "PKCE", ["Protege o authorization code contra interceptação.", "Usa um code_verifier e um code_challenge.", "É obrigatório para apps públicos, como celulares e SPAs."], "O PKCE amarra o código ao app que o pediu: sem o verifier, o código roubado não serve."),
  W("termo-bola", "Decifre o termo: o risco número 1", "autorizacao-bola", "Iniciante", "BOLA", ["Lidera a lista da OWASP para APIs.", "Acontece ao trocar o id na URL e ver o dado de outra pessoa.", "É a falha de autorização em nível de objeto."], "BOLA (Broken Object Level Authorization): a API não checa se o objeto pertence a quem pediu."),
  W("termo-schema", "Decifre o termo: a forma dos dados", "json-schema-e-composicao", "Iniciante", "SCHEMA", ["Descreve a forma de um objeto: tipos, campos e restrições.", "No OpenAPI, os reutilizáveis ficam em components.", "Com JSON ___, valida entradas e saídas."], "O schema é a base da validação: tipos, formatos, tamanhos e campos obrigatórios."),
  W("termo-gateway", "Decifre o termo: a porta de entrada", "kong-conceitos", "Iniciante", "GATEWAY", ["É a porta de entrada das suas APIs.", "O Kong e o Amazon API Gateway são exemplos.", "Centraliza autenticação, rate limiting e logs."], "O API gateway concentra as preocupações transversais antes de a chamada chegar ao serviço."),
  W("termo-webhook", "Decifre o termo: o servidor chama você", "abuso-de-fluxos-e-ssrf", "Intermediário", "WEBHOOK", ["Em vez de você consultar, o servidor chama a sua URL.", "Deve vir com uma assinatura HMAC e um timestamp.", "A URL configurada pelo usuário pode virar um vetor de SSRF."], "Webhook é uma chamada de saída disparada por um evento. Valide o destino e assine a mensagem."),
  W("termo-problemjson", "Decifre o termo: o formato do erro", "erros-problem-json", "Intermediário", "PROBLEMJSON", ["É o formato padronizado para respostas de erro (RFC 9457).", "Traz type, title, status, detail e instance.", "O Content-Type é application/___."], "application/problem+json dá a todos os erros da API a mesma estrutura.", "problem+json"),
  W("termo-etag", "Decifre o termo: a versão do recurso", "cache", "Intermediário", "ETAG", ["Identifica uma versão específica de um recurso.", "Permite cache condicional com If-None-Match.", "Com If-Match, evita sobrescrever alterações de outra pessoa."], "O ETag identifica a versão e serve a dois usos: cache condicional e controle de concorrência."),
  W("termo-zumbi", "Decifre o termo: a API que não morre", "inventario-e-consumo-inseguro", "Intermediário", "ZUMBI", ["É uma API que deveria ter sido desligada, mas segue no ar.", "Fica sem manutenção e sem as correções atuais.", "Muitas vezes é uma versão antiga esquecida."], "APIs zumbi são alvos fáceis, por isso o ciclo de vida precisa terminar em desligamento."),
  W("termo-jwks", "Decifre o termo: as chaves públicas do emissor", "tokens-vinculados-e-oidc", "Avançado", "JWKS", ["É um documento JSON com chaves públicas.", "Costuma ficar em /.well-known/jwks.json.", "As APIs o usam para verificar assinaturas de JWT, escolhendo a chave pelo kid."], "O JWKS permite rotacionar chaves: a nova é publicada antes de começar a assinar."),
  W("termo-fuzzing", "Decifre o termo: entradas inesperadas", "deteccao-e-testes-de-seguranca", "Avançado", "FUZZING", ["Técnica de enviar muitas entradas malformadas ou aleatórias.", "Ajuda a achar falhas de validação e erros 500.", "O contrato OpenAPI pode guiar as entradas geradas."], "O fuzzing encontra o que os testes escritos à mão não imaginaram."),

  /* ---------- Memória ---------- */
  MEM("memoria-status", "Memória: status HTTP", "rest-e-contratos", "Iniciante", [["201", "Recurso criado"], ["204", "Sem conteúdo"], ["401", "Falta autenticação"], ["403", "Sem permissão"], ["404", "Não encontrado"], ["429", "Limite excedido"]]),
  MEM("memoria-headers", "Memória: headers", "rest-e-contratos", "Iniciante", [["Location", "Endereço do criado"], ["Retry-After", "Quando tentar de novo"], ["ETag", "Versão do recurso"], ["Accept", "Formato desejado"], ["Content-Type", "Formato do corpo"], ["Authorization", "Credenciais"]]),
  MEM("memoria-owasp", "Memória: riscos da OWASP", "owasp-api-top-10", "Intermediário", [["BOLA", "Objeto de outra pessoa"], ["BFLA", "Função administrativa"], ["BOPLA", "Propriedade exposta"], ["SSRF", "Servidor chama o atacante"], ["Mass assignment", "Grava campos demais"], ["Inventário", "API esquecida"]]),
  MEM("memoria-oauth", "Memória: OAuth e tokens", "oauth2-pkce", "Intermediário", [["PKCE", "Protege o código"], ["state", "Protege contra CSRF"], ["Refresh token", "Renova o acesso"], ["ID token", "Quem é o usuário"], ["aud", "Para qual API"], ["Scope", "Permissão do token"], ["DPoP", "Prova de posse"]]),
  MEM("memoria-resiliencia", "Memória: resiliência", "timeouts-retries-idempotencia", "Intermediário", [["Timeout", "Limite de espera"], ["Backoff", "Espera crescente"], ["Jitter", "Espera aleatória"], ["Circuit breaker", "Para de chamar"], ["Bulkhead", "Isola recursos"], ["DLQ", "Fila das falhas"]]),
  MEM("memoria-openapi", "Memória: OpenAPI", "openapi-anatomia", "Iniciante", [["paths", "Caminhos e operações"], ["components", "Definições reutilizáveis"], ["$ref", "Referência"], ["servers", "URLs base"], ["securitySchemes", "Como autenticar"], ["operationId", "Nome da operação"]]),
  MEM("memoria-kong-aws", "Memória: Kong e AWS", "kong-conceitos", "Intermediário", [["Kong Route", "Casa a requisição"], ["Kong Service", "O upstream"], ["decK", "Config como código"], ["Usage plan", "Cota por chave"], ["Authorizer", "Decide se pode"], ["WAF", "Filtro na borda"], ["CloudFront", "CDN da AWS"]]),
  MEM("memoria-dominio", "Memória: do domínio ao código", "modelagem-de-dominio", "Intermediário", [["Modelo de domínio", "Conceitos do negócio"], ["História de usuário", "O que a pessoa quer"], ["readOnly", "Só na resposta"], ["Prism", "Mock do contrato"], ["Codegen", "Gera stubs e SDKs"], ["Spectral", "Lint do contrato"]]),
  MEM("memoria-ddos", "Memória: ataques e custo", "ddos-e-denial-of-wallet", "Avançado", [["SYN flood", "Camada de transporte"], ["HTTP flood", "Camada de aplicação"], ["Rapid Reset", "Abre e cancela streams"], ["Denial of wallet", "Estoura a fatura"], ["Concorrência reservada", "Teto de execuções"], ["Alarme de orçamento", "Avisa antes do estouro"]]),
  MEM("memoria-programa", "Memória: programa de segurança", "programa-de-seguranca", "Intermediário", [["Inventário", "Saber o que existe"], ["Zumbi", "Devia ter sido desligada"], ["Champion", "Referência em cada time"], ["MTTR", "Tempo de recuperação"], ["FAPI", "Perfil financeiro"], ["PAR", "Pedido pelo back-channel"]]),

  /* ---------- Detetive ---------- */
  DET("det-latencia-deploy", "Detetive: a lentidão depois do deploy", "observabilidade", "Intermediário", "Depois do deploy das 14h, a latência p95 da API de pedidos passou de 120 ms para 1,8 s. Você pode abrir 3 pistas.", [
    ["Painel de CPU da API", "CPU da API: 35%, estável desde o deploy.", false],
    ["Contagem de consultas por requisição", "Antes do deploy: 2 consultas por GET /pedidos. Depois: 41 consultas por GET /pedidos.", true],
    ["Diff do deploy", "Alteração: o código agora busca o cliente de cada pedido dentro de um laço, em vez de usar um join.", true],
    ["Tráfego por região", "Distribuição normal, sem picos novos.", false],
    ["Certificados TLS", "Todos válidos até 2027.", false],
    ["Uso de memória", "Estável.", false],
  ], "Qual é a causa?", ["Problema N+1: o deploy introduziu uma consulta por item dentro de um laço", "A CPU da API está saturada", "Um certificado TLS expirou", "Houve um pico de tráfego"], "O número de consultas por requisição saltou de 2 para 41, e o diff mostra uma consulta dentro do laço (N+1). Corrija com join ou carga em lote."),
  DET("det-conta-nuvem", "Detetive: a fatura que disparou", "ddos-e-denial-of-wallet", "Avançado", "A fatura de funções serverless triplicou em uma semana, e a API continua rápida e sem erros. Abra até 3 pistas.", [
    ["Invocações por rota", "POST /relatorios/gerar: 9 milhões de invocações (antes: 40 mil). As outras rotas estão normais.", true],
    ["Autenticação das chamadas", "98% das chamadas a /relatorios/gerar não trazem token.", true],
    ["Taxa de erros", "Abaixo de 0,1%.", false],
    ["Latência", "Estável em 180 ms.", false],
    ["Deploys da semana", "Nenhum.", false],
    ["Alarmes de orçamento", "Nenhum configurado.", true],
  ], "O que aconteceu?", ["Denial of wallet: uma rota cara e sem autenticação foi abusada, e não havia limite nem alarme", "Um bug fez a função falhar e repetir", "Uma atualização aumentou o preço da nuvem", "O cache parou de funcionar"], "Uma rota cara, sem autenticação nem limite de concorrência, recebeu milhões de chamadas. A API não caiu, mas a conta sim. Exija autenticação, defina um teto de concorrência e crie alarmes."),
  DET("det-vazamento-campos", "Detetive: dados que não deviam sair", "bopla-e-bfla", "Avançado", "Um pesquisador avisa que GET /usuarios/me devolve dados que o app nunca mostra. Abra até 3 pistas.", [
    ["Resposta bruta de GET /usuarios/me", "Inclui cpf, salario, senha_hash e flag_interna, além de nome e e-mail.", true],
    ["Código do serializador", "A função devolve o objeto do banco inteiro: return user.to_dict().", true],
    ["Logs do WAF", "Nenhum bloqueio relevante.", false],
    ["Certificado TLS", "Válido.", false],
    ["Rate limit", "Ativo, nenhum cliente acima do limite.", false],
    ["Contrato OpenAPI", "O schema de resposta lista só 3 campos, mas ninguém valida a resposta contra ele.", true],
  ], "Qual é a falha?", ["Exposição excessiva de propriedades (BOPLA): a resposta devolve o objeto inteiro", "Falta de rate limiting", "Um certificado expirado", "Injeção de SQL"], "A API serializa o objeto do banco sem filtrar campos. O contrato previa 3 campos, mas nada o valida. Use uma allowlist de propriedades e valide as respostas contra o schema."),
  DET("det-502-intermitente", "Detetive: o 502 que vai e volta", "load-balancer", "Intermediário", "Cerca de 1 em cada 4 requisições recebe 502. O serviço tem 4 instâncias atrás de um balanceador. Abra até 3 pistas.", [
    ["Erros por instância", "api-3 responde 100% dos 502. As outras 3 têm 0% de erros.", true],
    ["Memória da api-3", "98% de uso, com reinícios do processo a cada 2 minutos (OOM).", true],
    ["Configuração do health check", "O health check chama /saúde, que responde 200 mesmo quando o banco está inacessível ou o processo está sob pressão de memória.", true],
    ["Latência das outras instâncias", "Normal.", false],
    ["DNS", "Resolve corretamente.", false],
    ["Tráfego total", "Dentro do normal.", false],
  ], "Qual é a causa raiz?", ["Uma instância com falta de memória continua no rodízio porque o health check é superficial", "O balanceador está subdimensionado", "O DNS está errado", "O tráfego está acima do normal"], "A api-3 reinicia por falta de memória, mas o health check superficial a mantém no rodízio. Faça checagens de saúde que reflitam o estado real, e investigue o vazamento de memória."),
  DET("det-dado-desatualizado", "Detetive: preços que não atualizam", "cache", "Intermediário", "O preço de um produto mudou há 2 horas, mas parte dos usuários ainda vê o valor antigo. Abra até 3 pistas.", [
    ["Cabeçalhos da resposta", "Cache-Control: public, max-age=86400. A resposta pode ser guardada por 24 horas na CDN.", true],
    ["Fluxo de atualização de preço", "O serviço grava no banco e não dispara nenhuma invalidação do cache.", true],
    ["Banco de dados", "Mostra o preço novo.", false],
    ["Réplicas de leitura", "Sem atraso de replicação.", false],
    ["Logs da CDN", "Muitos hits para /produtos/7 com idade de 7.200 segundos.", true],
    ["CPU da API", "Baixa.", false],
  ], "Qual é a causa?", ["O TTL é longo e nada invalida o cache quando o preço muda", "Atraso de replicação do banco", "Um bug no frontend", "Falta de memória na API"], "O banco está certo, mas a CDN guarda a resposta por 24 horas e nada a invalida. Reduza o TTL, invalide no momento da mudança ou use revalidação com ETag."),
  DET("det-webhook-timeout", "Detetive: o webhook que não chega", "filas-e-eventos", "Intermediário", "Um parceiro diz que não recebe as notificações da sua API, embora o log mostre que elas são enviadas. Abra até 3 pistas.", [
    ["Log de envio", "POST ao endpoint do parceiro: timeout após 10 s, 4 tentativas, todas falharam.", true],
    ["Tempo de resposta do parceiro", "O endpoint dele leva de 12 a 15 s para responder, porque ele processa tudo antes de responder 200.", true],
    ["DNS do parceiro", "Resolve normalmente.", false],
    ["Seu certificado", "Válido.", false],
    ["Política de retry", "O parceiro desiste após 10 s e tenta de novo, mas o evento chega duplicado depois.", true],
    ["Banda", "Sem saturação.", false],
  ], "Qual é o problema?", ["O endpoint do parceiro processa de forma síncrona e passa do timeout: ele deveria responder 200 e processar em fila", "O certificado do parceiro expirou", "O DNS está errado", "A sua rede está saturada"], "O parceiro demora mais do que o seu timeout e recebe duplicatas. O padrão correto é validar, enfileirar, responder 200 de imediato e processar depois, com idempotência."),
  DET("det-login-lento", "Detetive: o login que derrete a CPU", "owasp-api-top-10", "Avançado", "A CPU do serviço de autenticação está em 95% e o login ficou lento para todos. Abra até 3 pistas.", [
    ["Logins por minuto", "Passou de 300 para 90.000, vindos de 12.000 IPs diferentes.", true],
    ["Taxa de respostas", "98% dos logins retornam 401.", true],
    ["Rate limit", "Existe apenas por IP, com limite de 10 por minuto por IP.", true],
    ["Deploys", "Nenhum nas últimas 48 horas.", false],
    ["Banco de dados", "Normal.", false],
    ["Memória", "Normal.", false],
  ], "O que está acontecendo?", ["Credential stuffing distribuído: o limite por IP não segura um ataque com milhares de IPs", "Um bug no último deploy", "Um problema no banco", "Falta de memória"], "Muitos IPs, quase tudo 401 e CPU alta (o hash de senha é caro): é credential stuffing. Limite também por conta, use detecção de bots e bloqueio progressivo."),
  DET("det-app-quebrou", "Detetive: o app antigo parou de funcionar", "versionamento-e-checklist", "Intermediário", "Depois de um deploy na sexta, a versão 3.1 do app móvel passou a mostrar telas em branco. Abra até 3 pistas.", [
    ["Diff do contrato", "Campo renomeado: price → priceCents, sem manter o campo antigo.", true],
    ["Logs do app", "TypeError: undefined is not a number, em formatPrice(product.price).", true],
    ["Versões em uso", "43% dos usuários ainda estão na 3.1, que não conhece o campo novo.", true],
    ["Status das respostas", "Todas 200.", false],
    ["Latência", "Normal.", false],
    ["Uso de CPU", "Normal.", false],
  ], "Qual é a causa?", ["Uma breaking change: o campo foi renomeado sem compatibilidade com os clientes antigos", "Um erro 500 do servidor", "Uma falha de rede", "Um certificado expirado"], "Renomear um campo equivale a removê-lo para quem usa a versão antiga. Mantenha o campo antigo por um período, avise e use um detector de breaking changes no CI."),
  DET("det-cors-producao", "Detetive: o erro de CORS só em produção", "zero-trust-e-validacao", "Intermediário", "Em homologação o app funciona. Em produção, o navegador bloqueia as chamadas por CORS. Abra até 3 pistas.", [
    ["Console do navegador", "Access to fetch at 'https://api.exemplo.com' from origin 'https://app.exemplo.com' has been blocked by CORS policy.", true],
    ["Configuração de CORS", "allowedOrigins: [\"https://hml.exemplo.com\", \"http://localhost:3000\"]", true],
    ["Resposta da API", "Status 200 no servidor, sem o header Access-Control-Allow-Origin.", true],
    ["Certificado TLS", "Válido.", false],
    ["Latência", "Normal.", false],
    ["Logs de erro do servidor", "Nenhum erro.", false],
  ], "Qual é a causa?", ["A origem de produção não está na lista de origens permitidas", "A API está fora do ar", "O certificado expirou", "O servidor tem um bug"], "A lista de origens só tem homologação e localhost. Adicione a origem de produção, de forma explícita (sem usar o curinga com credenciais)."),
  DET("det-fila-crescendo", "Detetive: a fila que não esvazia", "filas-e-eventos", "Avançado", "A fila de pedidos passou de 200 para 480.000 mensagens em uma hora, e o consumo quase parou. Abra até 3 pistas.", [
    ["Log do consumidor", "A mesma mensagem (id 77a1) falha com NullPointerException e volta à fila, mais de 5.000 vezes.", true],
    ["Configuração da fila", "Sem dead-letter queue e com tentativas ilimitadas.", true],
    ["Taxa de consumo", "Cai a quase zero, e os consumidores gastam o tempo reprocessando a mensagem 77a1.", true],
    ["Rede", "Sem perdas.", false],
    ["Memória dos consumidores", "Normal.", false],
    ["Tráfego de entrada", "Normal.", false],
  ], "O que aconteceu?", ["Uma mensagem venenosa trava o consumo porque não há DLQ nem limite de tentativas", "A rede está saturada", "Um pico de tráfego de entrada", "Falta de memória nos consumidores"], "Uma mensagem inválida volta à fila para sempre e consome os consumidores. Defina um máximo de tentativas, mande a mensagem para uma DLQ e alerte quando a DLQ receber itens."),

  /* ---------- Conserte o código ---------- */
  PA("patch-sql", "Conserte o código: busca de produtos", "Duas correções para uma consulta insegura.", "owasp-api-top-10", "Intermediário", "A busca de produtos tem injeção de SQL, devolve colunas demais e não tem limite. Escolha a correção certa para cada linha.", "python", [
    "@app.get('/produtos')",
    "def listar(q: str, limite: int = 1000000):",
    "    cur = db.execute(f\"SELECT * FROM produtos WHERE nome LIKE '%{q}%' LIMIT {limite}\")",
    "    return cur.fetchall()",
  ], [
    ["db.execute(f", "Como evitar a injeção de SQL nesta linha?", ["cur = db.execute(\"SELECT id, nome, preco FROM produtos WHERE nome LIKE ? LIMIT ?\", (f\"%{q}%\", limite))", "cur = db.execute(f\"SELECT * FROM produtos WHERE nome LIKE '%{q.replace(chr(39), '')}%' LIMIT {limite}\")", "cur = db.execute(f\"SELECT * FROM produtos WHERE nome = '{q}' LIMIT {limite}\")", "cur = db.execute(f\"SELECT id FROM produtos WHERE nome LIKE '%{q}%'\")"], "    cur = db.execute(\"SELECT id, nome, preco FROM produtos WHERE nome LIKE ? LIMIT ?\", (f\"%{q}%\", limite))", "Consulta parametrizada separa o código SQL dos dados, e listar só as colunas públicas evita expor campos internos."],
    ["limite: int", "Como evitar o consumo irrestrito?", ["limite: int = Query(20, le=100)", "limite: int = 1000000", "limite: str", "Remover o parâmetro e devolver tudo"], "def listar(q: str, limite: int = Query(20, le=100)):", "Um valor padrão pequeno e um teto máximo limitam o custo de cada requisição."],
  ]),
  PA("patch-jwt", "Conserte o código: validação de JWT", "Do decode inseguro ao verify completo.", "jwt", "Intermediário", "O middleware só decodifica o token. Conserte as três linhas.", "javascript", [
    "function auth(req, res, next) {",
    "  const token = req.headers.authorization.split(' ')[1];",
    "  const claims = jwt.decode(token);",
    "  req.user = claims;",
    "  next();",
    "}",
  ], [
    ["authorization.split", "Como tratar a ausência do header?", ["const [esquema, token] = (req.headers.authorization ?? '').split(' ');", "const token = req.headers.authorization.substring(7);", "const token = req.query.token;", "const token = req.body.token;"], "  const [esquema, token] = (req.headers.authorization ?? '').split(' ');", "Se o header não vier, a versão ingênua lança uma exceção. Leia com valor padrão e confira o esquema Bearer."],
    ["jwt.decode", "O que verifica a assinatura?", ["jwt.verify(token, chavePublica, { algorithms: ['RS256'], audience: 'api-pedidos', issuer: ISSUER })", "jwt.decode(token, { complete: true })", "Base64.decode(token)", "Comparar o token com uma string fixa"], "  const claims = jwt.verify(token, chavePublica, { algorithms: ['RS256'], audience: 'api-pedidos', issuer: ISSUER });", "`verify` confere a assinatura, o algoritmo, a audiência, o emissor e a expiração. `decode` só lê."],
  ]),
  PA("patch-cors", "Conserte o código: CORS", "Origens, credenciais e tamanho do corpo.", "zero-trust-e-validacao", "Intermediário", "A configuração do middleware está aberta demais.", "javascript", [
    "app.use(cors({",
    "  origin: '*',",
    "  credentials: true,",
    "}));",
    "app.use(express.json({ limit: '500mb' }));",
  ], [
    ["origin: '*'", "Qual é a configuração segura?", ["origin: ['https://app.exemplo.com']", "origin: true", "origin: '*'", "origin: /.*/"], "  origin: ['https://app.exemplo.com'],", "Liste só as origens que precisam chamar a API."],
    ["limit: '500mb'", "Qual limite faz sentido para JSON?", ["limit: '100kb'", "limit: '500mb'", "limit: '10gb'", "Remover o limite"], "app.use(express.json({ limit: '100kb' }));", "Um corpo enorme esgota memória e banda (consumo irrestrito)."],
  ]),
  PA("patch-ssrf", "Conserte o código: teste de webhook", "Chamar URLs do usuário com segurança.", "abuso-de-fluxos-e-ssrf", "Avançado", "O endpoint testa a URL de um webhook, mas é vulnerável a SSRF.", "javascript", [
    "app.post('/webhooks/testar', auth, async (req, res) => {",
    "  const { url } = req.body;",
    "  const r = await fetch(url, { redirect: 'follow' });",
    "  res.status(200).send(await r.text());",
    "});",
  ], [
    ["const { url }", "O que fazer antes de chamar a URL?", ["const url = validarDestino(req.body.url); // https, host permitido, IP público", "Aceitar qualquer URL que comece com http", "Remover a barra final", "Converter para minúsculas"], "  const url = validarDestino(req.body.url);", "Valide o destino (esquema https, nome permitido e IP público) antes de qualquer chamada."],
    ["redirect: 'follow'", "Como tratar redirecionamentos?", ["{ redirect: 'manual', signal: AbortSignal.timeout(3000) }", "{ redirect: 'follow' }", "{ redirect: 'follow', maxRedirects: 50 }", "Não definir nada"], "  const r = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(3000) });", "Um redirecionamento pode levar a um endereço interno. Não o siga sem revalidar, e use um timeout curto."],
    ["send(await r.text())", "O que devolver ao usuário?", ["res.status(200).json({ status: r.status })", "O corpo completo da resposta", "Os headers internos da resposta", "O stack trace"], "  res.status(200).json({ status: r.status });", "Devolver o corpo mostraria ao atacante o que o servidor viu na rede interna."],
  ]),
  PA("patch-kong", "Conserte o código: rota do Kong", "Protocolos, chave na URL e vazamento da credencial.", "kong-autenticacao", "Avançado", "A configuração declarativa do Kong tem três problemas.", "yaml", [
    "routes:",
    "  - name: pedidos-rota",
    "    paths: [/pedidos]",
    "    protocols: [http, https]",
    "plugins:",
    "  - name: key-auth",
    "    config:",
    "      key_in_query: true",
    "      hide_credentials: false",
  ], [
    ["protocols:", "Qual protocolo permitir?", ["protocols: [https]", "protocols: [http]", "protocols: [http, https, grpc]", "Nenhum"], "    protocols: [https]", "HTTP puro expõe chaves e dados na rede."],
    ["key_in_query", "Onde a chave deve viajar?", ["key_in_query: false", "key_in_query: true", "Na URL e no corpo", "Em um cookie sem proteção"], "      key_in_query: false", "Chaves na URL ficam em logs e históricos. Receba só por header."],
    ["hide_credentials", "O que fazer com a credencial depois de validar?", ["hide_credentials: true", "hide_credentials: false", "Repassar ao backend e ao log", "Guardar no cache"], "      hide_credentials: true", "O backend não precisa da chave. Remova-a antes de repassar a requisição."],
  ]),
  PA("patch-retry", "Conserte o código: retry perigoso", "Retry sem limites derruba a dependência.", "timeouts-retries-idempotencia", "Intermediário", "O cliente repete a chamada sem espera e sem fim.", "python", [
    "while True:",
    "    try:",
    "        return chamar(timeout=None)",
    "    except Exception:",
    "        continue",
  ], [
    ["while True", "Como limitar as tentativas?", ["for tentativa in range(4):", "while True:", "while not ok:", "for _ in range(10**9):"], "for tentativa in range(4):", "Um número pequeno de tentativas evita a amplificação de carga."],
    ["timeout=None", "Qual timeout usar?", ["timeout=3", "timeout=None", "timeout=3600", "Sem parâmetro"], "        return chamar(timeout=3)", "Toda chamada precisa de um timeout curto, ou uma dependência lenta prende o cliente."],
    ["continue", "O que fazer ao falhar?", ["time.sleep(min(30, 2 ** tentativa) + random.uniform(0, 1))", "continue", "Repetir imediatamente", "Ignorar o erro"], "        time.sleep(min(30, 2 ** tentativa) + random.uniform(0, 1))", "Espera exponencial com jitter dá tempo para a dependência se recuperar."],
  ]),
  PA("patch-iam", "Conserte o código: política IAM", "O menor privilégio para ler de um bucket.", "aws-autenticacao", "Avançado", "A função Lambda só lê um objeto de um bucket. Reduza a política.", "json", [
    "{",
    "  \"Effect\": \"Allow\",",
    "  \"Action\": \"s3:*\",",
    "  \"Resource\": \"*\"",
    "}",
  ], [
    ["s3:*", "Qual ação conceder?", ["s3:GetObject", "s3:*", "*", "s3:Put*"], "  \"Action\": \"s3:GetObject\",", "Conceda só a ação de leitura necessária."],
    ["\"Resource\": \"*\"", "Qual recurso indicar?", ["arn:aws:s3:::relatorios-prod/*", "*", "arn:aws:s3:::*", "arn:aws:*"], "  \"Resource\": \"arn:aws:s3:::relatorios-prod/*\"", "Aponte para o bucket específico, e não para todos da conta."],
  ]),
  PA("patch-login", "Conserte o código: login", "Mensagens, hash e vida do token.", "owasp-api-top-10", "Intermediário", "O login revela quais e-mails existem, usa um hash fraco e emite um token eterno.", "python", [
    "def login(email, senha):",
    "    u = db.users.find_one({'email': email})",
    "    if u is None:",
    "        return {'erro': 'E-mail não cadastrado'}, 404",
    "    if hashlib.md5(senha.encode()).hexdigest() != u['senha_hash']:",
    "        return {'erro': 'Credenciais inválidas'}, 401",
    "    return {'token': gerar_token(u['id'], expira_em=None)}",
  ], [
    ["E-mail não cadastrado", "Qual resposta evita revelar quais e-mails existem?", ["return {'erro': 'Credenciais inválidas'}, 401", "return {'erro': 'E-mail não cadastrado'}, 404", "return {'erro': 'Usuário não existe'}, 404", "return {}, 200"], "        return {'erro': 'Credenciais inválidas'}, 401", "A mesma resposta para e-mail inexistente e senha errada impede a enumeração de usuários."],
    ["md5", "Como conferir a senha?", ["argon2.verify(u['senha_hash'], senha)", "md5(senha) == hash", "senha == u['senha']", "sha1(senha) == hash"], "    if not argon2.verify(u['senha_hash'], senha):", "Use um algoritmo lento e com salt, como argon2, bcrypt ou scrypt."],
    ["expira_em=None", "Qual vida dar ao token?", ["expira_em=900", "expira_em=None", "expira_em=10**9", "expira_em=0"], "    return {'token': gerar_token(u['id'], expira_em=900)}", "Tokens de vida curta limitam o estrago de um vazamento."],
  ]),
  PA("patch-cache", "Conserte o código: headers de cache", "Dados pessoais não vão para o cache compartilhado.", "cache", "Intermediário", "O endpoint do saldo da conta está sendo guardado pela CDN.", "http", [
    "HTTP/1.1 200 OK",
    "Cache-Control: public, max-age=3600",
    "Content-Type: application/json",
  ], [
    ["Cache-Control", "Qual Cache-Control protege dados pessoais?", ["Cache-Control: private, no-store", "Cache-Control: public, max-age=3600", "Cache-Control: public, max-age=31536000", "Cache-Control: s-maxage=600"], "Cache-Control: private, no-store", "`private, no-store` impede que CDNs e proxies guardem dados de um usuário e os entreguem a outro."],
  ]),
];
