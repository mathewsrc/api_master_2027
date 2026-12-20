import type { PracticeItem } from "./types";
import { m, f } from "./lessons/helpers";
import { C, M, O, S, Q, B, Z, D, A, L, W, MEM, DET, PA, ST, G, K, B2 } from "./practice-h";
import { nd, INC, WK, QZ } from "./practice-n-h";

export const NOVO_AWS: PracticeItem[] = [
  C("cards-x-integration", "Cartas: x-amazon-apigateway-integration", "Os campos da extensão que liga a rota ao backend.", "aws-x-integration", "Avançado", [
    ["Para que serve x-amazon-apigateway-integration?", "Dentro de cada operação do OpenAPI, diz ao API Gateway como chamar o backend: o tipo, o destino e o mapeamento."],
    ["O que o campo type define?", "O modo de integração: aws_proxy, aws, http_proxy, http ou mock."],
    ["Qual httpMethod usar para invocar uma Lambda?", "Sempre POST, independente do método da rota exposta ao cliente."],
    ["O que é type: aws_proxy?", "Integração proxy com a Lambda: o gateway repassa a requisição inteira como evento e devolve o que a função responder, sem templates."],
    ["O que é type: mock?", "O gateway responde sozinho, sem backend. Serve para prototipar, e para o preflight de CORS."],
    ["Para que serve o campo uri?", "O destino: o ARN da função ou do serviço AWS, ou a URL do backend HTTP."],
    ["O que é credentials?", "O ARN de um papel IAM que o gateway assume para chamar o backend de tipo aws."],
    ["Para que serve connectionType: VPC_LINK?", "Chegar a um backend dentro de uma VPC (por um NLB ou ALB) sem expô-lo à internet."],
  ]),
  C("cards-aws-extensoes", "Cartas: as outras extensões da AWS", "Authorizer, validators, gateway responses e import.", "aws-x-extensoes", "Avançado", [
    ["Onde declarar x-amazon-apigateway-authorizer?", "Dentro do securityScheme em components.securitySchemes, com o tipo (token, request, cognito_user_pools) e o uri da função."],
    ["Como habilitar a validação de requisição?", "Defina x-amazon-apigateway-request-validators na raiz e aponte x-amazon-apigateway-request-validator nas operações."],
    ["O que são x-amazon-apigateway-gateway-responses?", "Respostas geradas pelo próprio gateway (401, 403, 429, 5xx), personalizadas com o seu corpo e headers."],
    ["Para que serve x-amazon-apigateway-binary-media-types?", "Listar os tipos de mídia tratados como binário, como image/png."],
    ["Qual a diferença entre import overwrite e merge?", "Overwrite substitui a definição inteira; merge atualiza só o que o arquivo traz e mantém o resto."],
    ["O que failOnWarnings faz?", "Faz a importação falhar se houver avisos, em vez de criar uma API parcial."],
    ["Importar o OpenAPI publica a mudança?", "Não: é preciso criar um novo deployment no stage."],
  ]),
  C("cards-lambda-proxy", "Cartas: Lambda proxy", "Evento, resposta, payload e cold start.", "aws-lambda-proxy", "Intermediário", [
    ["O que causa o 502 mais comum em Lambda proxy?", "A função devolve uma resposta fora do formato esperado (sem statusCode, ou body que não é string)."],
    ["O body da resposta de uma Lambda proxy deve ser...", "Uma string (um JSON serializado), e não um objeto."],
    ["Qual a diferença do payload 1.0 e 2.0?", "O 2.0 (HTTP APIs) é mais enxuto e permite devolver só um objeto, com status e body inferidos."],
    ["Reserved concurrency x provisioned concurrency?", "Reservada limita (e garante) a simultaneidade da função; provisionada mantém instâncias aquecidas contra o cold start."],
    ["Qual o limite de tempo de integração padrão do REST API Gateway?", "29 segundos. Operações mais longas precisam ser assíncronas."],
    ["Por que a Lambda precisa ser idempotente atrás de uma API?", "Porque clientes e o gateway podem repetir a chamada, e o efeito não deve se duplicar."],
  ]),
  C("cards-integracao-servicos", "Cartas: integração direta com serviços", "SQS, DynamoDB e templates VTL.", "aws-integracao-servicos", "Avançado", [
    ["Quando dispensar a Lambda?", "Quando a rota só traduz a requisição para uma chamada de serviço, sem regra de negócio."],
    ["O que é um mapping template?", "Um script VTL que transforma o corpo da requisição ou da resposta entre o formato do cliente e o do serviço."],
    ["Que status devolver ao colocar uma mensagem em uma fila?", "202 Accepted: aceito, mas ainda não processado."],
    ["Qual o risco de colar valores do cliente em um template?", "Injeção: o cliente pode alterar a chamada ao serviço. Escape os valores."],
    ["Que permissão o papel do gateway precisa?", "A mínima: por exemplo, sqs:SendMessage na fila específica."],
    ["Quando voltar para a Lambda?", "Quando a lógica ou a autorização por objeto cresce e precisa de código testável."],
  ]),
  C("cards-estagios", "Cartas: deployments, stages e canário", "Como uma versão chega ao tráfego.", "aws-estagios-canario-dominio", "Avançado", [
    ["O que é um deployment?", "Uma foto da definição da API, que um stage passa a servir."],
    ["Editar a definição publica a mudança?", "Não. O stage serve o último deployment até que um novo seja criado."],
    ["O que são variáveis de stage?", "Pares chave-valor por stage, para apontar a mesma definição para backends diferentes. Não são segredos."],
    ["Como funciona o canary release?", "Um novo deployment recebe uma porcentagem do tráfego, com métricas separadas, e depois é promovido ou cancelado."],
    ["Que certificado usa um domínio personalizado?", "Um certificado do ACM."],
    ["Qual o risco do cache de stage?", "Se a chave não incluir a identidade, uma pessoa recebe a resposta de outra."],
    ["Como fazer o rollback?", "Apontando o stage para o deployment anterior."],
  ]),
  C("cards-iac-openapi", "Cartas: APIs como código", "SAM, CDK, Terraform e drift.", "aws-iac-e-openapi", "Avançado", [
    ["O que é drift?", "A diferença entre o estado real da infraestrutura e o declarado no código."],
    ["Como o SAM recebe o OpenAPI?", "No DefinitionBody do AWS::Serverless::Api, normalmente com AWS::Include."],
    ["Como o CDK usa o contrato?", "Com a construção SpecRestApi, passando o apiDefinition."],
    ["Como o Terraform usa o contrato?", "No campo body do aws_api_gateway_rest_api, muitas vezes via templatefile()."],
    ["Por que a mudança do contrato pode não aparecer na API?", "Porque o deployment não foi recriado. No Terraform, use um trigger com o hash do body."],
    ["Como reduzir o drift?", "Console só para leitura, mudanças por pull request e detecção periódica."],
  ]),
  M("match-aws-integracao-tipos", "Combine: tipos de integração", "Cada type com o seu comportamento.", "aws-x-integration", "Avançado", [
    ["aws_proxy", "Lambda: o evento inteiro passa, sem templates"], ["aws", "Serviço AWS com mapeamento por templates"], ["http_proxy", "Backend HTTP, repassando a requisição como está"], ["http", "Backend HTTP com mapeamento por templates"], ["mock", "Resposta fixa do próprio gateway"],
  ]),
  M("match-aws-extensoes", "Combine: extensão e função", "Qual extensão resolve cada necessidade.", "aws-x-extensoes", "Avançado", [
    ["x-amazon-apigateway-authorizer", "Autoriza a requisição por uma função ou pelo Cognito"], ["x-amazon-apigateway-request-validators", "Valida corpo e parâmetros antes do backend"], ["x-amazon-apigateway-gateway-responses", "Personaliza os erros do próprio gateway"], ["x-amazon-apigateway-binary-media-types", "Define o que é tratado como binário"], ["x-amazon-apigateway-endpoint-configuration", "Escolhe edge, regional ou privada"],
  ]),
  M("match-aws-deploy-termos", "Combine: termos de deploy", "Stage, deployment, canário e mapeamento.", "aws-estagios-canario-dominio", "Intermediário", [
    ["Deployment", "Foto da definição da API"], ["Stage", "Ambiente que serve um deployment, com sua configuração"], ["Canary", "Fração do tráfego na versão nova"], ["Base path mapping", "Liga um caminho do domínio a um stage"], ["Variável de stage", "Valor por ambiente, que não é segredo"],
  ]),
  O("ordem-importar-openapi-aws", "Ordene: do OpenAPI ao stage", "Colocar um contrato novo no ar com segurança.", "aws-x-extensoes", "Avançado", "Você tem um openapi.yaml com as extensões da AWS e precisa colocá-lo em um stage de produção.", [
    ["Validar o arquivo (lint e checagem das extensões)", "Erros devem aparecer antes de tocar na AWS."], ["Importar em modo overwrite ou merge, com failOnWarnings", "A importação cria ou atualiza a definição e falha com avisos."], ["Criar um novo deployment", "Sem ele, o stage serve a versão anterior."], ["Apontar o stage (ou o canário) para o deployment", "O tráfego só vê a mudança aqui."], ["Verificar as métricas e promover ou fazer o rollback", "A decisão deve vir dos dados."],
  ]),
  O("ordem-integracao-sqs", "Ordene: rota que grava na fila", "Montar a integração direta com o SQS.", "aws-integracao-servicos", "Avançado", "A rota POST /pedidos deve enfileirar o pedido sem Lambda.", [
    ["Criar o papel IAM com sqs:SendMessage só nessa fila", "O gateway assume o papel, com o mínimo de permissão."], ["Declarar type: aws, a uri da ação e credentials", "Define o destino e a identidade."], ["Escrever o requestTemplate que monta a mensagem a partir do JSON", "O SQS espera outro formato."], ["Mapear a resposta do serviço para 202", "O cliente recebe o contrato da sua API."], ["Testar o caso de erro e o de valor malicioso", "A injeção e os erros do serviço não devem vazar."],
  ]),
  O("ordem-canario-aws", "Ordene: release canário no API Gateway", "Publicar com risco limitado.", "aws-estagios-canario-dominio", "Avançado", "Uma mudança de rota vai para produção por canário.", [
    ["Criar o deployment da versão nova", "A foto da nova definição."], ["Ativar o canary no stage com 10% do tráfego", "Só uma fração vê a mudança."], ["Comparar erros e latência do canário com a versão estável", "As métricas ficam separadas."], ["Promover o canário ou cancelar", "A decisão vem dos dados."], ["Registrar o identificador do deployment estável", "Garante um rollback rápido no futuro."],
  ]),
  S("sort-aws-direto-ou-lambda", "Classifique: direto ou Lambda?", "Qual integração usar em cada rota.", "aws-integracao-servicos", "Avançado", "Para cada rota, decida se o gateway pode chamar o serviço direto ou se precisa de uma Lambda.", ["Direto com o serviço", "Lambda"], [
    ["Enfileirar um evento de auditoria sem regra", 0, "É só uma tradução simples."], ["Buscar um item pela chave no DynamoDB", 0, "GetItem direto resolve."], ["Calcular o frete com regras de negócio", 1, "Há lógica e testes."], ["Autorizar por objeto, com regras do dono", 1, "A regra precisa de código testável."], ["Iniciar uma execução do Step Functions com o corpo da requisição", 0, "É uma integração de serviço."], ["Agregar dados de três serviços e filtrar", 1, "Orquestração e transformação complexas."],
  ]),
  S("sort-aws-extensao-lugar", "Classifique: onde mora a extensão", "Em que parte do OpenAPI cada extensão aparece.", "aws-x-extensoes", "Avançado", "Cada extensão x-amazon-apigateway vai em um lugar do documento.", ["Na operação", "Na raiz do documento", "No securityScheme"], [
    ["x-amazon-apigateway-integration", 0, "Cada operação tem a sua integração."], ["x-amazon-apigateway-request-validator", 0, "A operação indica qual validador usa."], ["x-amazon-apigateway-request-validators", 1, "A lista dos validadores fica na raiz."], ["x-amazon-apigateway-gateway-responses", 1, "É uma configuração global."], ["x-amazon-apigateway-authorizer", 2, "Declarado dentro do esquema de segurança."], ["x-amazon-apigateway-binary-media-types", 1, "Configuração global da API."],
  ]),
  Q("rapido-aws-integracao", "Rápido: integrações da AWS", "Respostas curtas sobre a extensão x-amazon-apigateway-integration.", "aws-x-integration", "Avançado", 15, [
    ["Qual httpMethod invocar uma Lambda?", ["POST", "GET", "O mesmo da rota", "PUT"], 0, "A invocação da Lambda é sempre POST."],
    ["Qual type repassa a requisição inteira para a Lambda?", ["aws_proxy", "mock", "http", "aws"], 0, "O aws_proxy dispensa templates."],
    ["Qual type responde sem backend?", ["mock", "aws", "http_proxy", "aws_proxy"], 0, "O mock responde pelo gateway."],
    ["O que é VPC_LINK?", ["Acesso privado a um backend em uma VPC", "Um tipo de cache", "Um domínio personalizado", "Um tipo de autorizador"], 0, "O VPC link conecta o gateway a recursos privados."],
    ["Onde fica o papel que o gateway assume?", ["No campo credentials", "No campo uri", "Em passthroughBehavior", "Em cacheNamespace"], 0, "credentials guarda o ARN do papel."],
    ["O que passthroughBehavior controla?", ["O que fazer com um corpo sem template correspondente", "O timeout", "O tamanho do corpo", "O cache"], 0, "Define se o corpo passa sem template (when_no_match, never...)."],
    ["Qual o formato da resposta de uma Lambda proxy?", ["Objeto com statusCode e body em string", "Qualquer JSON", "XML", "Só o corpo"], 0, "Sem statusCode e body em string, o gateway devolve 502."],
  ]),
  Q("rapido-aws-deploy", "Rápido: deploy no API Gateway", "Deployments, stages e domínios.", "aws-estagios-canario-dominio", "Intermediário", 15, [
    ["Editar a API altera o tráfego?", ["Só depois de um novo deployment", "Imediatamente", "Só no cache", "Nunca"], 0, "O stage serve o último deployment."],
    ["O que um canary release faz?", ["Envia uma fração do tráfego à versão nova", "Duplica a API", "Apaga a versão antiga", "Liga o cache"], 0, "Reduz o risco de uma mudança."],
    ["Variáveis de stage são adequadas para...", ["Apontar para backends por ambiente", "Guardar senhas", "Guardar tokens", "Guardar chaves de API"], 0, "Elas não são segredos."],
    ["Para um domínio próprio, que certificado usar?", ["Do ACM", "Autoassinado", "Nenhum", "Do navegador"], 0, "O ACM emite e renova."],
    ["Como fazer o rollback?", ["Apontar o stage para o deployment anterior", "Apagar a API", "Reimportar tudo", "Desligar o stage"], 0, "O deployment é uma foto."],
    ["Qual o risco do cache sem identidade na chave?", ["Vazar a resposta de uma pessoa para outra", "Lentidão", "Custo", "Nenhum"], 0, "A chave precisa distinguir os usuários."],
    ["O TTL padrão do cache de stage é...", ["300 segundos", "1 segundo", "1 dia", "Infinito"], 0, "São 300 segundos, configuráveis."],
  ]),
  B("bug-aws-integracao-lambda", "Caça ao bug: integração com a Lambda", "Três erros em uma integração.", "aws-x-integration", "Avançado", "O endpoint devolve 500 e 403 em momentos diferentes. Ache os erros na extensão.", "yaml", [
    "paths:", "  /pedidos/{id}:", "    get:", "      x-amazon-apigateway-integration:", "        type: aws_proxy", "        httpMethod: GET", "        uri: arn:aws:apigateway:us-east-1:lambda:path/2015-03-31/functions/arn:aws:lambda:us-east-1:111122223333:function:pedidos/invocations", "        passthroughBehavior: when_no_match", "        timeoutInMillis: 90000",
  ], [["httpMethod: GET", "A invocação da Lambda exige POST, e não o método da rota."], ["timeoutInMillis: 90000", "O limite do REST API Gateway é 29 segundos, e esse valor é inválido."]]),
  B("bug-aws-sqs-direto", "Caça ao bug: fila sem cuidado", "A integração direta com o SQS tem falhas de segurança.", "aws-integracao-servicos", "Avançado", "A rota POST /eventos grava no SQS direto, mas a revisão de segurança reprovou.", "yaml", [
    "x-amazon-apigateway-integration:", "  type: aws", "  httpMethod: POST", "  uri: arn:aws:apigateway:us-east-1:sqs:path/111122223333/eventos", "  credentials: arn:aws:iam::111122223333:role/gateway-admin", "  requestParameters:", "    integration.request.header.Content-Type: \"'application/x-www-form-urlencoded'\"", "  requestTemplates:", "    application/json: \"Action=SendMessage&MessageBody=$input.body\"", "  responses:", "    default:", "      statusCode: '200'",
  ], [["gateway-admin", "O papel é amplo demais. Use um papel só com sqs:SendMessage nessa fila."], ["MessageBody=$input.body", "O corpo do cliente entra sem escapar: injeção na chamada do serviço."], ["statusCode: '200'", "Ao enfileirar, o correto é 202 Accepted, e todos os erros também viram 200 aqui."]]),
  B("bug-aws-terraform-deploy", "Caça ao bug: Terraform sem redeploy", "A rota muda e a produção não.", "aws-iac-e-openapi", "Avançado", "O time muda o openapi.yaml, o apply termina sem erro, e a API continua igual.", "hcl", [
    "resource \"aws_api_gateway_rest_api\" \"api\" {", "  name = \"pedidos\"", "  body = file(\"openapi.yaml\")", "}", "resource \"aws_api_gateway_deployment\" \"d\" {", "  rest_api_id = aws_api_gateway_rest_api.api.id", "}", "resource \"aws_api_gateway_stage\" \"prod\" {", "  rest_api_id   = aws_api_gateway_rest_api.api.id", "  deployment_id = aws_api_gateway_deployment.d.id", "  stage_name    = \"prod\"", "}",
  ], [["resource \"aws_api_gateway_deployment\" \"d\"", "O deployment não tem um trigger com o hash do body, então não é recriado quando o contrato muda. Falta também o create_before_destroy."], ["body = file(\"openapi.yaml\")", "O arquivo é lido sem templatefile, então os ARNs de Lambda ficam fixos e não variam por ambiente."]]),
  Z("cloze-x-integration", "Complete: a integração com a Lambda", "Preencha os campos da extensão.", "aws-x-integration", "Avançado", "Uma rota GET deve invocar a função pedidos pelo gateway.", "yaml", [
    "x-amazon-apigateway-integration:", "  type: [[0]]", "  httpMethod: [[1]]", "  uri: arn:aws:apigateway:us-east-1:lambda:path/2015-03-31/functions/[[2]]/invocations", "  passthroughBehavior: when_no_match",
  ], ["aws_proxy", "POST", "arn:aws:lambda:us-east-1:111122223333:function:pedidos"], ["mock", "GET", "http_proxy", "aws"], ["O aws_proxy repassa o evento inteiro para a Lambda.", "A invocação da Lambda é sempre POST.", "A uri do gateway contém o ARN da função."]),
  Z("cloze-openapi-validator", "Complete: validação no gateway", "Ligue um validador de requisição.", "aws-x-extensoes", "Avançado", "O gateway deve rejeitar o corpo inválido antes de chegar à Lambda.", "yaml", [
    "x-amazon-apigateway-request-validators:", "  completo:", "    validateRequestBody: [[0]]", "    validateRequestParameters: true", "paths:", "  /pedidos:", "    post:", "      x-amazon-apigateway-request-validator: [[1]]",
  ], ["true", "completo"], ["false", "nenhum", "padrao", "all"], ["Sem validar o corpo, o validador não serve para o JSON do POST.", "A operação cita o validador pelo nome declarado na raiz."]),
  Z("cloze-aws-authorizer", "Complete: authorizer de Lambda", "O esquema de segurança com a extensão.", "aws-x-extensoes", "Avançado", "Um authorizer de Lambda do tipo token valida o JWT.", "yaml", [
    "components:", "  securitySchemes:", "    jwt:", "      type: apiKey", "      name: Authorization", "      in: header", "      x-amazon-apigateway-authtype: custom", "      x-amazon-apigateway-authorizer:", "        type: [[0]]", "        authorizerUri: arn:aws:apigateway:us-east-1:lambda:path/2015-03-31/functions/arn:aws:lambda:us-east-1:111122223333:function:authz/invocations", "        authorizerResultTtlInSeconds: [[1]]",
  ], ["token", "300"], ["mock", "aws_proxy", "-1", "86400"], ["O tipo token recebe o valor do header Authorization.", "Um TTL curto (300 s) reduz a chamada ao authorizer sem manter a decisão por muito tempo."]),
  D("duelo-aws-defesa-gateway", "Duelo: defendendo a API na AWS", "Ataques e a defesa certa no API Gateway.", "aws-autenticacao", "Avançado", "Você protege uma API REST do API Gateway.", [
    ["Um cliente envia corpos JSON malformados, de 5 MB, em /pedidos.", "Request validator com o schema e limite de tamanho", "A validação rejeita o que não bate com o schema antes do backend.", [["Aumentar a memória da Lambda", "Gasta mais com o ataque."], ["Ignorar e deixar a Lambda tratar", "Cada corpo malformado ainda paga uma invocação."]]],
    ["Um atacante testa milhares de tokens inválidos.", "Authorizer com cache curto e throttling por IP no WAF", "Barra na borda e sem sobrecarregar o backend.", [["Retornar o motivo da falha de forma detalhada", "Ajuda o atacante."], ["Desligar o authorizer", "Abre a API."]]],
    ["Alguém descobre o URL padrão execute-api e ignora o WAF do seu domínio.", "Desabilitar o endpoint padrão e manter só o domínio protegido", "Remove o caminho paralelo que contorna a borda.", [["Esconder o URL", "Segurança por obscuridade."], ["Confiar que ninguém vai achar", "O URL aparece em logs e no código dos clientes."]]],
    ["Uma Lambda recebe picos e esgota a conta inteira de concorrência.", "Reserved concurrency na função e throttling por plano de uso", "Limita o dano a uma função e a um cliente.", [["Aumentar o timeout", "Segura as instâncias por mais tempo."], ["Desligar o throttling", "Piora."]]],
  ]),
  A("arq-aws-api-publica", "Arquitetura: API pública na AWS", "Monte a borda e o backend de uma API de pagamentos.", "aws-borda", "Avançado", "Uma API de pagamentos recebe tráfego de internet. Metas: bloquear abusos, manter a latência e limitar o custo.", [
    ["Requisições abusivas que chegam ao backend", "%", 40, 5, "max"], ["Latência p95", "ms", 600, 200, "max"], ["Disponibilidade", "%", 95, 99.9, "min"],
  ], [
    ["WAF com regras gerenciadas", "Filtra bots e ataques comuns na borda", "shield", [-30, 0, 1]], ["Cache de leituras na CDN", "Tira carga do backend", "cdn", [-5, -300, 1]], ["Throttling por plano de uso", "Limita cada cliente", "gateway", [-10, -50, 2]], ["Retry com backoff e circuit breaker", "Absorve falhas do backend", "monitor", [0, -50, 3]], ["Reserved concurrency na Lambda", "Isola o dano", "server", [0, -20, 2]],
  ]),
  L("log-aws-502", "Log: o 502 da Lambda", "Ache a linha que explica o 502.", "aws-lambda-proxy", "Intermediário", "Uma rota devolve 502 Bad Gateway de forma intermitente.", [
    "Execution log: Method request path: GET /pedidos/9", "Execution log: Endpoint request URI: .../functions/pedidos/invocations", "Execution log: Endpoint response body before transformations: {\"valor\": 10, \"id\": \"9\"}", "Execution log: Execution failed due to configuration error: Malformed Lambda proxy response", "Execution log: Method completed with status: 502",
  ], "Malformed Lambda proxy response", "Qual a causa mais provável?", ["A função devolveu um objeto sem statusCode e body em string", "A Lambda está sem memória", "O WAF bloqueou a requisição", "O certificado expirou"], "A mensagem indica que a resposta não segue o formato da integração proxy."),
  L("log-aws-throttle", "Log: o 429 de um cliente", "Ache a causa do bloqueio.", "aws-throttling-e-planos", "Intermediário", "Um parceiro recebe 429 durante o dia, mesmo com pouco tráfego.", [
    "{\"apiKey\":\"parceiro-a\",\"status\":200,\"plan\":\"basico\"}", "{\"apiKey\":\"parceiro-a\",\"status\":200,\"plan\":\"basico\"}", "{\"apiKey\":\"parceiro-a\",\"status\":429,\"message\":\"Quota exceeded\",\"plan\":\"basico\"}", "{\"apiKey\":\"parceiro-b\",\"status\":200,\"plan\":\"premium\"}",
  ], "Quota exceeded", "O que explica o 429?", ["A cota diária do plano de uso foi atingida", "O throttling de burst foi excedido", "A chave é inválida", "O stage está em manutenção"], "A mensagem \"Quota exceeded\" é a cota do plano, e não o throttling por segundo."),
  PA("patch-aws-trust-sqs", "Corrija: papel de integração", "Reduza a permissão do papel do gateway.", "aws-integracao-servicos", "Avançado", "A política do papel usado pela integração com o SQS é ampla demais.", "json", [
    "{", "  \"Effect\": \"Allow\",", "  \"Action\": \"sqs:*\",", "  \"Resource\": \"*\"", "}",
  ], [["\"Action\": \"sqs:*\"", "Qual ação o gateway precisa?", ["sqs:SendMessage", "sqs:*", "sqs:DeleteQueue", "iam:PassRole"], "\"Action\": \"sqs:SendMessage\"", "Só enfileirar, e não administrar."], ["\"Resource\": \"*\"", "Qual o recurso?", ["O ARN da fila específica", "*", "Todas as filas da região", "O ARN da conta"], "\"Resource\": \"arn:aws:sqs:us-east-1:111122223333:eventos\"", "Escopo na fila usada."]]),
  ST("historia-aws-importacao", "História: o deploy que não apareceu", "Uma importação de contrato que nada mudou.", "aws-estagios-canario-dominio", "Intermediário", "Você importou um novo openapi.yaml para o API Gateway de produção. O console mostra a rota nova, mas os clientes ainda recebem 404.", {
    t: "O que você faz primeiro?", c: [
      ["Verifico se existe um deployment novo no stage", { t: "O stage está no deployment antigo. Você cria um deployment.", c: [["Aponto o stage para o novo deployment com canário de 10%", G("A rota aparece, e o risco fica limitado. As métricas mostram que está saudável e você promove.", "A definição só chega ao tráfego pelo deployment.")], ["Aponto o stage para 100% de uma vez", K("Funciona, mas se houvesse um erro, todos o veriam.", "O canário limita o risco.")]] }],
      ["Importo de novo, várias vezes", B2("Nada muda, porque o stage continua servindo o mesmo deployment.", "Reimportar não publica: falta o deployment.")],
      ["Culpo o cache do navegador do cliente", B2("O 404 vem do gateway, não do navegador.", "Procure a causa no stage antes de culpar o cliente.")],
    ],
  }),
  W("term-mapping", "Termo: o que traduz o corpo", "aws-integracao-servicos", "Avançado", "TEMPLATE", ["Transforma o corpo entre o cliente e o serviço", "Escrito em VTL no API Gateway", "Mapping ..."], "O mapping template traduz a requisição e a resposta."),
  W("term-deployment", "Termo: a foto da API", "aws-estagios-canario-dominio", "Intermediário", "DEPLOYMENT", ["Sem ele, a mudança não chega ao tráfego", "Um stage aponta para um", "Foto da definição da API"], "O deployment é a foto da definição servida pelo stage."),
  W("term-drift", "Termo: o que diverge do código", "aws-iac-e-openapi", "Intermediário", "DRIFT", ["Estado real diferente do declarado", "Detectado por plano periódico", "Palavra em inglês para a divergência"], "Drift é a divergência entre o código e a infraestrutura real."),
  MEM("memoria-aws-extensoes", "Memória: as extensões da AWS", "aws-x-extensoes", "Avançado", [
    ["authorizer", "Autoriza a requisição"], ["request-validator", "Valida antes do backend"], ["gateway-responses", "Personaliza erros do gateway"], ["binary-media-types", "Tipos tratados como binário"], ["endpoint-configuration", "Edge, regional ou privada"], ["integration", "Liga a rota ao backend"],
  ]),
  MEM("memoria-aws-iac", "Memória: IaC e contrato", "aws-iac-e-openapi", "Intermediário", [
    ["SAM", "DefinitionBody"], ["CDK", "SpecRestApi"], ["Terraform", "body com templatefile"], ["Drift", "Estado diferente do código"], ["Redeploy", "Trigger com o hash do body"], ["Console", "Somente leitura"],
  ]),
  DET("detetive-aws-502", "Detetive: o 502 da madrugada", "aws-lambda-proxy", "Avançado", "Toda noite, às 3h, a rota /relatorios devolve 502 e some depois. Descubra a causa.", [
    ["Logs do gateway", "Execution failed due to configuration error: Malformed Lambda proxy response, só no horário.", true], ["Logs da Lambda", "A função termina com sucesso, mas devolve o corpo como objeto, e não como string, no ramo do relatório gigante.", true], ["Deploy", "Nenhum deploy nos últimos 5 dias.", false], ["Métricas de concorrência", "Sem throttling na função.", false], ["Certificado", "Válido por mais 200 dias.", false],
  ], "Qual a causa?", ["Um ramo da função devolve a resposta fora do formato proxy", "Throttling da Lambda", "Certificado expirado", "Um deploy quebrado"], "O 502 vem do formato de resposta inválido, que só ocorre em um ramo, o do relatório noturno."),
  QZ("quiz-aws-integracao", "Quiz: integração e contrato na AWS", "Teste o que você aprendeu.", "aws-x-integration", "Avançado", [
    ["Por que a x-amazon-apigateway-integration é uma extensão?", ["O OpenAPI não tem conceito de backend, e a AWS acrescenta o seu", "É um erro do OpenAPI", "É só um comentário", "É obrigatória em todo OpenAPI"], 0, "O padrão não descreve a implementação, então a AWS usa extensões x-."],
    ["Qual a vantagem de manter as extensões no mesmo arquivo do contrato?", ["Uma fonte única para a API e a infraestrutura", "O arquivo fica menor", "A API fica mais rápida", "Dispensa o stage"], 0, "Uma única definição evita a divergência."],
    ["Qual a desvantagem de um contrato com ARNs fixos?", ["Amarra o arquivo a um ambiente", "Fica lento", "Não valida", "Nenhuma"], 0, "Parametrize os ARNs por ambiente."],
    ["Qual tipo é indicado para um backend HTTP existente sem transformações?", ["http_proxy", "aws", "mock", "aws_proxy"], 0, "O http_proxy repassa a requisição."],
    ["Onde o authorizer é definido?", ["No securityScheme", "Na operação", "No servidor", "No stage"], 0, "Na seção de esquemas de segurança."],
    ["Qual a ordem correta?", ["Importar, criar o deployment, apontar o stage", "Apontar o stage, importar, criar o deployment", "Criar o deployment, importar", "Importar e esperar"], 0, "A importação não publica."],
  ]),
  QZ("quiz-aws-deploy-iac", "Quiz: deploy e IaC na AWS", "Estágios, canário e infraestrutura como código.", "aws-iac-e-openapi", "Avançado", [
    ["O que o canary release limita?", ["O número de usuários expostos a uma mudança", "O tamanho do corpo", "O custo da Lambda", "O número de rotas"], 0, "Só uma fração vê a versão nova."],
    ["Por que não guardar segredos em variáveis de stage?", ["Elas não são segredos: aparecem em configuração e logs", "São criptografadas demais", "Não existem", "São lentas"], 0, "Use o Secrets Manager ou o Parameter Store."],
    ["Como detectar drift?", ["Plano periódico ou drift detection", "Reiniciando a API", "Aumentando o timeout", "Com o WAF"], 0, "Compare o estado real com o declarado."],
    ["Qual o papel do hash do body no Terraform?", ["Recriar o deployment quando o contrato muda", "Cifrar o contrato", "Escolher o stage", "Reduzir a latência"], 0, "É o gatilho do redeploy."],
    ["Por que desabilitar o endpoint padrão?", ["Evitar um caminho que contorna a borda e o domínio", "Reduzir o custo", "Ganhar velocidade", "Ativar o cache"], 0, "Fecha um acesso paralelo."],
    ["Qual o melhor caminho para o rollback?", ["Apontar o stage para o deployment anterior", "Apagar a API", "Importar de novo", "Esperar o TTL"], 0, "Se o histórico foi guardado."],
  ]),
  WK("pf-aws-integracao", "Ache as falhas: API com integração AWS", "Onde estão os riscos desta arquitetura?", "aws-integracao-servicos", "Avançado", "Marque os pontos que precisam de correção.", [
    nd("c", "client", "Cliente", 90, 220), nd("gw", "gateway", "API Gateway", 330, 220, "endpoint padrão ligado"), nd("role", "key", "Papel IAM", 560, 100, "sqs:*, Resource *"), nd("q", "queue", "SQS", 690, 330, "sem DLQ"),
  ], [f("c", "gw", "POST /eventos"), f("gw", "role", "assume"), f("gw", "q", "SendMessage")], ["gw", "role", "q"], {
    gw: "O endpoint padrão ligado é um caminho paralelo que contorna o domínio, o WAF e as regras de borda.",
    role: "Permissões amplas demais: o papel deve ter só sqs:SendMessage na fila específica.",
    q: "Sem uma DLQ, as mensagens que não puderem ser processadas se perdem ou travam a fila.",
  }),
  INC("aws-canario-erros", "O canário que falhou", "Um release canário começa a devolver 5xx.", "aws-estagios-canario-dominio", "Avançado", "Você ativou um canário de 10% e, em minutos, o canário mostra 18% de erros 5xx, enquanto o stage estável está em 0,2%.", [
    nd("c", "client", "Clientes", 110, 220), nd("est", "server", "Estável", 400, 100, "0,2% erros"), nd("can", "server", "Canário 10%", 400, 340, "18% erros", "bad"),
  ], [f("c", "est", "90%", "ok", 3), f("c", "can", "10%", "bad", 1)], [m("Erros do canário", "18%", "bad"), m("Erros estável", "0,2%", "ok"), m("Usuários expostos", "10%", "warn")], [
    ["Cancelar o canário, investigar a causa e só tentar de novo com a correção", "good", "Os 10% voltam à versão estável em segundos, e o dano fica limitado. A correção vai por um novo deployment.", [m("Erros do canário", "0", "ok"), m("Usuários afetados", "só os 10% por minutos", "ok"), m("Causa", "investigada", "info")]],
    ["Promover o canário para 100% para ver se melhora", "bad", "Todos os usuários passam a ver o erro.", [m("Erros", "18% de todo o tráfego", "bad"), m("Usuários afetados", "100%", "bad"), m("Confiança", "perdida", "bad")]],
    ["Aumentar o canário para 50% para ter mais dados", "bad", "Mais pessoas expostas a uma versão que já se mostrou ruim.", [m("Erros do canário", "18%", "bad"), m("Usuários expostos", "50%", "bad"), m("Dados novos", "nenhum", "warn")]],
    ["Ignorar e esperar uma hora", "ok", "Os 10% continuam a sofrer enquanto você espera, sem necessidade.", [m("Erros do canário", "18%", "bad"), m("Usuários afetados", "10% por mais tempo", "warn"), m("Risco", "maior", "warn")]],
  ]),
  INC("aws-oidc-sub-curinga", "O papel que qualquer repositório assume", "Uma trust policy com curinga no sub.", "github-actions-oidc-aws", "Avançado", "Uma varredura mostra que o papel de deploy de produção confia em repo:org/* no sub. Qualquer repositório da organização pode assumi-lo.", [
    nd("r", "bot", "Repositório de teste", 110, 220), nd("sts", "key", "STS", 400, 220), nd("role", "shield", "Papel de produção", 690, 220, "sub: repo:org/*", "bad"),
  ], [f("r", "sts", "AssumeRoleWithWebIdentity", "bad", 2), f("sts", "role", "aceito", "bad", 2)], [m("Repositórios com acesso", "47", "bad"), m("Permissão", "deploy em produção", "bad"), m("Uso indevido", "não detectado", "warn")], [
    ["Restringir o sub ao repositório e ao environment de produção, e revisar o CloudTrail dos últimos acessos", "good", "Só o deploy aprovado assume o papel, e a revisão mostra se houve abuso.", [m("Repositórios com acesso", "1", "ok"), m("Escopo", "environment producao", "ok"), m("Auditoria", "feita", "info")]],
    ["Trocar o nome do papel", "bad", "A trust policy continua a aceitar o curinga.", [m("Repositórios com acesso", "47", "bad"), m("Risco", "igual", "bad"), m("Esforço", "inútil", "warn")]],
    ["Esconder o ARN do papel dos workflows", "bad", "O ARN não é segredo, e obscuridade não é controle.", [m("Repositórios com acesso", "47", "bad"), m("Risco", "igual", "bad"), m("Segurança", "falsa", "warn")]],
    ["Restringir só pelo aud", "ok", "O aud é igual para todos os repositórios, então não resolve.", [m("Repositórios com acesso", "47", "bad"), m("Risco", "igual", "warn"), m("Controle", "parcial", "warn")]],
  ]),
];
