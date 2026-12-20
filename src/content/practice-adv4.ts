import type { PracticeItem } from "./types";
import { R, D } from "./practice-h";

export const ADV_4: PracticeItem[] = [
  /* ---------- Monte a requisição ---------- */
  R("req-webhook-assinado", "Monte a requisição: enviar um webhook", "Simule o emissor de um evento assinado.", "filas-e-eventos", "Avançado", "O receptor exige assinatura HMAC, timestamp recente e id de evento único.", "Entregar o evento com sucesso (204).", [
    { label: "Método", options: ["GET", "POST"] },
    { label: "Assinatura", options: ["(ausente)", "Calculada com o segredo errado", "HMAC do corpo com o segredo certo"] },
    { label: "Timestamp", options: ["De ontem", "Atual"] },
    { label: "Id do evento", options: ["Já entregue antes", "Novo e único"] },
  ], [1, 2, 1, 1], [
    [[[0, 0]], 405, "Webhooks chegam por POST."],
    [[[1, 0]], 401, "Sem assinatura, o receptor recusa o evento."],
    [[[1, 1]], 401, "A assinatura não confere com o corpo."],
    [[[2, 0]], 401, "O timestamp está fora da janela de tolerância: parece replay."],
    [[[3, 0]], 200, "Evento duplicado: o receptor responde 200 e o ignora, sem nova entrega."],
  ], [400, "Requisição inválida."], [204, "Evento aceito e enfileirado para processamento."]),
  R("req-idempotency", "Monte a requisição: cobrança idempotente", "Repetir sem cobrar duas vezes.", "timeouts-retries-idempotencia", "Avançado", "A API de cobranças exige uma chave de idempotência para POST.", "Criar a cobrança de forma segura para repetição (201).", [
    { label: "Método", options: ["PUT", "POST"] },
    { label: "Autenticação", options: ["Nenhuma", "Bearer válido"] },
    { label: "Idempotency-Key", options: ["(ausente)", "Gerada nova a cada tentativa", "Um UUID fixo por operação"] },
    { label: "Corpo", options: ["(vazio)", "JSON com valor e moeda"] },
  ], [1, 1, 2, 1], [
    [[[0, 0]], 405, "A criação é feita por POST."],
    [[[1, 0]], 401, "Falta o token."],
    [[[2, 0]], 400, "Sem Idempotency-Key, a API recusa a cobrança."],
    [[[2, 1]], 201, "Funciona, mas se o cliente repetir depois de um timeout, o valor é cobrado duas vezes."],
    [[[3, 0]], 422, "Falta o corpo da cobrança."],
  ], [400, "Requisição inválida."], [201, "Cobrança criada. Uma repetição com a mesma chave devolve a mesma resposta."]),
  R("req-graphql-seguro", "Monte a requisição: consulta GraphQL", "Respeite os limites do servidor.", "owasp-api-top-10", "Avançado", "O servidor limita a profundidade a 5 níveis, o custo a 1000 e exige persisted queries.", "Buscar os pedidos do usuário com sucesso (200).", [
    { label: "Método", options: ["GET", "POST"] },
    { label: "Autenticação", options: ["Nenhuma", "Bearer válido"] },
    { label: "Consulta", options: ["Texto livre com 12 níveis", "Texto livre com mil aliases", "Persisted query pelo id (hash)"] },
    { label: "Variáveis", options: ["(sem limite)", "first: 20"] },
  ], [1, 1, 2, 1], [
    [[[1, 0]], 401, "Falta o token."],
    [[[2, 0]], 400, "Profundidade acima do limite de 5."],
    [[[2, 1]], 400, "O custo da consulta passa de 1000."],
    [[[3, 0]], 400, "A lista precisa de um limite máximo (first)."],
    [[[0, 0]], 405, "Mutations e consultas usam POST neste servidor."],
  ], [400, "Consulta recusada."], [200, "Dados dos pedidos devolvidos, dentro dos limites."]),
  R("req-dpop", "Monte a requisição: token com DPoP", "Prove a posse da chave do token.", "tokens-vinculados-e-oidc", "Avançado", "A API só aceita tokens ligados a uma chave do cliente (DPoP).", "Chamar GET /pedidos com sucesso (200).", [
    { label: "Authorization", options: ["Bearer token", "DPoP token"] },
    { label: "Header DPoP", options: ["(ausente)", "Prova de outra URL", "Prova do método e da URL corretos"] },
    { label: "Assinatura da prova", options: ["Chave diferente da do token", "Chave ligada ao token"] },
    { label: "jti da prova", options: ["Já usado", "Único"] },
  ], [1, 2, 1, 1], [
    [[[0, 0]], 401, "O esquema Bearer não é aceito por esta API."],
    [[[1, 0]], 401, "Falta a prova de posse."],
    [[[1, 1]], 401, "A prova foi gerada para outra URL."],
    [[[2, 0]], 401, "A chave da prova não é a que o token declara."],
    [[[3, 0]], 401, "O jti já foi visto: replay da prova."],
  ], [400, "Requisição inválida."], [200, "Prova válida: a lista de pedidos é devolvida."]),
  R("req-cache-condicional", "Monte a requisição: revalidar um recurso", "Economize banda com um GET condicional.", "cache", "Avançado", "Você já tem o produto 7 em cache com o ETag \"v3\", e o recurso não mudou.", "Revalidar sem baixar o corpo de novo (304).", [
    { label: "Método", options: ["POST", "GET"] },
    { label: "Header condicional", options: ["(nenhum)", "If-Match: \"v3\"", "If-None-Match: \"v3\"", "If-None-Match: \"v1\""] },
    { label: "Autenticação", options: ["Nenhuma", "Bearer válido"] },
  ], [1, 2, 1], [
    [[[0, 0]], 405, "Revalidar é uma leitura: GET."],
    [[[2, 0]], 401, "Falta o token."],
    [[[1, 0]], 200, "Sem o header condicional, o corpo inteiro é devolvido."],
    [[[1, 1]], 200, "If-Match é para escritas. Em um GET, não gera um 304."],
    [[[1, 3]], 200, "O ETag enviado é antigo, e o servidor devolve o corpo completo."],
  ], [400, "Requisição inválida."], [304, "Not Modified: o cache continua válido, sem corpo novo."]),
  R("req-token-exchange", "Monte a requisição: token exchange", "Troque o token do usuário por um para outra API.", "tokens-vinculados-e-oidc", "Avançado", "A API de pedidos precisa de um token com a audiência da API de faturas, em nome do usuário.", "Obter o novo token (200).", [
    { label: "grant_type", options: ["client_credentials", "urn:ietf:params:oauth:grant-type:token-exchange"] },
    { label: "subject_token", options: ["(ausente)", "Token do usuário, já expirado", "Token válido do usuário"] },
    { label: "audience", options: ["(qualquer)", "api-faturas"] },
    { label: "Autenticação do cliente", options: ["Nenhuma", "Credenciais do serviço de pedidos"] },
  ], [1, 2, 1, 1], [
    [[[0, 0]], 400, "Este fluxo não carrega a identidade do usuário. É preciso o grant de troca."],
    [[[1, 0]], 400, "Falta o token do usuário (subject_token)."],
    [[[1, 1]], 401, "O token do usuário expirou."],
    [[[2, 0]], 400, "Indique a audiência desejada."],
    [[[3, 0]], 401, "O servidor exige a autenticação do serviço que pede a troca."],
  ], [400, "Pedido de troca inválido."], [200, "Token emitido para a audiência api-faturas, com o usuário preservado."]),
  R("req-cursor", "Monte a requisição: paginar com cursor", "Percorra uma lista longa sem repetir itens.", "colecoes-filtros-paginacao", "Avançado", "A API de eventos devolve next_cursor. A primeira página já foi lida.", "Pedir a página seguinte (200).", [
    { label: "Método", options: ["POST", "GET"] },
    { label: "Autenticação", options: ["Nenhuma", "Bearer válido"] },
    { label: "Cursor", options: ["(nenhum)", "O next_cursor recebido", "Um número de página inventado"] },
    { label: "limit", options: ["0", "50", "5000"] },
  ], [1, 1, 1, 1], [
    [[[0, 0]], 405, "Listar usa GET."],
    [[[1, 0]], 401, "Falta o token."],
    [[[2, 0]], 200, "Funciona, mas devolve a primeira página de novo."],
    [[[2, 2]], 400, "Cursor inválido: ele é opaco e vem da API."],
    [[[3, 0]], 400, "O limite precisa ser positivo."],
    [[[3, 2]], 400, "O máximo permitido é 100."],
  ], [400, "Parâmetros inválidos."], [200, "Os 50 itens seguintes e um novo next_cursor."]),
  R("req-sse", "Monte a requisição: abrir um fluxo SSE", "Receba eventos sem consultar a API.", "filas-e-eventos", "Avançado", "O painel precisa receber atualizações do servidor, retomando de onde parou.", "Abrir o fluxo de eventos (200 text/event-stream).", [
    { label: "Método", options: ["POST", "GET"] },
    { label: "Accept", options: ["application/json", "text/event-stream"] },
    { label: "Autenticação", options: ["Nenhuma", "Bearer válido"] },
    { label: "Last-Event-ID", options: ["(nenhum)", "Último id recebido"] },
  ], [1, 1, 1, 1], [
    [[[0, 0]], 405, "O fluxo é aberto com GET."],
    [[[1, 0]], 406, "Peça text/event-stream."],
    [[[2, 0]], 401, "Falta o token."],
    [[[3, 0]], 200, "O fluxo abre, mas reenvia tudo desde o início, sem retomar."],
  ], [400, "Requisição inválida."], [200, "Fluxo aberto, retomando depois do último evento recebido."]),
  R("req-ratelimit-retry", "Monte a requisição: respeitar o 429", "Tente de novo do jeito certo.", "rate-limiting", "Avançado", "A API respondeu 429 com Retry-After: 30 e X-RateLimit-Remaining: 0.", "Repetir a chamada com sucesso (200).", [
    { label: "Quando tentar de novo", options: ["Imediatamente", "Depois de 5 segundos", "Depois de 30 segundos, com jitter"] },
    { label: "Quantas chamadas em paralelo", options: ["200 (para recuperar o atraso)", "1"] },
    { label: "Idempotency-Key (POST)", options: ["Nova a cada tentativa", "A mesma da primeira tentativa"] },
  ], [2, 1, 1], [
    [[[0, 0]], 429, "Ainda não passou o tempo de espera."],
    [[[0, 1]], 429, "O Retry-After manda esperar 30 s."],
    [[[1, 0]], 429, "Rajada paralela estoura o limite de novo."],
    [[[2, 0]], 409, "Uma chave nova cria uma segunda operação, com risco de duplicar."],
  ], [429, "Muitas requisições."], [200, "A chamada passa, e a operação não se duplica."]),
  R("req-mtls-servico", "Monte a requisição: chamada entre serviços", "Autentique o serviço no mesmo mundo do mTLS.", "zero-trust-e-validacao", "Avançado", "O serviço de faturas só aceita chamadas com mTLS do serviço de pedidos.", "Chamar GET /faturas/9 com sucesso (200).", [
    { label: "Transporte", options: ["HTTP simples", "TLS sem certificado de cliente", "mTLS com o certificado do serviço de pedidos", "mTLS com o certificado de outro serviço"] },
    { label: "Token do usuário", options: ["(ausente)", "Repassado, com a audiência certa"] },
    { label: "Fatura pedida", options: ["De outro tenant", "Do tenant do usuário"] },
  ], [2, 1, 1], [
    [[[0, 0]], 421, "A conexão sem criptografia é recusada."],
    [[[0, 1]], 403, "Sem certificado de cliente, o mesh não identifica o chamador."],
    [[[0, 3]], 403, "O certificado é válido, mas a política não permite este serviço."],
    [[[1, 0]], 401, "Falta o contexto do usuário."],
    [[[2, 0]], 404, "O tenant do usuário não enxerga essa fatura."],
  ], [400, "Requisição inválida."], [200, "Fatura devolvida: serviço e usuário autorizados."]),

  /* ---------- Duelo ---------- */
  D("duelo-webhooks", "Atacante x defensor: webhooks", "Quatro ataques ao seu endpoint de eventos.", "filas-e-eventos", "Avançado", "Você recebe webhooks de um provedor de pagamentos.", [
    ["O atacante envia um evento falso dizendo que um pedido foi pago.", "Verificar a assinatura HMAC com o segredo compartilhado", "Sem o segredo, o atacante não gera uma assinatura válida.", [["Conferir só o IP de origem", "IPs podem ser forjados ou compartilhados."], ["Aceitar se o JSON for válido", "Qualquer um escreve JSON válido."], ["Esconder a URL do endpoint", "Segurança por obscuridade."]]],
    ["Ele captura um evento verdadeiro e o reenvia todos os dias.", "Conferir o timestamp e o id do evento", "Eventos antigos e repetidos são recusados.", [["Confiar na assinatura, que é válida", "A assinatura do evento antigo continua válida."], ["Dobrar o tamanho do segredo", "Não impede o replay."], ["Aumentar o timeout", "Não tem relação."]]],
    ["Um evento legítimo é entregue duas vezes por falha de rede.", "Ser idempotente pelo id do evento", "A segunda entrega não repete o efeito.", [["Processar de novo, o saldo se acerta", "Duplica créditos."], ["Desligar os retries do emissor", "Os eventos se perdem."], ["Ignorar todos os eventos repetidos sem registrar", "Sem registro, não há como detectar."]]],
    ["O atacante cadastra um webhook do seu cliente apontando para http://169.254.169.254/.", "Validar o destino e bloquear endereços internos e de metadados", "Evita o SSRF a partir do seu emissor.", [["Aceitar qualquer URL https", "O endereço de metadados também pode ser alcançado."], ["Seguir os redirecionamentos", "Redirecionamentos levam ao destino interno."], ["Permitir só portas altas", "Não protege a rede interna."]]],
  ]),
  D("duelo-graphql", "Atacante x defensor: GraphQL", "Quatro abusos de um endpoint único.", "owasp-api-top-10", "Avançado", "Sua API GraphQL é pública, com login e dados de clientes.", [
    ["O atacante envia uma consulta com 60 níveis de profundidade.", "Limitar a profundidade e o custo das consultas", "Consultas caras são recusadas antes de executar.", [["Aumentar o servidor", "Só adia a queda."], ["Cachear a resposta", "Ela nem chega a ser calculada."], ["Desligar o HTTPS", "Não ajuda."]]],
    ["Ele envia mil aliases de login em uma só requisição para testar senhas.", "Limitar por operação, e não só por requisição, e bloquear aliases em excesso", "O limite passa a contar cada tentativa.", [["Limitar apenas o número de requisições", "Mil tentativas valem como uma."], ["Pedir CAPTCHA em todas as consultas", "Não se aplica a APIs."], ["Trocar o nome do campo", "Obscuridade."]]],
    ["Ele consulta o campo cpf de usuários que não são dele.", "Autorizar por campo e por objeto no resolver", "A permissão é checada onde o dado é lido.", [["Proteger só a rota /graphql", "Todas as consultas passam por ela."], ["Esconder o campo na documentação", "O servidor continua a responder."], ["Confiar no cliente", "O cliente é o atacante."]]],
    ["Ele usa a introspecção para mapear o schema todo e achar mutations internas.", "Desligar a introspecção em produção e remover as operações internas do schema público", "Reduz a descoberta, e o schema público só traz o necessário.", [["Deixar a introspecção ligada, pois o schema não é segredo", "Facilita a descoberta de pontos fracos."], ["Renomear as mutations", "Ainda aparecem."], ["Bloquear a palavra __schema no cliente", "O atacante não usa o seu cliente."]]],
  ]),
  D("duelo-saga-mensageria", "Atacante x defensor: mensageria", "Falhas e abusos em um fluxo de eventos.", "filas-e-eventos", "Avançado", "Pedidos, pagamentos e estoque conversam por eventos.", [
    ["Um consumidor recebe o mesmo evento de pagamento duas vezes.", "Registrar o id do evento e processar uma vez só", "O consumidor idempotente ignora a repetição.", [["Processar todos os eventos que chegarem", "Duplica a cobrança."], ["Confirmar o evento antes de processar", "Perde eventos em falhas."], ["Aumentar a fila", "Não muda nada."]]],
    ["Uma mensagem com um formato inválido trava a fila para todos.", "Enviar para uma dead letter queue depois de algumas tentativas", "A fila segue, e a mensagem é analisada à parte.", [["Repetir para sempre", "Bloqueia o resto."], ["Apagar sem registro", "Perde o rastro."], ["Parar o consumidor", "Interrompe o serviço."]]],
    ["Um serviço grava o pedido, cai e nunca publica o evento.", "Usar o padrão outbox na mesma transação", "A publicação é garantida pelo registro no banco.", [["Publicar e depois gravar", "Pode publicar sem gravar."], ["Confiar que o serviço não cai", "Todo serviço cai."], ["Gravar em dois bancos, sem transação", "Mesma inconsistência."]]],
    ["O estoque falha depois de o pagamento ter sido cobrado.", "Executar a compensação: estornar o pagamento", "A saga desfaz o passo já concluído.", [["Ignorar, o estoque se resolve sozinho", "O cliente fica cobrado sem produto."], ["Cobrar de novo", "Piora o problema."], ["Cancelar só o log", "Não muda o estado real."]]],
  ]),
  D("duelo-multitenant", "Atacante x defensor: multi-tenancy", "Ataques entre clientes da mesma plataforma.", "autorizacao-bola", "Avançado", "Uma API SaaS atende centenas de clientes (tenants).", [
    ["Um usuário troca o parâmetro tenant_id da requisição para o de outro cliente.", "Tirar o tenant do token, e não do cliente", "O tenant vem de uma fonte confiável.", [["Validar o formato do id", "O id de outro tenant tem o formato correto."], ["Esconder o parâmetro na documentação", "O atacante descobre."], ["Usar ids sequenciais", "Facilita a adivinhação."]]],
    ["Uma consulta esquece o filtro por tenant em um relatório novo.", "Aplicar row-level security no banco", "O banco filtra as linhas mesmo que o código esqueça.", [["Revisar o código no próximo trimestre", "Há uma janela de vazamento."], ["Confiar nos desenvolvedores", "Humanos esquecem."], ["Logar as consultas", "Detecta tarde demais."]]],
    ["Um tenant dispara jobs pesados e o serviço fica lento para todos.", "Cotas e filas separadas por tenant", "Um cliente barulhento não derruba os demais.", [["Dar mais CPU a todos", "Só adia."], ["Remover os limites", "Piora."], ["Bloquear o tenant sem avisar", "Não resolve a causa."]]],
    ["Um backup com dados de todos os clientes vaza.", "Criptografar com chaves separadas por tenant", "Uma chave comprometida só expõe um cliente.", [["Usar uma chave para tudo", "O vazamento expõe todos."], ["Guardar o backup sem criptografia, em um bucket privado", "Uma falha de configuração expõe tudo."], ["Apagar os backups", "Perde a recuperação."]]],
  ]),
  D("duelo-cache-http", "Atacante x defensor: cache", "Quatro ataques a CDNs e caches compartilhados.", "cache", "Avançado", "Sua API fica atrás de uma CDN.", [
    ["O atacante manipula um header que não entra na chave de cache e a CDN guarda a resposta adulterada.", "Incluir só headers conhecidos na chave e normalizar os não usados", "A resposta envenenada não é reaproveitada.", [["Aumentar o TTL", "Prolonga o envenenamento."], ["Ignorar todos os headers", "A resposta pode precisar de alguns."], ["Desligar o HTTPS", "Não ajuda."]]],
    ["Um usuário vê o perfil de outro, porque a CDN guardou uma resposta pessoal.", "Marcar respostas pessoais com Cache-Control: private ou no-store", "Caches compartilhados não guardam o dado.", [["Aumentar o TTL", "Piora."], ["Cachear por URL apenas", "Mistura usuários."], ["Remover a autenticação", "Pior ainda."]]],
    ["Uma resposta de erro 500 fica guardada por uma hora.", "Não cachear erros, ou cachear por um tempo muito curto", "O erro some assim que a origem se recupera.", [["Cachear todos os status por igual", "Prolonga a falha."], ["Desligar o monitoramento", "Não ajuda."], ["Reiniciar a CDN a cada hora", "Gambiarra."]]],
    ["Uma enxurrada de requisições para uma URL que acabou de expirar derruba a origem.", "Coalescer as requisições e usar stale-while-revalidate", "Só uma busca chega à origem, e os demais recebem o dado velho.", [["Remover o cache", "Todas as requisições chegam à origem."], ["Expirar todas as URLs ao mesmo tempo", "Piora o problema."], ["Aumentar o limite de conexões", "Só adia."]]],
  ]),
  D("duelo-identidade-servicos", "Atacante x defensor: entre serviços", "Quatro ataques ao tráfego leste-oeste.", "zero-trust-e-validacao", "Avançado", "Dezenas de microsserviços se chamam dentro de um cluster.", [
    ["O atacante entra em um pod e chama o serviço de pagamentos diretamente.", "mTLS e uma política que só permita os chamadores esperados", "O atacante não tem a identidade nem a permissão.", [["Confiar que a rede interna é segura", "É a premissa que falhou."], ["Esconder o IP interno", "Obscuridade."], ["Usar HTTP simples e uma senha fixa", "A senha vaza."]]],
    ["Ele captura o tráfego interno para ler tokens.", "Criptografar o tráfego interno com mTLS", "Sem o canal, o atacante não lê nada.", [["Confiar que ninguém escuta", "Um pod comprometido escuta."], ["Usar tokens grandes", "Continuam legíveis."], ["Trocar a porta", "Obscuridade."]]],
    ["Um certificado de serviço vaza e o atacante o usa por meses.", "Certificados de vida curta com rotação automática", "O certificado roubado expira logo.", [["Certificados válidos por dez anos", "Janela enorme."], ["Revogar manualmente de vez em quando", "Lento e esquecido."], ["Colocar o certificado no código", "Piora o vazamento."]]],
    ["Um serviço pouco importante é comprometido e tenta chamar o de contas bancárias.", "Autorização por serviço, com a lista de quem pode chamar quem", "O pivô lateral é barrado.", [["Todo serviço chama todos", "Facilita o movimento lateral."], ["Autorização só no gateway de borda", "Não cobre o tráfego interno."], ["Confiar nos nomes de host", "Nomes são forjáveis."]]],
  ]),
  D("duelo-resiliencia", "Atacante x defensor: caos e sobrecarga", "Quatro falhas de dependências.", "aws-resiliencia", "Avançado", "Seu serviço depende de três APIs externas.", [
    ["Uma dependência passa a responder em 30 segundos.", "Timeout curto e circuit breaker", "A chamada falha rápido e o serviço é preservado.", [["Aumentar o timeout para 60 s", "As threads se acumulam."], ["Mais retries imediatos", "Aumenta a carga."], ["Ignorar o problema", "A fila cresce."]]],
    ["Todos os clientes tentam de novo ao mesmo tempo depois de uma queda curta.", "Backoff exponencial com jitter", "As tentativas se espalham no tempo.", [["Retry imediato e fixo", "Gera ondas sincronizadas."], ["Retry infinito", "Piora a sobrecarga."], ["Desligar o cache", "Aumenta a carga."]]],
    ["Um relatório pesado esgota o pool e o checkout para.", "Bulkhead: pools separados por função", "A falha do relatório fica isolada.", [["Um pool único para tudo", "A falha se espalha."], ["Mais memória", "Não isola."], ["Remover os limites", "Piora."]]],
    ["O tráfego é cinco vezes a capacidade, e todas as requisições ficam lentas.", "Load shedding: recusar o excedente menos importante com 503", "O serviço atende bem parte do tráfego, em vez de mal a todo.", [["Aceitar tudo e esperar", "Todos falham por timeout."], ["Reiniciar o serviço", "Perde as requisições em andamento."], ["Dobrar os retries do cliente", "Amplifica."]]],
  ]),
  D("duelo-contrato-mudancas", "Atacante x defensor: evolução da API", "Quatro riscos de mudar uma API em uso.", "versionamento-e-checklist", "Avançado", "Sua API tem dezenas de consumidores, internos e parceiros.", [
    ["Um time renomeia um campo em produção sem avisar.", "Manter os dois campos e depreciar o antigo com prazo", "Os clientes migram sem quebrar.", [["Renomear direto, o Git guarda o histórico", "Os clientes quebram."], ["Avisar por e-mail depois do deploy", "O dano já aconteceu."], ["Criar um novo domínio", "Exagero."]]],
    ["Um novo valor aparece em um enum e um cliente antigo falha.", "Exigir que os clientes tolerem valores desconhecidos e documentar isso", "A evolução do enum deixa de ser uma quebra.", [["Nunca mudar nenhum enum", "Congela a API."], ["Culpar o cliente", "Não resolve."], ["Remover o valor de volta", "Perde a funcionalidade."]]],
    ["Uma mudança do provedor quebra um consumidor que usava um campo pouco conhecido.", "Teste de contrato dirigido pelo consumidor no CI", "A quebra aparece antes do deploy.", [["Testar só o provedor", "Não vê o uso real."], ["Esperar os chamados", "Detecta tarde."], ["Documentar melhor", "Não detecta quebras."]]],
    ["A v1 deveria ter sido aposentada e ainda recebe tráfego de clientes desconhecidos.", "Medir o uso, avisar diretamente, enviar Sunset e desligar na data", "A aposentadoria é concluída sem surpresa.", [["Desligar sem aviso", "Quebra clientes ocultos."], ["Manter para sempre", "Cria um zumbi."], ["Pedir que descubram sozinhos", "Ninguém lê."]]],
  ]),
  D("duelo-observabilidade", "Atacante x defensor: sinais e ruído", "Quatro armadilhas de monitoramento.", "observabilidade", "Avançado", "Seu time acompanha métricas, logs e traces.", [
    ["O painel mostra a média de latência em 90 ms, mas os clientes reclamam.", "Acompanhar percentis (p95 e p99)", "A cauda aparece nos percentis.", [["Confiar na média", "Esconde a cauda."], ["Reduzir a coleta", "Piora a visibilidade."], ["Desligar o painel", "Piora."]]],
    ["Uma métrica com o id do usuário como rótulo estoura o custo.", "Evitar rótulos de alta cardinalidade", "O custo volta ao normal.", [["Guardar todos os rótulos", "Aumenta o custo."], ["Aumentar o banco de métricas", "Só adia."], ["Remover a métrica", "Perde o sinal útil."]]],
    ["O alerta dispara 200 vezes por noite e ninguém olha mais.", "Alertar sobre sintomas e burn rate do SLO, com poucos alertas acionáveis", "Cada alerta merece uma ação.", [["Mais alertas por causa de infraestrutura", "Aumenta o ruído."], ["Silenciar tudo", "Perde incidentes."], ["Alertar por CPU de cada máquina", "Gera ruído sem relação com o usuário."]]],
    ["Uma requisição passa por 8 serviços e ninguém sabe onde ela demora.", "Tracing distribuído, com propagação do contexto", "Os spans mostram onde o tempo foi gasto.", [["Ler os logs de cada serviço, um por um", "Lento e incompleto."], ["Aumentar os timeouts", "Esconde o problema."], ["Reiniciar os serviços", "Não resolve."]]],
  ]),
  D("duelo-ratelimit-evasao", "Atacante x defensor: evasão de limites", "Quatro formas de driblar um rate limiting.", "rate-limiting", "Avançado", "Sua API limita as chamadas e o atacante tenta passar.", [
    ["O atacante troca de IP a cada requisição para escapar de um limite por IP.", "Limitar também por chave de API e identidade autenticada", "O limite acompanha o cliente, e não o IP.", [["Só aumentar o limite por IP", "O atacante passa do mesmo jeito."], ["Bloquear países inteiros", "Afeta usuários legítimos e não resolve."], ["Esconder o endpoint", "Obscuridade."]]],
    ["Ele manda todas as chamadas no segundo exato em que a janela fixa reinicia.", "Usar janela deslizante ou token bucket", "Evita o dobro do limite na virada da janela.", [["Manter a janela fixa", "O problema continua."], ["Remover o limite", "Piora."], ["Janela de uma hora", "A virada ainda permite uma rajada."]]],
    ["Ele distribui as chamadas entre 20 instâncias, e cada uma conta só o seu pedaço.", "Usar um contador compartilhado, por exemplo no Redis, de forma atômica", "O limite vale para a soma de todas as instâncias.", [["Contar na memória de cada instância", "O limite real vira 20 vezes maior."], ["Ler e escrever o contador em dois passos", "Há condição de corrida."], ["Contar só no cliente", "O cliente é o atacante."]]],
    ["Ele dispara mil aliases GraphQL em uma única requisição.", "Contar o custo por operação, e não só por requisição", "Cada operação consome da cota.", [["Contar uma requisição como uma unidade", "Mil operações valem uma."], ["Permitir aliases sem limite", "É a brecha."], ["Responder mais devagar", "Não reduz o abuso."]]],
  ]),
];
