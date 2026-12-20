import type { PracticeItem } from "./types";
import { CT, DC } from "./practice-ct-h";

export const CONTRATOS_1: PracticeItem[] = [
  CT("contrato-delivery", "Monte o contrato: app de delivery", "Do primeiro pedido à idempotência, um contrato que cresce.", "openapi-anatomia", "Intermediário",
    "A FoodGo conecta restaurantes e clientes. O app precisa de uma API para criar e acompanhar pedidos. Você vai escrever o OpenAPI e ele vai evoluir a cada etapa, com requisitos novos.", "API de Pedidos da FoodGo", [
    ["Etapa 1. O básico: criar e consultar", ["O cliente cria um pedido informando o restaurante e os itens.", "O cliente consulta um pedido pelo id."], [
      DC("criar", "paths", "Como descrever a criação do pedido?", [`
        /pedidos:
          post:
            operationId: criarPedido
            summary: Cria um pedido
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/PedidoNovo'
            responses:
              '201':
                description: Pedido criado
                headers:
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Pedido'
              '400':
                description: Pedido inválido
      `, "POST na coleção, corpo obrigatório e 201 com o header Location apontando para o novo recurso."], [[`
        /criarPedido:
          get:
            operationId: criarPedido
            responses:
              '200':
                description: Pedido criado
      `, "O caminho deve nomear o recurso (substantivo), e não a ação. Criar não é um GET."], [`
        /pedidos:
          post:
            operationId: criarPedido
            responses:
              '200':
                description: Pedido criado
      `, "Falta descrever o corpo da requisição, e uma criação bem-sucedida responde 201."], [`
        /pedidos:
          put:
            operationId: criarPedido
            requestBody:
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/PedidoNovo'
            responses:
              '201':
                description: Pedido criado
      `, "PUT substitui um recurso de id conhecido. Para criar em uma coleção, use POST."]]),
      DC("buscar", "paths", "E a consulta por id?", [`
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
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Pedido'
              '404':
                description: Pedido não encontrado
      `, "O id é um parâmetro de caminho obrigatório, e há uma resposta 404 para o caso de não existir."], [[`
        /pedidos/{id}:
          get:
            operationId: buscarPedido
            parameters:
              - name: id
                in: query
                schema:
                  type: string
            responses:
              '200':
                description: O pedido
      `, "Um parâmetro que está no caminho precisa ter in: path e required: true."], [`
        /pedidos/{id}:
          get:
            operationId: buscarPedido
            parameters:
              - name: id
                in: path
                schema:
                  type: string
            responses:
              '200':
                description: O pedido
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Pedido'
      `, "Parâmetros de caminho precisam de required: true, e falta a resposta 404."], [`
        /pedidos/buscar:
          get:
            operationId: buscarPedido
            responses:
              '200':
                description: O pedido
      `, "Sem o {id} no caminho, a rota não identifica um recurso específico."]]),
    ]],
    ["Etapa 2. Modelar o pedido", ["Cada item tem o produto e uma quantidade de pelo menos 1.", "O valor total é em centavos.", "O id e o status são definidos pelo servidor (somente leitura). Status: recebido, em_preparo, a_caminho, entregue ou cancelado."], [
      DC("entrada", "schemas", "Qual o schema do pedido que o cliente envia?", [`
        PedidoNovo:
          type: object
          required: [restauranteId, itens]
          properties:
            restauranteId:
              type: string
            itens:
              type: array
              minItems: 1
              items:
                $ref: '#/components/schemas/Item'
        Item:
          type: object
          required: [produtoId, quantidade]
          properties:
            produtoId:
              type: string
            quantidade:
              type: integer
              minimum: 1
      `, "Campos obrigatórios declarados, pelo menos um item, e a quantidade é um inteiro positivo."], [[`
        PedidoNovo:
          type: object
          properties:
            restauranteId:
              type: string
            itens:
              type: array
              items:
                type: object
        Item:
          type: object
          properties:
            produtoId:
              type: string
            quantidade:
              type: number
      `, "Sem required, sem minItems e com quantidade decimal, o contrato aceita pedidos sem sentido."], [`
        PedidoNovo:
          type: object
          required: [restauranteId, itens, status]
          properties:
            restauranteId:
              type: string
            itens:
              type: array
              minItems: 1
              items:
                $ref: '#/components/schemas/Item'
            status:
              type: string
        Item:
          type: object
          required: [produtoId, quantidade]
          properties:
            produtoId:
              type: string
            quantidade:
              type: integer
      `, "O status é definido pelo servidor, e o cliente não deve enviá-lo. Falta também o mínimo da quantidade."], [`
        PedidoNovo:
          type: object
          required: [restauranteId, itens]
          properties:
            restauranteId:
              type: string
            itens:
              type: array
              minItems: 1
              items:
                $ref: '#/components/schemas/Item'
            totalCentavos:
              type: number
        Item:
          type: object
          required: [produtoId, quantidade]
          properties:
            produtoId:
              type: string
            quantidade:
              type: integer
              minimum: 1
      `, "O total é calculado pelo servidor a partir dos itens. Aceitá-lo do cliente deixa o preço manipulável, e valor em dinheiro nunca deve ser decimal."]]),
      DC("saida", "schemas", "E o schema do pedido devolvido pela API?", [`
        Pedido:
          allOf:
            - $ref: '#/components/schemas/PedidoNovo'
            - type: object
              required: [id, status, totalCentavos]
              properties:
                id:
                  type: string
                  readOnly: true
                status:
                  type: string
                  readOnly: true
                  enum: [recebido, em_preparo, a_caminho, entregue, cancelado]
                totalCentavos:
                  type: integer
                  readOnly: true
      `, "Reaproveita o PedidoNovo com allOf, marca o que é do servidor como readOnly, limita o status a um enum e usa inteiro para o dinheiro."], [[`
        Pedido:
          type: object
          properties:
            id:
              type: string
            status:
              type: string
            totalCentavos:
              type: number
              format: float
      `, "Status como texto livre e dinheiro em ponto flutuante: sem enum e com risco de arredondamento."], [`
        Pedido:
          type: object
          properties:
            id:
              type: string
            restauranteId:
              type: string
            status:
              type: string
              enum: [recebido, em_preparo, a_caminho, entregue, cancelado]
            totalCentavos:
              type: integer
      `, "Copiou os campos em vez de reaproveitar, e id e status não estão como somente leitura."], [`
        Pedido:
          allOf:
            - $ref: '#/components/schemas/PedidoNovo'
            - type: object
              properties:
                id:
                  type: integer
                status:
                  type: string
                  enum: [1, 2, 3, 4, 5]
      `, "Códigos numéricos para o status escondem o significado, e o id deveria ser texto, como no restante do contrato."]]),
    ]],
    ["Etapa 3. Segurança e listagem", ["Só usuários autenticados usam a API, com OAuth 2.0 (escopos pedidos:ler e pedidos:escrever).", "O cliente lista os seus pedidos, filtrando por status, com paginação por cursor."], [
      DC("oauth", "securitySchemes", "Como declarar a autenticação?", [`
        oauth2:
          type: oauth2
          flows:
            authorizationCode:
              authorizationUrl: https://auth.foodgo.example/authorize
              tokenUrl: https://auth.foodgo.example/token
              scopes:
                pedidos:ler: Ler pedidos
                pedidos:escrever: Criar pedidos
      `, "Authorization code é o fluxo indicado para apps de usuário, com os escopos declarados."], [[`
        chave:
          type: apiKey
          in: query
          name: api_key
      `, "Chave na URL vaza em logs e históricos, e não identifica o usuário nem tem escopos."], [`
        basico:
          type: http
          scheme: basic
      `, "Usuário e senha em toda chamada expõem a credencial, e não há escopos."], [`
        oauth2:
          type: oauth2
          flows:
            implicit:
              authorizationUrl: https://auth.foodgo.example/authorize
              scopes:
                pedidos:ler: Ler pedidos
      `, "O fluxo implicit está em desuso: o token volta na URL. Prefira authorization code com PKCE."]]),
      DC("global", "top", "Como exigir essa autenticação em toda a API?", [`
        security:
          - oauth2: [pedidos:ler, pedidos:escrever]
      `, "O bloco security no topo vale para todas as operações, apontando para o esquema e os escopos."], [[`
        security: []
      `, "Uma lista vazia significa que nenhuma autenticação é exigida."], [`
        security:
          - chave: []
      `, "Referencia um esquema que não existe no contrato."], [`
        securityScheme: oauth2
      `, "Não existe esse campo no OpenAPI. A exigência se declara com security."]]),
      DC("listar", "paths", "Como adicionar a listagem à coleção, sem perder a criação?", [`
        /pedidos:
          get:
            operationId: listarPedidos
            parameters:
              - name: status
                in: query
                schema:
                  type: string
                  enum: [recebido, em_preparo, a_caminho, entregue, cancelado]
              - name: limite
                in: query
                schema:
                  type: integer
                  minimum: 1
                  maximum: 100
                  default: 20
              - name: cursor
                in: query
                schema:
                  type: string
            responses:
              '200':
                description: Página de pedidos
                content:
                  application/json:
                    schema:
                      type: object
                      required: [itens]
                      properties:
                        itens:
                          type: array
                          items:
                            $ref: '#/components/schemas/Pedido'
                        proximoCursor:
                          type: string
                          nullable: true
          post:
            operationId: criarPedido
            summary: Cria um pedido
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/PedidoNovo'
            responses:
              '201':
                description: Pedido criado
                headers:
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Pedido'
              '400':
                description: Pedido inválido
      `, "GET e POST convivem na mesma rota. O filtro é um enum, o limite tem teto e a resposta traz o cursor da próxima página."], [
        ["re:\n  post:.*$", "", "Perdeu o POST: ao reescrever a rota, a criação de pedidos sumiu do contrato."],
        ["re:\n\\s+maximum: 100", "", "Sem um limite máximo, um cliente pode pedir a coleção inteira de uma vez."],
        ["re:\n\\s+proximoCursor:\n\\s+type: string\n\\s+nullable: true", "", "A resposta não devolve o cursor da próxima página, e o cliente não consegue continuar."],
      ], "criar"),
    ]],
    ["Etapa 4. Evolução: erros e repetições", ["Os erros seguem um formato padrão (application/problem+json).", "Se o app repetir o POST por causa de uma falha de rede, o pedido não pode ser criado duas vezes."], [
      DC("problema", "schemas", "Como padronizar o corpo de erro?", [`
        Problema:
          type: object
          required: [type, title, status]
          properties:
            type:
              type: string
              format: uri
            title:
              type: string
            status:
              type: integer
            detail:
              type: string
            instance:
              type: string
      `, "Segue o formato do RFC 9457 (problem details): type, title, status, detail e instance."], [[`
        Erro:
          type: string
      `, "Uma string solta não dá código nem detalhe que a máquina possa tratar."], [`
        Problema:
          type: object
          properties:
            erro:
              type: boolean
            msg:
              type: string
      `, "Um formato próprio, sem status nem tipo, obriga cada cliente a adivinhar."], [`
        Problema:
          type: object
          required: [stackTrace]
          properties:
            stackTrace:
              type: string
      `, "Expor o stack trace revela detalhes internos e não ajuda o cliente."]]),
      DC("idempotencia", "paths", "Como evitar o pedido duplicado quando o app repete o POST?", [`
        /pedidos:
          get:
            operationId: listarPedidos
            parameters:
              - name: status
                in: query
                schema:
                  type: string
                  enum: [recebido, em_preparo, a_caminho, entregue, cancelado]
              - name: limite
                in: query
                schema:
                  type: integer
                  minimum: 1
                  maximum: 100
                  default: 20
              - name: cursor
                in: query
                schema:
                  type: string
            responses:
              '200':
                description: Página de pedidos
                content:
                  application/json:
                    schema:
                      type: object
                      required: [itens]
                      properties:
                        itens:
                          type: array
                          items:
                            $ref: '#/components/schemas/Pedido'
                        proximoCursor:
                          type: string
                          nullable: true
          post:
            operationId: criarPedido
            summary: Cria um pedido
            parameters:
              - name: Idempotency-Key
                in: header
                required: true
                schema:
                  type: string
                  format: uuid
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/PedidoNovo'
            responses:
              '201':
                description: Pedido criado
                headers:
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Pedido'
              '409':
                description: A chave já foi usada com outro corpo
                content:
                  application/problem+json:
                    schema:
                      $ref: '#/components/schemas/Problema'
              '400':
                description: Pedido inválido
                content:
                  application/problem+json:
                    schema:
                      $ref: '#/components/schemas/Problema'
      `, "A chave de idempotência obrigatória no POST permite devolver o mesmo pedido em repetições, e o 409 cobre o reuso da chave com outro corpo."], [
        ["re:(in: header\n\\s+)required: true\n", "$1", "A chave precisa ser obrigatória, ou o cliente esquece e a proteção deixa de valer."],
        ["in: header", "in: query", "Uma chave de idempotência viaja em um header, e não na URL."],
        ["re:\n\\s+'409':.*?(?=\n\\s+'400')", "", "Falta a resposta 409 para o reuso da mesma chave com um corpo diferente."],
      ], "listar"),
    ]],
  ]),
];
