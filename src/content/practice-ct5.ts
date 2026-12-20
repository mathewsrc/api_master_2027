import type { PracticeItem } from "./types";
import { CT, DC, PROBLEMA } from "./practice-ct-h";

const LAMBDA = (fn: string) => `arn:aws:apigateway:us-east-1:lambda:path/2015-03-31/functions/arn:aws:lambda:us-east-1:111122223333:function:${fn}/invocations`;

export const CONTRATOS_5: PracticeItem[] = [
  /* ---------- AWS: pedidos com Lambda proxy ---------- */
  CT("contrato-aws-pedidos", "Monte o contrato: pedidos no API Gateway com Lambda", "O OpenAPI com as extensões da AWS: integração, validador e authorizer.", "aws-x-integration", "Avançado",
    "Uma loja publica a API de pedidos no API Gateway (REST) com funções Lambda. O contrato é a fonte única: as rotas, a integração com as funções, a validação e o authorizer ficam no mesmo arquivo.", "API de Pedidos da Loja", [
    ["Etapa 1. Rotas e integração com a Lambda", ["POST /pedidos cria um pedido, e GET /pedidos/{id} o consulta.", "Cada rota invoca uma função Lambda por integração proxy."], [
      DC("criar", "paths", "Como declarar a criação do pedido e a sua integração?", [`
        /pedidos:
          post:
            operationId: criarPedido
            responses:
              '201':
                description: Pedido criado
            x-amazon-apigateway-integration:
              type: aws_proxy
              httpMethod: POST
              uri: ${LAMBDA("criar-pedido")}
      `, "Integração proxy com a Lambda, invocada sempre por POST, com a uri do gateway."], [
        ["type: aws_proxy", "type: mock", "O mock responde sem backend: a função nunca seria chamada."],
        ["httpMethod: POST", "httpMethod: GET", "A invocação da Lambda é sempre POST, qualquer que seja o método da rota."],
        ["re:\\n\\s+uri: [^\\n]*", "", "Sem a uri, o gateway não sabe qual função chamar."],
      ]),
      DC("buscar", "paths", "E a consulta pelo id?", [`
        /pedidos/{id}:
          get:
            operationId: buscarPedido
            parameters:
              - name: id
                in: path
                required: true
                schema:
                  type: string
            responses:
              '200':
                description: O pedido
              '404':
                description: Pedido não encontrado
            x-amazon-apigateway-integration:
              type: aws_proxy
              httpMethod: POST
              uri: ${LAMBDA("buscar-pedido")}
      `, "Parâmetro de caminho obrigatório, 404 documentado e integração proxy."], [
        ["required: true", "required: false", "Um parâmetro de caminho é sempre obrigatório."],
        ["type: aws_proxy", "type: http_proxy", "O http_proxy espera uma URL de backend HTTP, e não o ARN de uma função."],
        ["re:\\n\\s+'404':\\n\\s+description: [^\\n]*", "", "Falta documentar o 404 do pedido inexistente."],
      ]),
    ]],
    ["Etapa 2. Validar no gateway", ["O corpo do POST precisa ter itens e o id do cliente, e ser validado antes de chegar à Lambda.", "Pedidos inválidos devem ser rejeitados pelo gateway com 400."], [
      DC("validadores", "top", "Como declarar o validador de requisição?", [`
        x-amazon-apigateway-request-validators:
          completo:
            validateRequestBody: true
            validateRequestParameters: true
      `, "O validador completo, na raiz, confere o corpo e os parâmetros."], [
        ["validateRequestBody: true", "validateRequestBody: false", "Sem validar o corpo, o schema não protege a Lambda."],
        ["x-amazon-apigateway-request-validators", "x-amazon-request-validators", "O nome da extensão está errado e seria ignorado."],
        ["re:\\n\\s+validateRequestParameters: true", "", "Os parâmetros também devem ser validados."],
      ]),
      DC("schema", "schemas", "Qual o schema do pedido?", [`
        PedidoNovo:
          type: object
          required: [clienteId, itens]
          properties:
            clienteId:
              type: string
            itens:
              type: array
              minItems: 1
              items:
                type: object
                required: [sku, quantidade]
                properties:
                  sku:
                    type: string
                  quantidade:
                    type: integer
                    minimum: 1
      `, "Cliente e itens obrigatórios, pelo menos um item, com quantidade mínima 1."], [
        ["minItems: 1", "minItems: 0", "Um pedido sem itens não deveria ser aceito."],
        ["required: [clienteId, itens]", "required: [itens]", "O cliente deve ser obrigatório."],
        ["minimum: 1", "minimum: -1", "Quantidade negativa não faz sentido."],
      ]),
      DC("criar-validado", "paths", "Como a criação passa a usar o schema e o validador?", [`
        /pedidos:
          post:
            operationId: criarPedido
            x-amazon-apigateway-request-validator: completo
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/PedidoNovo'
            responses:
              '201':
                description: Pedido criado
              '400':
                description: Pedido inválido
            x-amazon-apigateway-integration:
              type: aws_proxy
              httpMethod: POST
              uri: ${LAMBDA("criar-pedido")}
      `, "A operação usa o validador pelo nome e referencia o schema do corpo."], [
        ["x-amazon-apigateway-request-validator: completo", "x-amazon-apigateway-request-validator: nenhum", "O nome do validador não existe na raiz, então a validação não acontece."],
        ["required: true", "required: false", "Com o corpo opcional, o gateway aceita um POST sem corpo."],
        ["re:\\n\\s+'400':\\n\\s+description: [^\\n]*", "", "Falta documentar o 400 que o gateway devolve para o corpo inválido."],
      ], "criar"),
    ]],
    ["Etapa 3. Authorizer e respostas do gateway", ["Um authorizer de Lambda do tipo token valida o JWT do header Authorization.", "Todas as rotas exigem esse authorizer.", "O 401 do gateway deve ter o formato de erro da API."], [
      DC("authorizer", "securitySchemes", "Como declarar o authorizer de Lambda?", [`
        jwtLambda:
          type: apiKey
          name: Authorization
          in: header
          x-amazon-apigateway-authtype: custom
          x-amazon-apigateway-authorizer:
            type: token
            authorizerUri: ${LAMBDA("authz")}
            authorizerResultTtlInSeconds: 300
      `, "O esquema é um header Authorization, com a extensão do authorizer dentro dele."], [
        ["type: token", "type: mock", "O tipo do authorizer é token (ou request), e mock não existe nesse campo."],
        ["in: header", "in: query", "O token no URL vaza em logs. Use o header."],
        ["authorizerResultTtlInSeconds: 300", "authorizerResultTtlInSeconds: 86400", "Um TTL de um dia mantém uma decisão velha: um token revogado continua aceito."],
      ]),
      DC("global", "top", "Como exigir o authorizer em todas as rotas?", [`
        security:
          - jwtLambda: []
      `, "O security global aponta para o esquema declarado."], [
        ["- jwtLambda: []", "- jwt: []", "O esquema citado não existe."],
        ["security:\n  - jwtLambda: []", "security: []", "Uma lista vazia desliga a autenticação."],
        ["re:security:\n  - jwtLambda: \\[\\]", "x-security: jwtLambda", "Essa chave não existe no OpenAPI."],
      ]),
      DC("respostas", "top", "Como padronizar o 401 do próprio gateway?", [`
        x-amazon-apigateway-gateway-responses:
          UNAUTHORIZED:
            statusCode: 401
            responseTemplates:
              application/problem+json: '{"type":"about:blank","title":"Não autorizado","status":401}'
      `, "O erro do gateway usa o mesmo formato de problema que o resto da API."], [
        ["UNAUTHORIZED:", "ISSO_NAO_EXISTE:", "O tipo de resposta do gateway precisa ser um dos nomes definidos, como UNAUTHORIZED."],
        ["statusCode: 401", "statusCode: 200", "Um 200 para uma falha de autenticação engana o cliente."],
        ["re:\\{\"type\":\"about:blank\",\"title\":\"Não autorizado\",\"status\":401\\}", "{\"stackTrace\":\"...\"}", "Expor o stack trace revela detalhes internos."],
      ]),
    ]],
  ]),

  /* ---------- AWS: ingestão direto no SQS ---------- */
  CT("contrato-aws-eventos-sqs", "Monte o contrato: ingestão de eventos direto no SQS", "Integração do tipo aws, com papel IAM, template e respostas traduzidas.", "aws-integracao-servicos", "Avançado",
    "Uma plataforma de telemetria recebe eventos de dispositivos. A rota deve gravar direto em uma fila SQS, sem Lambda, e devolver 202.", "API de Ingestão de Eventos", [
    ["Etapa 1. Gravar o evento na fila", ["POST /eventos coloca o evento na fila, sem função intermediária.", "O gateway assume um papel IAM para chamar o SQS."], [
      DC("evento", "paths", "Como declarar a rota e a integração direta com o SQS?", [`
        /eventos:
          post:
            operationId: enviarEvento
            responses:
              '202':
                description: Evento aceito
            x-amazon-apigateway-integration:
              type: aws
              httpMethod: POST
              uri: arn:aws:apigateway:us-east-1:sqs:path/111122223333/eventos
              credentials: arn:aws:iam::111122223333:role/gateway-envia-sqs
              requestParameters:
                integration.request.header.Content-Type: "'application/x-www-form-urlencoded'"
              requestTemplates:
                application/json: "Action=SendMessage&MessageBody=$util.urlEncode($input.body)"
              responses:
                default:
                  statusCode: '202'
      `, "Tipo aws, papel IAM, Content-Type de formulário, template com o corpo codificado e resposta traduzida para 202."], [
        ["type: aws", "type: aws_proxy", "O aws_proxy é para a Lambda. Para um serviço, o tipo é aws, com template."],
        ["gateway-envia-sqs", "gateway-admin", "Um papel administrador dá poder demais ao gateway."],
        ["$util.urlEncode($input.body)", "$input.body", "O corpo do cliente entra sem codificar: ele pode alterar a chamada ao SQS."],
      ]),
    ]],
    ["Etapa 2. Contrato do evento", ["O evento tem dispositivoId, tipo (temperatura, bateria ou abertura) e um valor numérico.", "O gateway valida o corpo antes de gravar na fila."], [
      DC("validadores", "top", "Como declarar o validador?", [`
        x-amazon-apigateway-request-validators:
          corpo:
            validateRequestBody: true
            validateRequestParameters: false
      `, "Só o corpo precisa ser validado nessa rota."], [
        ["validateRequestBody: true", "validateRequestBody: false", "Sem validar o corpo, qualquer lixo vai para a fila."],
        ["x-amazon-apigateway-request-validators", "x-amazon-validators", "A extensão com o nome errado é ignorada."],
      ]),
      DC("schema", "schemas", "Qual o schema do evento?", [`
        Evento:
          type: object
          required: [dispositivoId, tipo, valor]
          properties:
            dispositivoId:
              type: string
              maxLength: 64
            tipo:
              type: string
              enum: [temperatura, bateria, abertura]
            valor:
              type: number
      `, "Campos obrigatórios, tipo restrito por enum e tamanho máximo do id."], [
        ["re:\\n\\s+enum: \\[temperatura, bateria, abertura\\]", "", "Sem o enum, qualquer tipo entra na fila."],
        ["required: [dispositivoId, tipo, valor]", "required: [tipo]", "Todos os campos são necessários."],
        ["maxLength: 64", "maxLength: 100000", "Sem um limite razoável, o id pode ser enorme."],
      ]),
      DC("evento-validado", "paths", "Como a rota passa a validar e a documentar o corpo?", [`
        /eventos:
          post:
            operationId: enviarEvento
            x-amazon-apigateway-request-validator: corpo
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/Evento'
            responses:
              '202':
                description: Evento aceito
              '400':
                description: Evento inválido
            x-amazon-apigateway-integration:
              type: aws
              httpMethod: POST
              uri: arn:aws:apigateway:us-east-1:sqs:path/111122223333/eventos
              credentials: arn:aws:iam::111122223333:role/gateway-envia-sqs
              requestParameters:
                integration.request.header.Content-Type: "'application/x-www-form-urlencoded'"
              requestTemplates:
                application/json: "Action=SendMessage&MessageBody=$util.urlEncode($input.body)"
              responses:
                default:
                  statusCode: '202'
      `, "A rota usa o validador, o schema e documenta o 400 do gateway."], [
        ["x-amazon-apigateway-request-validator: corpo", "x-amazon-apigateway-request-validator: completo", "O validador citado não foi declarado."],
        ["required: true", "required: false", "Com o corpo opcional, um POST vazio chegaria à fila."],
        ["re:\\n\\s+'400':\\n\\s+description: [^\\n]*", "", "Falta o 400 do corpo inválido."],
      ], "evento"),
    ]],
    ["Etapa 3. Chave de API e erros", ["Os dispositivos se identificam por uma chave de API enviada em x-api-key.", "Os erros do serviço não devem vazar para o cliente: qualquer falha da fila vira um 502 genérico."], [
      DC("apikey", "securitySchemes", "Como declarar a chave de API do dispositivo?", [`
        chaveApi:
          type: apiKey
          name: x-api-key
          in: header
      `, "A chave é enviada no header x-api-key, como o API Gateway espera."], [
        ["in: header", "in: query", "A chave no URL vaza em logs e históricos."],
        ["name: x-api-key", "name: chave", "O API Gateway lê o header x-api-key."],
      ]),
      DC("global", "top", "Como exigir a chave em toda a API?", [`
        security:
          - chaveApi: []
      `, "O security global aponta para o esquema."], [
        ["- chaveApi: []", "- chave: []", "O esquema citado não existe."],
        ["security:\n  - chaveApi: []", "security: []", "Uma lista vazia desliga a exigência."],
      ]),
      PROBLEMA(),
      DC("evento-final", "paths", "Como traduzir os erros da fila em um 502 genérico?", [`
        /eventos:
          post:
            operationId: enviarEvento
            x-amazon-apigateway-request-validator: corpo
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/Evento'
            responses:
              '202':
                description: Evento aceito
              '400':
                description: Evento inválido
              '502':
                description: Falha ao enfileirar
            x-amazon-apigateway-integration:
              type: aws
              httpMethod: POST
              uri: arn:aws:apigateway:us-east-1:sqs:path/111122223333/eventos
              credentials: arn:aws:iam::111122223333:role/gateway-envia-sqs
              requestParameters:
                integration.request.header.Content-Type: "'application/x-www-form-urlencoded'"
              requestTemplates:
                application/json: "Action=SendMessage&MessageBody=$util.urlEncode($input.body)"
              responses:
                '2\\d{2}':
                  statusCode: '202'
                default:
                  statusCode: '502'
      `, "Sucessos viram 202, e todo o resto vira um 502 genérico, também documentado."], [
        ["re:default:\\n(\\s+)statusCode: '502'", "default:\n$1statusCode: '200'", "Um erro da fila devolvido como 200 engana o cliente."],
        ["re:\\n\\s+'502':\\n\\s+description: [^\\n]*", "", "Falta documentar o 502."],
        ["re:\\n\\s+'2\\\\d\\{2\\}':\\n\\s+statusCode: '202'", "", "Sem o padrão de sucesso, só o default responderia."],
      ], "evento-validado"),
    ]],
  ]),

  /* ---------- AWS: contas via VPC link ---------- */
  CT("contrato-aws-contas-vpclink", "Monte o contrato: backend privado por VPC link", "Integração http_proxy com VPC link, mapeamento de parâmetro, cache e Cognito.", "aws-x-integration", "Avançado",
    "Um banco expõe a consulta de contas, cujo backend roda em uma VPC, atrás de um NLB. O gateway chega a ele por um VPC link, sem expor o backend à internet.", "API de Contas", [
    ["Etapa 1. Consulta por VPC link", ["GET /contas/{id} consulta o backend privado.", "O gateway chega ao backend por um VPC link, e não pela internet."], [
      DC("conta", "paths", "Como declarar a integração com o backend privado?", [`
        /contas/{id}:
          get:
            operationId: buscarConta
            parameters:
              - name: id
                in: path
                required: true
                schema:
                  type: string
            responses:
              '200':
                description: A conta
              '404':
                description: Conta não encontrada
            x-amazon-apigateway-integration:
              type: http_proxy
              httpMethod: GET
              uri: http://contas.interno.exemplo/contas/{id}
              connectionType: VPC_LINK
              connectionId: abc123
              requestParameters:
                integration.request.path.id: method.request.path.id
      `, "http_proxy pelo VPC link, com o parâmetro de caminho mapeado para o backend."], [
        ["connectionType: VPC_LINK", "connectionType: INTERNET", "Com INTERNET, o gateway tentaria chegar a um backend privado pela internet e falharia."],
        ["type: http_proxy", "type: aws_proxy", "O aws_proxy é para a Lambda. Um backend HTTP usa http_proxy."],
        ["re:\\n\\s+requestParameters:\\n\\s+integration.request.path.id: [^\\n]*", "", "Sem o mapeamento, o {id} do caminho não chega ao backend."],
      ]),
    ]],
    ["Etapa 2. Contrato da conta e o cache", ["A conta tem id, titular, saldo e moeda (BRL ou USD).", "A consulta de dados cadastrais pode usar o cache do stage, mas nunca misturar contas."], [
      DC("schema", "schemas", "Qual o schema da conta?", [`
        Conta:
          type: object
          required: [id, titular, saldo, moeda]
          properties:
            id:
              type: string
            titular:
              type: string
            saldo:
              type: string
              pattern: '^-?[0-9]+\\.[0-9]{2}$'
            moeda:
              type: string
              enum: [BRL, USD]
      `, "O saldo é um texto decimal com duas casas (evita imprecisão), e a moeda é um enum."], [
        ["re:(saldo:\\n\\s+)type: string", "$1type: number", "Dinheiro como number sofre imprecisão de ponto flutuante."],
        ["re:\\n\\s+enum: \\[BRL, USD\\]", "", "Sem o enum, a moeda é texto livre."],
        ["required: [id, titular, saldo, moeda]", "required: [id]", "Os outros campos também são obrigatórios na resposta."],
      ]),
      DC("conta-final", "paths", "Como a rota passa a usar o schema e o cache?", [`
        /contas/{id}:
          get:
            operationId: buscarConta
            parameters:
              - name: id
                in: path
                required: true
                schema:
                  type: string
            responses:
              '200':
                description: A conta
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Conta'
              '404':
                description: Conta não encontrada
            x-amazon-apigateway-integration:
              type: http_proxy
              httpMethod: GET
              uri: http://contas.interno.exemplo/contas/{id}
              connectionType: VPC_LINK
              connectionId: abc123
              requestParameters:
                integration.request.path.id: method.request.path.id
              cacheNamespace: contas
              cacheKeyParameters:
                - method.request.path.id
      `, "A resposta referencia o schema, e a chave do cache inclui o id da conta."], [
        ["re:\\n\\s+cacheKeyParameters:\\n\\s+- method.request.path.id", "", "Sem a chave com o id, todas as contas compartilhariam a mesma resposta em cache."],
        ["$ref: '#/components/schemas/Conta'", "$ref: '#/components/schemas/Cliente'", "O schema citado não existe."],
        ["cacheNamespace: contas", "cacheNamespace: tudo", "O namespace deve identificar o recurso, e não misturar tudo."],
      ], "conta"),
    ]],
    ["Etapa 3. Cognito e erros do gateway", ["Só pessoas autenticadas pelo Cognito consultam contas.", "As respostas 403 do gateway devem seguir o formato de erro da API."], [
      DC("cognito", "securitySchemes", "Como declarar o authorizer do Cognito?", [`
        cognito:
          type: apiKey
          name: Authorization
          in: header
          x-amazon-apigateway-authtype: cognito_user_pools
          x-amazon-apigateway-authorizer:
            type: cognito_user_pools
            providerARNs:
              - arn:aws:cognito-idp:us-east-1:111122223333:userpool/us-east-1_ABC123
      `, "O esquema aponta para o user pool, e o gateway valida o token sem uma função."], [
        ["re:type: cognito_user_pools\\n(\\s+providerARNs)", "type: token\n$1", "O tipo token é para um authorizer de Lambda, e não para o Cognito."],
        ["in: header", "in: query", "Token na URL vaza em logs."],
        ["re:\\n\\s+providerARNs:\\n\\s+- [^\\n]*", "", "Sem o ARN do user pool, o gateway não sabe quem valida."],
      ]),
      DC("global", "top", "Como exigir o Cognito em toda a API?", [`
        security:
          - cognito: []
      `, "O security global aponta para o esquema."], [
        ["- cognito: []", "- jwt: []", "O esquema citado não existe."],
        ["security:\n  - cognito: []", "security: []", "Uma lista vazia desliga a autenticação."],
      ]),
      PROBLEMA(),
      DC("endpoint", "top", "Como declarar o tipo do endpoint do gateway?", [`
        x-amazon-apigateway-endpoint-configuration:
          types:
            - REGIONAL
      `, "Um endpoint regional atende os clientes da região, sem uma distribuição CloudFront gerenciada pela AWS à frente."], [
        ["- REGIONAL", "- EDGE", "O EDGE coloca uma distribuição CloudFront gerenciada à frente, e o time perde o controle da borda (WAF e domínio próprios)."],
        ["- REGIONAL", "- PUBLICO", "Esse tipo não existe. Os valores são EDGE, REGIONAL e PRIVATE."],
        ["x-amazon-apigateway-endpoint-configuration", "x-amazon-endpoint", "O nome da extensão está errado e seria ignorado."],
      ]),
      DC("respostas", "top", "Como padronizar o 403 do gateway?", [`
        x-amazon-apigateway-gateway-responses:
          ACCESS_DENIED:
            statusCode: 403
            responseTemplates:
              application/problem+json: '{"type":"about:blank","title":"Acesso negado","status":403}'
      `, "O erro do gateway usa o mesmo formato de problema que o resto da API."], [
        ["statusCode: 403", "statusCode: 200", "Um 200 para um acesso negado engana o cliente."],
        ["ACCESS_DENIED:", "NEGADO:", "O tipo de resposta do gateway precisa ser um dos nomes definidos."],
      ]),
    ]],
  ]),
];
