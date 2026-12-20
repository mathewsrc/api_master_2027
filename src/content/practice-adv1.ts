import type { PracticeItem } from "./types";
import { C, M } from "./practice-h";

export const ADV_1: PracticeItem[] = [
  /* ---------- Cartas ---------- */
  C("cartas-graphql", "Baralho: GraphQL e segurança", "Os riscos específicos de uma API com um único endpoint.", "owasp-api-top-10", "Avançado", [
    ["Profundidade da consulta", "Um limite de níveis evita consultas aninhadas que derrubam o servidor."],
    ["Complexidade (custo)", "Cada campo recebe um custo e a consulta é recusada acima de um teto."],
    ["Introspecção", "Mostra o schema inteiro. Em produção pública, costuma ser desligada."],
    ["Batching e aliases", "Permitem muitas operações em uma requisição e furam o rate limiting por requisição."],
    ["Persisted queries", "Só consultas aprovadas e conhecidas pelo servidor são executadas."],
    ["N+1 no resolver", "Um resolver por item gera uma consulta ao banco por item. Use dataloader."],
    ["Autorização por campo", "Cada resolver precisa checar a permissão, e não só a rota /graphql."],
  ]),
  C("cartas-grpc", "Baralho: gRPC e HTTP/2", "Streaming, deadlines e o que muda no gateway.", "ciclo-da-requisicao", "Avançado", [
    ["Protobuf", "Formato binário com schema, menor e mais rápido que JSON."],
    ["Deadline", "O prazo total da chamada, que se propaga para todos os serviços da cadeia."],
    ["Server streaming", "Uma requisição, várias respostas ao longo do tempo."],
    ["Multiplexação", "Várias chamadas em paralelo na mesma conexão HTTP/2."],
    ["Status gRPC", "Códigos próprios, como UNAVAILABLE e DEADLINE_EXCEEDED, no lugar dos 4xx e 5xx."],
    ["Balanceamento por chamada", "Conexões longas pedem balanceamento por requisição, e não por conexão."],
    ["Reflection", "Expõe o schema do serviço. Útil em desenvolvimento, arriscado em produção."],
  ]),
  C("cartas-webhooks", "Baralho: webhooks confiáveis", "Quem envia e quem recebe precisam fazer a sua parte.", "filas-e-eventos", "Avançado", [
    ["Assinatura HMAC", "O emissor assina o corpo com um segredo, e o receptor confere antes de processar."],
    ["Timestamp na assinatura", "Evita o replay de um evento antigo capturado por um atacante."],
    ["Resposta rápida", "O receptor devolve 2xx logo e processa em segundo plano."],
    ["Retry com backoff", "O emissor repete entregas que falharam, com espera crescente."],
    ["Idempotência no receptor", "O mesmo evento pode chegar duas vezes, e o resultado tem de ser igual."],
    ["Dead letter", "Fila para eventos que falharam muitas vezes e precisam de análise."],
    ["Rotação de segredo", "Aceitar dois segredos por um tempo permite trocar sem perder eventos."],
  ]),
  C("cartas-mensageria", "Baralho: padrões de mensageria", "Consistência entre serviços sem transação distribuída.", "filas-e-eventos", "Avançado", [
    ["Outbox", "Grava o evento na mesma transação do dado e o publica depois."],
    ["Saga", "Sequência de passos locais, com compensações se um deles falhar."],
    ["Compensação", "Ação que desfaz o efeito de um passo já concluído."],
    ["At-least-once", "Entrega garantida, mas com possibilidade de duplicatas."],
    ["Chave de partição", "Mantém a ordem dos eventos de uma mesma entidade."],
    ["Dead letter queue", "Guarda mensagens que não puderam ser processadas."],
    ["CQRS", "Separa o modelo de escrita do modelo de leitura."],
    ["Event sourcing", "O estado é a soma dos eventos, e não uma linha atualizada."],
  ]),
  C("cartas-mtls", "Baralho: mTLS e service mesh", "Identidade entre serviços, sem confiar na rede.", "zero-trust-e-validacao", "Avançado", [
    ["mTLS", "Cliente e servidor apresentam certificados, e os dois se autenticam."],
    ["SPIFFE ID", "Identidade padronizada de uma carga de trabalho."],
    ["Sidecar", "Proxy ao lado do serviço que cuida de TLS, retries e métricas."],
    ["Rotação automática", "Certificados de vida curta, renovados sem intervenção humana."],
    ["AuthorizationPolicy", "Regra que diz qual serviço pode chamar qual."],
    ["East-west", "O tráfego entre serviços internos, que também precisa de controle."],
    ["Certificate pinning", "O cliente só aceita um certificado ou chave específicos."],
  ]),
  C("cartas-http-cache", "Baralho: cache HTTP avançado", "Os headers que tornam o cache correto.", "cache", "Avançado", [
    ["ETag", "Identificador da versão do recurso, usado para validação."],
    ["If-None-Match", "O cliente pergunta se o recurso mudou. Se não mudou, vem 304."],
    ["If-Match", "A escrita só vale se a versão ainda for a esperada (concorrência otimista)."],
    ["Vary", "Diz por quais headers a resposta varia, como Accept-Language."],
    ["stale-while-revalidate", "Serve o dado velho enquanto busca um novo em segundo plano."],
    ["Cache-Control: private", "Só o cache do navegador pode guardar, e não os compartilhados."],
    ["s-maxage", "TTL para caches compartilhados, como CDN."],
    ["Cache poisoning", "Ataque que faz o cache guardar uma resposta maliciosa para todos."],
  ]),
  C("cartas-limite-taxa", "Baralho: algoritmos de rate limiting", "Como cada algoritmo trata rajadas.", "rate-limiting", "Avançado", [
    ["Token bucket", "Acumula fichas até um teto e permite rajadas curtas."],
    ["Leaky bucket", "Processa em ritmo constante e suaviza a saída."],
    ["Fixed window", "Conta por janela fixa. Permite o dobro do limite na virada."],
    ["Sliding window", "Janela móvel, sem o problema da virada, mas custa mais memória."],
    ["Contador distribuído", "Estado compartilhado, geralmente em Redis, entre as instâncias."],
    ["Limite por chave", "Cada cliente tem a sua cota, e um vizinho barulhento não afeta os outros."],
    ["Retry-After", "Header que diz quando tentar de novo depois de um 429."],
  ]),
  C("cartas-multitenant", "Baralho: multi-tenancy", "Isolar clientes dentro de uma mesma plataforma.", "autorizacao-bola", "Avançado", [
    ["Tenant", "Um cliente (organização) da plataforma, com os seus dados isolados."],
    ["Tenant id no token", "A identidade do tenant vem de um claim confiável, e não de um parâmetro."],
    ["Row-level security", "O banco só devolve as linhas do tenant da sessão."],
    ["Noisy neighbor", "Um tenant que consome recursos demais e prejudica os outros."],
    ["Cota por tenant", "Limites próprios de requisições, armazenamento e jobs."],
    ["Chaves por tenant", "Criptografia com chaves separadas limita o vazamento."],
    ["Isolamento em silo", "Banco ou stack por tenant: isola mais, custa mais."],
  ]),
  C("cartas-observabilidade-avancada", "Baralho: SLO e tracing", "Medir confiabilidade com números.", "observabilidade", "Avançado", [
    ["SLI", "Indicador medido, como a proporção de requisições com sucesso."],
    ["SLO", "Meta para o SLI, como 99,9% em 30 dias."],
    ["Error budget", "A parcela de falhas permitida pela meta."],
    ["Burn rate", "A velocidade com que o error budget está sendo gasto."],
    ["Trace", "O caminho de uma requisição por todos os serviços."],
    ["Span", "Uma etapa dentro do trace, com início e duração."],
    ["Propagação de contexto", "O trace id viaja nos headers de uma chamada para a outra."],
    ["Cardinalidade", "Muitos valores diferentes em um rótulo explodem o custo das métricas."],
  ]),
  C("cartas-tokens-avancados", "Baralho: DPoP e token exchange", "Tokens ligados a quem os usa.", "tokens-vinculados-e-oidc", "Avançado", [
    ["DPoP", "O cliente prova que possui uma chave a cada requisição, e o token fica ligado a ela."],
    ["Token exchange", "Troca um token por outro, com outra audiência ou escopo."],
    ["On-behalf-of", "Um serviço age em nome do usuário ao chamar outra API."],
    ["Token de curta duração", "Reduz a janela de uso de um token roubado."],
    ["Introspecção", "A API pergunta ao servidor de autorização se o token é válido."],
    ["Revogação", "Invalida um token antes do fim da sua vida."],
    ["JWKS", "Conjunto público de chaves usado para verificar assinaturas."],
  ]),

  /* ---------- Ligue os pares ---------- */
  M("pares-graphql-defesas", "Pares: ataques e defesas em GraphQL", "Cada ataque tem a sua defesa natural.", "owasp-api-top-10", "Avançado", [
    ["Consulta aninhada em 40 níveis", "Limite de profundidade"], ["Mil aliases na mesma requisição", "Limite de custo e de aliases"], ["Descoberta do schema inteiro", "Desligar a introspecção"], ["Consultas arbitrárias de um cliente público", "Persisted queries"], ["Leitura de campo sem permissão", "Autorização por resolver"], ["Mil consultas ao banco por lista", "Dataloader"],
  ]),
  M("pares-status-grpc", "Pares: HTTP e gRPC", "Equivalências e diferenças entre os dois mundos.", "ciclo-da-requisicao", "Avançado", [
    ["404 Not Found", "NOT_FOUND"], ["401 Unauthorized", "UNAUTHENTICATED"], ["403 Forbidden", "PERMISSION_DENIED"], ["429 Too Many Requests", "RESOURCE_EXHAUSTED"], ["503 Service Unavailable", "UNAVAILABLE"], ["504 Gateway Timeout", "DEADLINE_EXCEEDED"],
  ]),
  M("pares-webhook-risco", "Pares: riscos de webhook", "O risco e a defesa do lado receptor.", "filas-e-eventos", "Avançado", [
    ["Alguém envia eventos falsos ao seu endpoint", "Verificar a assinatura HMAC"], ["Um atacante reenvia um evento antigo", "Conferir o timestamp"], ["O mesmo evento chega duas vezes", "Idempotência pelo id do evento"], ["O processamento demora e o emissor desiste", "Responder 2xx e processar depois"], ["O segredo vazou", "Rotacionar com período de dois segredos"], ["O endpoint do cliente aponta para a rede interna", "Bloquear destinos internos (SSRF)"],
  ]),
  M("pares-padroes-mensageria", "Pares: problema e padrão", "O padrão que resolve cada dor de sistemas assíncronos.", "filas-e-eventos", "Avançado", [
    ["Gravar no banco e publicar sem perder o evento", "Outbox"], ["Operação em vários serviços sem transação global", "Saga"], ["Consumidor recebendo duplicatas", "Consumidor idempotente"], ["Mensagem que falha sempre", "Dead letter queue"], ["Ordem por pedido", "Chave de partição"], ["Leituras pesadas e escritas simples", "CQRS"],
  ]),
  M("pares-headers-cache", "Pares: header e efeito", "O que cada header de cache faz.", "cache", "Avançado", [
    ["ETag", "Identifica a versão"], ["If-None-Match", "Valida e permite 304"], ["If-Match", "Evita sobrescrever uma versão nova"], ["Vary", "Separa as respostas por header"], ["s-maxage", "TTL para CDN"], ["no-store", "Proíbe guardar a resposta"], ["stale-while-revalidate", "Serve o velho e atualiza"],
  ]),
  M("pares-algoritmo-limite", "Pares: algoritmo e comportamento", "Escolha o algoritmo para cada necessidade.", "rate-limiting", "Avançado", [
    ["Permitir rajadas curtas", "Token bucket"], ["Saída em ritmo constante", "Leaky bucket"], ["Contagem simples e barata", "Fixed window"], ["Evitar o dobro do limite na virada", "Sliding window"], ["Mesmo limite entre 20 instâncias", "Contador em Redis"], ["Dizer ao cliente quando voltar", "Retry-After"],
  ]),
  M("pares-slo", "Pares: confiabilidade em números", "Os termos de SLO e seus significados.", "observabilidade", "Avançado", [
    ["SLI", "O que se mede"], ["SLO", "A meta"], ["SLA", "O contrato com penalidade"], ["Error budget", "Quanto de falha cabe na meta"], ["Burn rate", "Velocidade de consumo do budget"], ["MTTR", "Tempo médio para recuperar"],
  ]),
  M("pares-identidade-servico", "Pares: identidade entre serviços", "Como cada mecanismo prova quem chama.", "zero-trust-e-validacao", "Avançado", [
    ["mTLS", "Certificado nos dois lados"], ["JWT de serviço", "Token assinado com audiência"], ["API key", "Segredo estático simples"], ["SPIFFE", "Identidade de carga de trabalho"], ["IAM role", "Identidade na nuvem sem segredo fixo"], ["Network policy", "Quem alcança quem na rede"],
  ]),
  M("pares-token-avancado", "Pares: tokens e seus limites", "Cada técnica reduz um risco específico.", "tokens-vinculados-e-oidc", "Avançado", [
    ["Token roubado e usado por outro cliente", "DPoP ou mTLS"], ["Token aceito pela API errada", "Claim aud"], ["Token vivo por muito tempo", "Expiração curta"], ["Refresh token roubado", "Rotação e detecção de reuso"], ["Chave de assinatura comprometida", "Rotação via JWKS"], ["Serviço chamando outro pelo usuário", "Token exchange"],
  ]),
  M("pares-multitenant", "Pares: isolamento de tenants", "O mecanismo para cada risco de plataforma.", "autorizacao-bola", "Avançado", [
    ["Ler dados de outro tenant", "Row-level security"], ["Um tenant esgota a plataforma", "Cota por tenant"], ["Tenant id vindo do cliente", "Claim do token"], ["Vazamento de backup", "Chaves por tenant"], ["Exigência regulatória de isolamento", "Banco por tenant"], ["Relatório pesado travando o resto", "Fila separada por perfil"],
  ]),
];
