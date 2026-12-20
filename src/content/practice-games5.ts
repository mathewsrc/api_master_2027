import type { PracticeItem, Lesson, NodeKind } from "./types";

type Lv = Lesson["level"];

/** Duelo: cada rodada traz a defesa certa e as erradas (a ordem é embaralhada na tela). */
const D = (id: string, title: string, blurb: string, lesson: string, level: Lv, situation: string, rounds: [string, string, string, [string, string][]][]): PracticeItem => ({
  kind: "duel", id, title, blurb, lesson, level, minutes: 5, situation, hp: 3,
  rounds: rounds.map(([attack, ok, okWhy, wrong]) => ({ attack, options: [{ label: ok, holds: true, why: okWhy }, ...wrong.map(([label, why]) => ({ label, holds: false, why }))] })),
});
const A = (id: string, title: string, blurb: string, lesson: string, level: Lv, situation: string, metrics: [string, string, number, number, "max" | "min"][], parts: [string, string, NodeKind, number[]][]): PracticeItem => ({
  kind: "arch", id, title, blurb, lesson, level, minutes: 5, situation,
  metrics: metrics.map(([label, unit, base, target, dir]) => ({ label, unit, base, target, dir })),
  parts: parts.map(([label, hint, icon, effects]) => ({ label, hint, icon, effects })),
});
/** Debug de log: a linha culpada é achada pelo trecho de texto. A resposta certa vem primeiro (a tela embaralha). */
const L = (id: string, title: string, blurb: string, lesson: string, level: Lv, situation: string, lines: string[], culprit: string, question: string, options: string[], why: string): PracticeItem => {
  const hits = lines.map((l, i) => (l.includes(culprit) ? i : -1)).filter((i) => i >= 0);
  if (hits.length !== 1) throw new Error(`log ${id}: "${culprit}" casa com ${hits.length} linhas`);
  return { kind: "log", id, title, blurb, lesson, level, minutes: 4, situation, lines, culprit: hits[0], question, options, answer: 0, why };
};

export const GAME_PRACTICE_5: PracticeItem[] = [
  /* ---------- Atacante x defensor ---------- */
  D("duelo-jwt", "Atacante x defensor: tokens JWT", "Quatro ataques a uma API que confia em tokens.", "jwt", "Intermediário", "Sua API valida JWTs em todas as rotas. Barre cada ataque.", [
    ["O atacante envia um token com \"alg\": \"none\" e sem assinatura.", "Fixar os algoritmos aceitos e sempre verificar a assinatura", "Sem uma assinatura válida, o token é recusado.", [["Aceitar o algoritmo que o token indicar", "É a brecha do ataque."], ["Decodificar e confiar nos claims", "Decodificar não é verificar."], ["Exigir que o token tenha mais de 500 caracteres", "O tamanho não prova nada."]]],
    ["Um token válido, emitido para a API de relatórios, é usado na API de pagamentos.", "Conferir o claim aud (audiência) em cada API", "Cada API só aceita tokens emitidos para ela.", [["Conferir só a assinatura", "O token tem assinatura válida, mas é de outra API."], ["Conferir só o tamanho do token", "Não ajuda."], ["Aceitar qualquer emissor conhecido", "O problema é o destino, e não o emissor."]]],
    ["O atacante reutiliza um token vazado, que expirou ontem.", "Validar exp e rejeitar tokens expirados", "A expiração limita o tempo de uso de um token vazado.", [["Ignorar o exp para evitar erros de relógio", "Isso torna os tokens eternos."], ["Guardar o token em cache por um dia", "Prolonga o problema."], ["Trocar o nome do header", "Segurança por obscuridade."]]],
    ["Depois de um vazamento, o atacante usa o refresh token roubado.", "Rotacionar o refresh token a cada uso e detectar o reuso", "Se o token antigo reaparece, a família de tokens é revogada.", [["Deixar o refresh token valer para sempre", "Dá acesso permanente a quem o roubar."], ["Guardá-lo em localStorage", "Fica ao alcance de qualquer XSS."], ["Aumentar o tamanho do token", "Não muda nada."]]],
  ]),
  D("duelo-aws-gateway", "Atacante x defensor: API Gateway da AWS", "Defenda uma API exposta na AWS.", "aws-borda", "Intermediário", "A sua API roda no API Gateway da AWS, com Lambda por trás.", [
    ["Um bot dispara milhares de chamadas por segundo e a conta da AWS dispara.", "Throttling e usage plans no API Gateway", "O limite corta o excesso antes de a Lambda ser cobrada.", [["Aumentar a memória da Lambda", "Mais capacidade, mais custo, e o abuso continua."], ["Desligar os logs", "Não limita nada."], ["Remover o stage de produção", "Derruba a API para todos."]]],
    ["Alguém chama a API sem identificação nenhuma.", "Um authorizer (Cognito ou Lambda) exigindo token", "A autenticação acontece na borda, antes do backend.", [["Esconder a URL do endpoint", "Obscuridade não é controle."], ["Deixar só uma chave de API no código do app", "Chave de API não identifica usuário."], ["Confiar na rede da VPC", "A API é pública."]]],
    ["Um ataque injeta SQL e tenta explorar vulnerabilidades conhecidas.", "AWS WAF com regras gerenciadas na frente da API", "Bloqueia padrões maliciosos na borda.", [["CloudWatch com mais retenção", "Observa, mas não bloqueia."], ["Aumentar o timeout da Lambda", "Não tem relação com injeção."], ["Trocar a região", "O ataque continua."]]],
    ["A função Lambda foi comprometida e tenta ler todos os buckets da conta.", "Uma role IAM com o menor privilégio possível", "Mesmo comprometida, a função só alcança o que precisa.", [["Dar a ela AdministratorAccess", "Aumenta o estrago de um comprometimento."], ["Usar uma só role para todas as funções", "Uma falha compromete tudo."], ["Colocar a chave de acesso nas variáveis de ambiente", "Chaves fixas vazam. Use roles."]]],
  ]),
  D("duelo-ssrf", "Atacante x defensor: SSRF", "O servidor busca URLs que o usuário informa.", "abuso-de-fluxos-e-ssrf", "Avançado", "A sua API baixa imagens e chama webhooks cujas URLs vêm do cliente.", [
    ["O atacante informa http://169.254.169.254/ para ler as credenciais da nuvem.", "Bloquear IPs internos e de metadata, e exigir IMDSv2", "O servidor não alcança o serviço de metadata.", [["Pedir apenas HTTPS", "O IP interno também aceita HTTPS."], ["Limitar a 10 chamadas por minuto", "Uma chamada basta."], ["Registrar a URL em log", "Registrar não impede."]]],
    ["A URL aprovada redireciona (302) para um endereço interno.", "Não seguir redirecionamentos, ou revalidar cada destino", "Cada salto passa pela mesma validação.", [["Validar só a URL inicial", "O atacante usa o redirecionamento."], ["Aumentar o timeout", "Não resolve."], ["Seguir até 50 redirecionamentos", "Dá mais espaço ao atacante."]]],
    ["O nome de domínio resolve para um IP público na validação e para um IP interno na chamada (DNS rebinding).", "Resolver o nome uma vez, validar o IP e conectar a esse mesmo IP", "Não há segunda resolução para enganar.", [["Validar o nome de domínio por texto", "O texto não mostra para onde o DNS aponta."], ["Cachear o DNS por 1 dia", "Não impede o ataque."], ["Confiar em domínios .com", "A extensão não prova nada."]]],
    ["O atacante usa file:///etc/passwd como URL.", "Permitir só os protocolos http e https", "Outros esquemas, como file e gopher, são recusados.", [["Aceitar qualquer esquema que a biblioteca suporte", "Isso inclui file e gopher."], ["Remover a barra final", "Não muda o esquema."], ["Converter a URL para minúsculas", "Não muda o esquema."]]],
  ]),
  D("duelo-autorizacao", "Atacante x defensor: autorização", "Cinco falhas de autorização, uma defesa certa para cada.", "bopla-e-bfla", "Avançado", "Você é a pessoa que revisa a autorização de uma API de clientes.", [
    ["Uma usuária lê /clientes/55, que não é dela, só trocando o número.", "Checar se o objeto pertence ao usuário do token", "Autorização em nível de objeto (BOLA).", [["Usar ids aleatórios e mais nada", "Ajuda, mas não substitui a checagem."], ["Bloquear só depois de 100 tentativas", "Uma já vaza dados."], ["Ocultar o id na interface", "O atacante usa a API direto."]]],
    ["Um usuário comum chama DELETE /admin/clientes/55.", "Exigir o papel ou o escopo adequado na função", "Autorização em nível de função (BFLA).", [["Esconder o botão na interface", "O atacante chama a API direto."], ["Mudar a URL para /gestao", "Obscuridade não protege."], ["Exigir só estar autenticado", "Autenticado não é autorizado."]]],
    ["A resposta do perfil traz salário e CPF, que o app nunca mostra.", "Devolver só os campos permitidos (allowlist de propriedades)", "Evita a exposição excessiva (BOPLA).", [["Filtrar os campos no aplicativo", "Os dados já viajaram."], ["Compactar a resposta", "Compactar não protege."], ["Usar um nome de campo menos óbvio", "Obscuridade."]]],
    ["O cliente envia {\"saldo\": 1000000} no PATCH do próprio perfil.", "Aceitar só os campos editáveis e ignorar ou rejeitar o resto", "Impede o mass assignment.", [["Gravar tudo o que veio", "É a brecha."], ["Validar só o tipo de cada campo", "Um número continua válido."], ["Limitar o tamanho do corpo", "Não resolve."]]],
    ["O atacante descobre quais ids existem pela diferença entre 403 e 404.", "Responder igual para \"não existe\" e \"não é seu\"", "A diferença de resposta não revela nada.", [["Devolver 403 para quem não é dono e 404 para o resto", "Entrega a informação."], ["Mostrar a mensagem de erro detalhada", "Piora."], ["Aumentar o rate limit", "Não resolve a enumeração."]]],
  ]),
  D("duelo-dados-sensiveis", "Atacante x defensor: dados sensíveis", "Onde os dados vazam sem ninguém perceber.", "deteccao-e-testes-de-seguranca", "Intermediário", "A API manipula dados pessoais e de pagamento.", [
    ["Um token aparece em texto puro nos logs da aplicação.", "Mascarar segredos antes de registrar e proibir headers de auth nos logs", "O log nunca contém o segredo.", [["Reduzir o nível de log para debug", "Registra ainda mais."], ["Deixar o log aberto para a equipe toda", "Amplia o acesso."], ["Compactar os logs", "O segredo continua lá."]]],
    ["Um erro 500 devolve o stack trace e a string de conexão do banco.", "Devolver uma mensagem genérica e registrar o detalhe só no servidor", "O cliente não vê detalhes internos.", [["Mostrar o erro completo para facilitar o suporte", "Ajuda o atacante."], ["Devolver 200 com o erro no corpo", "Não esconde nada."], ["Ativar o modo debug em produção", "Piora."]]],
    ["Um backup do banco aparece em um bucket público.", "Bloquear o acesso público e criptografar os backups", "O acesso é negado por padrão.", [["Esconder o nome do bucket", "Os nomes são descobertos."], ["Avisar no README para não acessar", "O atacante não lê avisos."], ["Trocar a região", "Não muda a permissão."]]],
    ["Uma URL com token na query string é compartilhada em um chat.", "Enviar credenciais só por header, e nunca na URL", "URLs vão para históricos, proxies e logs.", [["Encurtar a URL", "O token continua nela."], ["Aumentar a vida do token", "Piora."], ["Usar HTTP em vez de HTTPS", "Piora."]]],
  ]),
  D("duelo-abuso-recursos", "Atacante x defensor: abuso de recursos", "Consumo irrestrito, em quatro versões.", "rate-limiting", "Intermediário", "A sua API é pública e não tem custo por chamada para o cliente.", [
    ["O cliente envia um JSON de 2 GB.", "Limitar o tamanho do corpo na borda", "A requisição é recusada antes de ocupar memória (413).", [["Aumentar a memória do servidor", "Só adia o problema."], ["Aceitar e processar em segundo plano", "O corpo já foi recebido."], ["Pedir ao cliente que seja educado", "Não é controle."]]],
    ["O cliente pede GET /pedidos?limit=1000000.", "Definir um limite máximo e paginar", "O servidor devolve no máximo o teto configurado.", [["Aceitar qualquer limite", "É a brecha."], ["Cachear a resposta de 1 milhão de itens", "O primeiro pedido já derruba."], ["Aumentar o timeout", "Piora."]]],
    ["Um cliente dispara milhares de chamadas por segundo.", "Rate limiting por cliente, com resposta 429 e Retry-After", "Cada cliente tem a sua cota.", [["Limitar só por IP", "Um atacante usa muitos IPs, e uma empresa atrás de um NAT é bloqueada por inteiro."], ["Desligar o servidor à noite", "Não resolve."], ["Responder devagar de propósito", "Consome recursos."]]],
    ["O atacante abre milhares de conexões lentas e as mantém abertas.", "Timeouts de conexão e de leitura, e limite de conexões por cliente", "Conexões ociosas são encerradas.", [["Timeouts infinitos", "As conexões se acumulam."], ["Aumentar o número máximo de threads", "Só adia o limite."], ["Reiniciar o servidor a cada hora", "É um paliativo."]]],
  ]),
  D("duelo-pipeline", "Atacante x defensor: pipeline e dependências", "Ataques que chegam por quem constrói a API.", "deteccao-e-testes-de-seguranca", "Avançado", "O código da sua API passa por CI/CD e usa bibliotecas de terceiros.", [
    ["Alguém faz commit de uma chave de produção no repositório.", "Scanner de segredos no CI e um cofre de segredos", "O pipeline barra o commit, e as chaves não vivem no código.", [["Usar um repositório privado e confiar", "Privado não é seguro: qualquer pessoa com acesso a vê."], ["Apagar o commit depois", "A chave já foi exposta."], ["Codificar a chave em Base64", "Não é criptografia."]]],
    ["Uma dependência usada na API tem uma vulnerabilidade crítica conhecida.", "Análise de dependências no CI, com atualização automatizada", "A falha é detectada e corrigida cedo.", [["Fixar versões e nunca atualizar", "A falha permanece."], ["Ignorar alertas de severidade alta", "É o que o atacante espera."], ["Copiar o código da biblioteca para o projeto", "Perde as correções futuras."]]],
    ["O contêiner roda como root e o atacante, ao invadi-lo, controla o host.", "Rodar como usuário sem privilégios, com sistema de arquivos somente leitura", "Reduz o que um invasor consegue fazer.", [["Rodar como root para evitar problemas de permissão", "Amplia o estrago."], ["Montar o socket do Docker no contêiner", "Dá controle do host."], ["Desativar o firewall", "Piora."]]],
    ["Uma alteração maliciosa é enviada direto para a branch principal.", "Revisão obrigatória por outra pessoa e proteção da branch", "Nenhuma mudança entra sem uma segunda pessoa olhar.", [["Permitir push direto para quem tem pressa", "É a brecha."], ["Revisar só no mês seguinte", "O código já está em produção."], ["Confiar no autor", "Contas são comprometidas."]]],
  ]),
  D("duelo-oauth", "Atacante x defensor: fluxo OAuth", "Quatro ataques ao login com OAuth 2.0.", "oauth2-pkce", "Avançado", "O seu app usa o fluxo authorization code para login.", [
    ["Um app malicioso intercepta o authorization code no celular.", "Usar PKCE, com code_verifier e code_challenge", "Sem o verifier, o código roubado não vale nada.", [["Usar o fluxo implicit", "Expõe o token na URL."], ["Guardar um client_secret no app", "O segredo de um app público é extraído."], ["Encurtar o código", "Não impede o uso."]]],
    ["O atacante registra um redirect_uri próprio e recebe o código.", "Casar o redirect_uri exatamente com o cadastrado", "Só o endereço registrado recebe o código.", [["Aceitar qualquer subdomínio com curinga", "O atacante controla um subdomínio."], ["Aceitar qualquer redirect_uri", "É a brecha."], ["Aceitar prefixos da URL", "O atacante varia o final."]]],
    ["O atacante força a vítima a concluir um login iniciado por ele (CSRF).", "Gerar um state aleatório e conferi-lo no retorno", "O retorno só vale para o fluxo iniciado pelo próprio app.", [["Omitir o state para simplificar", "É a brecha."], ["Usar um state fixo", "Pode ser previsto."], ["Confiar no header Referer", "É fácil de falsificar ou de estar ausente."]]],
    ["Um refresh token vazou, e o atacante o usa em paralelo à vítima.", "Rotacionar o refresh token e revogar a família se houver reuso", "O reuso denuncia o roubo.", [["Refresh token sem expiração", "O acesso fica eterno."], ["Compartilhar o mesmo refresh token entre apps", "Amplia o risco."], ["Guardá-lo em cookie sem HttpOnly", "Fica exposto a scripts."]]],
  ]),

  /* ---------- Monte a arquitetura ---------- */
  A("arq-api-bancaria", "Monte a arquitetura: API bancária", "Segurança forte sem estourar latência e custo.", "zero-trust-e-validacao", "Avançado", "Uma fintech vai abrir uma API para parceiros. A auditoria é rigorosa e o SLA de latência é curto.", [
    ["Chamadas sem autenticação", "%", 100, 0, "max"],
    ["Tráfego sem criptografia", "%", 40, 0, "max"],
    ["Latência p95", " ms", 140, 300, "max"],
    ["Custo mensal", " mil R$", 6, 14, "max"],
  ], [
    ["Gateway com OAuth 2.0", "Autentica e autoriza na entrada", "gateway", [-100, 0, 50, 3]],
    ["TLS em tudo", "Criptografia em trânsito", "key", [0, -40, 10, 1]],
    ["mTLS com parceiros", "Certificado também no cliente", "auth", [-10, 0, 20, 2]],
    ["WAF", "Filtro de tráfego malicioso", "shield", [0, 0, 30, 2]],
    ["Cache de respostas", "Reduz a latência", "cache", [0, 0, -60, 2]],
    ["Multi-região ativa", "Cópia completa em outra região", "cdn", [0, 0, -50, 9]],
  ]),
  A("arq-fila-pedidos", "Monte a arquitetura: pedidos em fila", "Não perder pedidos no pico, sem deixar o cliente esperando.", "filas-e-eventos", "Intermediário", "No pico, 12% dos pedidos se perdem e a API leva 2,5 s para responder, porque processa tudo na hora.", [
    ["Pedidos perdidos no pico", "%", 12, 1, "max"],
    ["Tempo de resposta ao cliente", " ms", 2500, 300, "max"],
    ["Custo mensal", " mil R$", 4, 12, "max"],
  ], [
    ["Fila de mensagens", "Aceita e processa depois", "queue", [-10, -2000, 2]],
    ["Dead-letter queue", "Guarda o que falhou várias vezes", "queue", [-2, 0, 1]],
    ["Workers com autoscaling", "Processam a fila no ritmo da carga", "server", [-2, -250, 3]],
    ["Retry com backoff", "Repete as falhas temporárias", "bot", [-1, 20, 0.5]],
    ["Banco maior", "Mais CPU e memória", "db", [0, -300, 5]],
    ["Multi-região", "Cópia em outra região", "cdn", [0, 0, 8]],
  ]),
  A("arq-aws-publica", "Monte a arquitetura: API pública na AWS", "Combine os serviços da AWS para proteger e acelerar uma API.", "aws-mapa-de-apis", "Intermediário", "A API será aberta ao público na AWS. Falta tudo: autenticação, limites e desempenho.", [
    ["Chamadas anônimas", "%", 100, 0, "max"],
    ["Abuso aceito", "%", 45, 5, "max"],
    ["Latência p95", " ms", 280, 250, "max"],
    ["Custo mensal", " mil R$", 4, 14, "max"],
  ], [
    ["Authorizer (Cognito)", "Exige token válido", "auth", [-100, 0, 30, 2]],
    ["Throttling e usage plan", "Limita por cliente", "gateway", [0, -35, 5, 1]],
    ["AWS WAF", "Regras gerenciadas", "shield", [0, -10, 10, 2]],
    ["CloudFront", "CDN e cache na borda", "cdn", [0, 0, -80, 3]],
    ["Lambda com concorrência provisionada", "Sem partida a frio", "server", [0, 0, -40, 4]],
    ["Segunda região", "Redundância total", "lb", [0, 0, -20, 9]],
  ]),
  A("arq-kong-producao", "Monte a arquitetura: Kong em produção", "Alta disponibilidade, autenticação e visibilidade.", "kong-em-producao", "Avançado", "O Kong roda em um único nó, sem autenticação nem métricas. É hora de levá-lo a produção.", [
    ["Disponibilidade", "%", 99, 99.9, "min"],
    ["Chamadas sem autenticação", "%", 100, 0, "max"],
    ["Incidentes sem métrica", "%", 90, 10, "max"],
    ["Custo mensal", " mil R$", 3, 10, "max"],
  ], [
    ["Kong em 3 nós atrás de um LB", "Remove o ponto único de falha", "lb", [0.7, 0, 0, 3]],
    ["Health checks nos upstreams", "Tira backends doentes do rodízio", "monitor", [0.25, 0, 0, 0.5]],
    ["Plugin de autenticação", "key-auth ou JWT", "key", [0, -100, 0, 0.5]],
    ["Prometheus e dashboards", "Métricas do gateway", "monitor", [0, 0, -85, 1.5]],
    ["Redis para rate limit", "Contador compartilhado", "cache", [0.05, 0, 0, 2]],
    ["Admin API pública", "Gerenciar de qualquer lugar", "doc", [0.1, 20, 0, 0]],
  ]),
  A("arq-dados-sensiveis", "Monte a arquitetura: proteção de dados", "Criptografia, segredos e auditoria.", "zero-trust-e-validacao", "Avançado", "Uma API de saúde guarda dados pessoais. A LGPD exige proteção e rastreabilidade.", [
    ["Dados em texto puro", "%", 100, 0, "max"],
    ["Segredos no código", "%", 60, 0, "max"],
    ["Acessos sem auditoria", "%", 80, 10, "max"],
    ["Custo mensal", " mil R$", 3, 11, "max"],
  ], [
    ["TLS em trânsito", "Criptografia na rede", "key", [-60, 0, 0, 1]],
    ["Criptografia em repouso", "Banco e backups cifrados", "db", [-40, 0, 0, 2]],
    ["Cofre de segredos", "Chaves fora do código", "key", [0, -60, 0, 2]],
    ["Logs de auditoria", "Quem acessou o quê", "monitor", [0, 0, -75, 1.5]],
    ["WAF", "Filtro de tráfego", "shield", [0, 0, 0, 2]],
    ["Segunda região", "Redundância", "cdn", [0, 0, 0, 8]],
  ]),
  A("arq-microservicos", "Monte a arquitetura: microserviços resilientes", "Falhas locais sem virar cascata.", "timeouts-retries-idempotencia", "Avançado", "Um serviço lento derruba toda a cadeia, e mensagens se perdem. Estabilize a arquitetura.", [
    ["Falhas em cascata", "%", 70, 10, "max"],
    ["Latência p99", " ms", 3000, 800, "max"],
    ["Mensagens perdidas", "%", 5, 0, "max"],
    ["Custo mensal", " mil R$", 4, 12, "max"],
  ], [
    ["Circuit breaker", "Para de chamar quem falha", "shield", [-45, 0, 0, 1]],
    ["Timeouts curtos", "Nada espera para sempre", "monitor", [-15, -1500, 0, 0]],
    ["Fila com DLQ", "Mensagens não se perdem", "queue", [0, 50, -5, 2.5]],
    ["Cache", "Menos chamadas repetidas", "cache", [0, -800, 0, 2]],
    ["Bulkhead", "Isola recursos por dependência", "server", [-15, 0, 0, 1.5]],
    ["Retry sem backoff", "Repete na hora, sem esperar", "bot", [30, 500, 0, 0]],
  ]),
  A("arq-observabilidade", "Monte a arquitetura: observabilidade", "Detectar e diagnosticar mais rápido.", "observabilidade", "Intermediário", "Os incidentes demoram a ser detectados e a causa leva horas para aparecer. Escolha as ferramentas certas.", [
    ["Tempo para detectar", " min", 45, 5, "max"],
    ["Tempo para achar a causa", " min", 90, 15, "max"],
    ["Alertas falsos", "%", 70, 20, "max"],
    ["Custo mensal", " mil R$", 3, 12, "max"],
  ], [
    ["Alertas baseados em SLO", "Alerta só o que machuca o usuário", "monitor", [-42, 0, -50, 2]],
    ["Logs estruturados", "JSON, com contexto", "doc", [0, -30, 0, 2]],
    ["Tracing distribuído", "O caminho de cada requisição", "gateway", [0, -50, 0, 3]],
    ["Correlation ID", "Une os logs entre serviços", "key", [0, -15, 0, 0.5]],
    ["Alerta para tudo", "Qualquer oscilação dispara", "bot", [-5, 0, 30, 1]],
    ["Painel com cem gráficos", "Muita informação", "doc", [0, 0, 0, 1]],
  ]),
  A("arq-governanca", "Monte a arquitetura: governança de APIs", "Menos quebras de contrato e mais clareza.", "governanca-de-apis", "Intermediário", "Os times quebram contratos em produção, os contratos não são revisados e nem se sabe quem é o dono de cada API.", [
    ["Breaking changes em produção", " por trimestre", 6, 1, "max"],
    ["Contratos sem revisão", "%", 80, 10, "max"],
    ["APIs sem dono", "%", 40, 0, "max"],
    ["Custo mensal", " mil R$", 2, 8, "max"],
  ], [
    ["Spectral no CI", "Lint automático do contrato", "doc", [-3, -30, 0, 0.5]],
    ["Design review obrigatória", "Outra pessoa revisa o contrato", "shield", [-1, -50, 0, 1.5]],
    ["Catálogo de APIs", "Cada API com dono e documentação", "doc", [0, 0, -40, 1]],
    ["Contract tests", "O código cumpre o contrato", "monitor", [-3, 0, 0, 1.5]],
    ["Comitê de aprovação de tudo", "Toda mudança passa por um comitê", "user", [0, -60, 0, 5]],
    ["Wiki manual", "Planilha atualizada à mão", "doc", [0, 0, -10, 0.5]],
  ]),

  /* ---------- Debug de log ---------- */
  L("log-bola-acesso", "Debug de log: acessos estranhos", "Um usuário lê pedidos em sequência.", "autorizacao-bola", "Intermediário", "O time de segurança pediu a revisão do log de acesso do endpoint de pedidos.", [
    "10:02:01 user=u-7 GET /pedidos/701 200 owner=u-7",
    "10:02:02 user=u-7 GET /pedidos/702 200 owner=u-9",
    "10:02:02 user=u-7 GET /pedidos/703 200 owner=u-4",
    "10:02:03 user=u-7 GET /pedidos/704 200 owner=u-9",
    "10:02:03 user=u-7 GET /pedidos/705 200 owner=u-1",
    "10:02:04 user=u-7 GET /pedidos/706 200 owner=u-2",
  ], "702 200 owner=u-9", "O que o log mostra?", [
    "A API não checa o dono do pedido (BOLA), e alguém enumera ids",
    "O cache está servindo dados antigos",
    "O token do usuário expirou",
    "É um pico normal de tráfego",
  ], "O usuário u-7 recebe 200 em pedidos de outros donos, em sequência. A API entrega o objeto sem conferir se ele pertence ao usuário, e o atacante só incrementa o id. Corrija com a checagem de dono em toda requisição."),
  L("log-ignora-retry-after", "Debug de log: o cliente que não espera", "A API responde 429, mas o tráfego não diminui.", "rate-limiting", "Intermediário", "O rate limit está ativo, mas o volume de chamadas de um cliente não cai.", [
    "14:00:00 cliente=c-5 GET /relatorios 200",
    "14:00:01 cliente=c-5 GET /relatorios 429 Retry-After: 30",
    "14:00:02 cliente=c-5 GET /relatorios 429 Retry-After: 29",
    "14:00:03 cliente=c-5 GET /relatorios 429 Retry-After: 28",
    "14:00:04 cliente=c-5 GET /relatorios 429 Retry-After: 27",
    "14:00:05 cliente=c-5 GET /relatorios 429 Retry-After: 26",
  ], "14:00:02 cliente", "Qual é o problema?", [
    "O cliente repete a chamada a cada segundo e ignora o Retry-After",
    "O limite está baixo demais para qualquer cliente",
    "O servidor está fora do ar",
    "O token do cliente foi revogado",
  ], "O servidor pediu 30 segundos de espera, e o cliente repete a cada segundo. É preciso corrigir o cliente para respeitar o Retry-After (com backoff e jitter) e, se continuar, bloquear o abuso no gateway."),
  L("log-cors-preflight", "Debug de log: o CORS que não funciona", "O navegador reclama de CORS, mas a API tem CORS configurado.", "zero-trust-e-validacao", "Intermediário", "O SPA recebe o erro de CORS no console. Estes são os logs do servidor.", [
    "09:30:01 OPTIONS /pedidos origin=https://app.exemplo.com 401",
    "09:30:01 middleware=auth falhou: header Authorization ausente",
    "09:30:05 OPTIONS /pedidos origin=https://app.exemplo.com 401",
    "09:30:05 middleware=auth falhou: header Authorization ausente",
    "09:30:09 GET /health 200",
  ], "09:30:01 OPTIONS", "Qual é a causa do erro de CORS?", [
    "O middleware de autenticação barra o preflight OPTIONS, que não leva token",
    "A origem não está na lista de CORS",
    "O certificado TLS expirou",
    "O servidor não aceita JSON",
  ], "O preflight é uma requisição OPTIONS sem Authorization. Se a autenticação roda antes do CORS, ele recebe 401, e o navegador bloqueia a chamada real. Responda ao preflight antes da autenticação."),
  L("log-consulta-lenta", "Debug de log: a consulta de 8 segundos", "A API demora quando muita gente filtra por e-mail.", "observabilidade", "Intermediário", "A latência p99 explodiu. Veja o log de consultas lentas do banco.", [
    "11:15:02 SELECT * FROM usuarios WHERE id = 42 duration=2ms",
    "11:15:03 SELECT * FROM pedidos WHERE usuario_id = 42 duration=6ms",
    "11:15:04 SELECT * FROM usuarios WHERE email = 'a@x.com' scan=full rows=4200000 duration=8200ms",
    "11:15:05 SELECT * FROM usuarios WHERE email = 'b@x.com' scan=full rows=4200000 duration=8150ms",
    "11:15:06 pool de conexões esgotado: 50/50 em uso",
  ], "email = 'a@x.com'", "Qual é a causa raiz?", [
    "Falta um índice na coluna email, e a consulta varre a tabela inteira",
    "O banco está sem espaço em disco",
    "A rede entre a API e o banco caiu",
    "O cache está ligado demais",
  ], "As consultas por id são rápidas. As por email fazem full scan em 4,2 milhões de linhas, ocupam as conexões e esgotam o pool. Um índice em email resolve a causa."),
  L("log-jwt-kid", "Debug de log: depois da troca de chave", "Após a rotação de chaves, alguns tokens são recusados.", "tokens-vinculados-e-oidc", "Avançado", "A rotação da chave de assinatura aconteceu às 08:00. Desde então, há um aumento de 401.", [
    "08:00:00 auth-server rotação: nova chave kid=k-2026-12 ativa",
    "08:00:30 api-1 jwt ok kid=k-2026-11",
    "08:01:10 api-1 jwt recusado: kid desconhecido kid=k-2026-12",
    "08:01:12 api-2 jwt recusado: kid desconhecido kid=k-2026-12",
    "08:01:15 api-1 JWKS em cache, próxima atualização em 55 min",
  ], "08:01:10 api-1", "O que aconteceu?", [
    "A nova chave passou a assinar antes de as APIs conhecerem a chave pública (cache do JWKS)",
    "A chave privada vazou",
    "Os tokens expiraram todos ao mesmo tempo",
    "O DNS do servidor de autorização falhou",
  ], "A rotação foi feita na ordem errada. O correto é publicar a nova chave no JWKS, esperar o cache expirar, e só então assinar com ela. As APIs também devem buscar o JWKS de novo ao ver um kid desconhecido."),
  L("log-cache-stampede", "Debug de log: o cache que expira junto", "Toda vez que uma chave expira, o banco sofre.", "cache", "Avançado", "Há picos periódicos de carga no banco, a cada 5 minutos.", [
    "12:00:00 cache set produto:7 ttl=300s",
    "12:04:59 cache hit produto:7",
    "12:05:00 cache expirou produto:7",
    "12:05:00 cache miss produto:7 (300 requisições simultâneas recomputando)",
    "12:05:01 banco CPU 97%, consultas na fila",
    "12:05:04 cache set produto:7 ttl=300s",
  ], "300 requisições simultâneas", "Qual é o problema?", [
    "Cache stampede: a chave expira e todas as requisições recalculam ao mesmo tempo",
    "O TTL é longo demais",
    "O cache está cheio",
    "O produto 7 foi apagado",
  ], "Ao expirar, 300 requisições passam pelo miss ao mesmo tempo e vão ao banco. Use lock ou coalescência de requisições, TTL com jitter e stale-while-revalidate."),
  L("log-ssrf-metadata", "Debug de log: saída para o endereço mágico", "Uma chamada de saída chama um IP estranho.", "abuso-de-fluxos-e-ssrf", "Avançado", "O firewall registrou as chamadas de saída do servidor de API.", [
    "16:20:01 egress GET https://api.parceiro.com/eventos 200",
    "16:20:05 egress GET https://cdn.exemplo.com/logo.png 200",
    "16:20:09 egress GET http://169.254.169.254/latest/meta-data/iam/security-credentials/ origem=POST /webhooks/testar 200",
    "16:20:10 egress POST https://coletor.atacante.net/ 200",
  ], "169.254.169.254", "O que está acontecendo?", [
    "Um SSRF leu as credenciais do serviço de metadata e as enviou ao atacante",
    "A API está buscando atualizações de rotina",
    "O balanceador faz health checks",
    "É um backup automático",
  ], "O endpoint de teste de webhook chamou o serviço de metadata da nuvem (169.254.169.254), leu as credenciais da role, e o servidor as enviou a um coletor externo. Valide destinos, bloqueie IPs internos e use IMDSv2."),
  L("log-pagamento-duplicado", "Debug de log: cobrança em dobro", "Um cliente reclama que foi cobrado duas vezes.", "timeouts-retries-idempotencia", "Intermediário", "O suporte abriu um chamado sobre uma cobrança duplicada. Este é o log do cliente c-9.", [
    "18:01:00 c-9 POST /pagamentos valor=100 Idempotency-Key=(ausente)",
    "18:01:03 gateway timeout 504 aguardando pagamentos",
    "18:01:03 pagamentos processou p-1 valor=100 cliente=c-9",
    "18:01:04 c-9 POST /pagamentos valor=100 (retry automático) Idempotency-Key=(ausente)",
    "18:01:05 pagamentos processou p-2 valor=100 cliente=c-9",
  ], "(retry automático)", "Qual foi a causa?", [
    "O retry de um POST sem Idempotency-Key criou uma segunda cobrança",
    "O banco duplicou a linha sozinho",
    "O cliente clicou duas vezes",
    "O gateway cobra duas vezes por padrão",
  ], "O primeiro pagamento deu timeout para o cliente, mas foi processado. O retry repetiu o POST sem chave de idempotência, e a API tratou como uma operação nova. Exija Idempotency-Key em operações de pagamento."),
];
