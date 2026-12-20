import type { PracticeItem } from "./types";
import { CT, DC, PROBLEMA, OAUTH, SEC } from "./practice-ct-h";

export const CONTRATOS_3: PracticeItem[] = [
  /* ---------- Logística: rastreamento ---------- */
  CT("contrato-logistica", "Monte o contrato: rastreamento de encomendas", "Integração entre empresas, com avisos de status por webhook.", "filas-e-eventos", "Avançado",
    "A TransBrasil vende fretes para lojas virtuais. Cada loja integra o seu sistema à API, sem pessoas envolvidas. Depois do básico, as lojas pedem para ser avisadas quando o status de uma encomenda mudar, em vez de consultar o tempo todo.", "API de Encomendas da TransBrasil", [
    ["Etapa 1. Postar e consultar", ["A loja registra uma encomenda para envio.", "A loja consulta uma encomenda pelo id."], [
      DC("criar", "paths", "Como descrever o registro da encomenda?", [`
        /encomendas:
          post:
            operationId: criarEncomenda
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/EncomendaNova'
            responses:
              '201':
                description: Encomenda registrada
                headers:
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Encomenda'
              '400':
                description: Dados inválidos
      `, "POST na coleção, corpo obrigatório e 201 com Location."], [
        ["/encomendas:", "/registrarEncomenda:", "O caminho nomeia o recurso, e não a ação."],
        ["'201'", "'200'", "Uma criação devolve 201, e o Location diz onde está o novo recurso."],
        ["required: true\n", "", "Sem a obrigatoriedade, uma requisição sem corpo seria válida."],
      ]),
      DC("buscar", "paths", "E a consulta pelo id?", [`
        /encomendas/{id}:
          get:
            operationId: buscarEncomenda
            parameters:
              - name: id
                in: path
                required: true
                schema:
                  type: string
            responses:
              '200':
                description: A encomenda
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Encomenda'
              '404':
                description: Encomenda não encontrada
      `, "Id no caminho, obrigatório, com 404 documentado."], [
        ["in: path", "in: query", "O id do recurso fica no caminho."],
        ["required: true\n", "", "Parâmetros de caminho são sempre obrigatórios."],
        ["'404'", "'403'", "Uma encomenda que não existe é 404. O 403 diz que ela existe, mas você não pode vê-la."],
      ]),
    ]],
    ["Etapa 2. Modelar a encomenda", ["CEPs de origem e destino com 8 dígitos, e peso em gramas (de 1 a 30.000).", "A loja pode informar, opcionalmente, uma URL para receber avisos.", "O id, o código de rastreio e o status (postada, em_transito, saiu_para_entrega, entregue ou devolvida) são do servidor."], [
      DC("entrada", "schemas", "Qual o schema enviado pela loja?", [`
        EncomendaNova:
          type: object
          required: [origemCep, destinoCep, pesoGramas]
          properties:
            origemCep:
              type: string
              pattern: '^[0-9]{8}$'
            destinoCep:
              type: string
              pattern: '^[0-9]{8}$'
            pesoGramas:
              type: integer
              minimum: 1
              maximum: 30000
            webhookUrl:
              type: string
              format: uri
      `, "CEP validado por padrão (texto, para não perder o zero à esquerda), peso com limites e a URL opcional como uri."], [
        ["re:(origemCep:\\n\\s+type: )string", "$1integer", "CEP como número perde os zeros à esquerda. Mantenha como texto com padrão."],
        ["              maximum: 30000\n", "", "Sem o máximo, o contrato aceita pesos que nenhum veículo carrega."],
        ["re:required: \\[origemCep, destinoCep, pesoGramas\\]", "required: [origemCep, destinoCep, pesoGramas, webhookUrl]", "A URL de aviso é opcional. Torná-la obrigatória quebra as lojas que não a usam."],
      ]),
      DC("saida", "schemas", "E o schema devolvido?", [`
        Encomenda:
          allOf:
            - $ref: '#/components/schemas/EncomendaNova'
            - type: object
              required: [id, codigoRastreio, status]
              properties:
                id:
                  type: string
                  readOnly: true
                codigoRastreio:
                  type: string
                  pattern: '^[A-Z]{2}[0-9]{9}BR$'
                  readOnly: true
                status:
                  type: string
                  readOnly: true
                  enum: [postada, em_transito, saiu_para_entrega, entregue, devolvida]
      `, "Reaproveita a entrada, define o formato do código de rastreio e fecha o status em um enum."], [
        ["re:\\n\\s+enum: \\[postada.*?\\]", "", "Sem enum, o status vira texto livre e as lojas não sabem quais valores tratar."],
        ["- $ref: '#/components/schemas/EncomendaNova'", "- type: object", "Perdeu a reutilização: a encomenda devolvida não mostra mais origem, destino e peso."],
        ["re:(codigoRastreio:\\n\\s+type: string\\n\\s+)pattern: '[^']*'\\n\\s+", "$1", "Sem o padrão, o código de rastreio não tem formato definido."],
      ]),
    ]],
    ["Etapa 3. Segurança entre sistemas e listagem", ["Só sistemas autorizados, com OAuth 2.0 e escopos encomendas:ler e encomendas:escrever.", "A loja lista as suas encomendas, filtrando por status, com paginação por cursor."], [
      OAUTH("auth.transbrasil.example", "clientCredentials", [["encomendas:ler", "Consultar encomendas"], ["encomendas:escrever", "Registrar encomendas"]]),
      SEC(["encomendas:ler", "encomendas:escrever"]),
      DC("listar", "paths", "Como incluir a listagem sem perder o POST?", [`
        /encomendas:
          get:
            operationId: listarEncomendas
            parameters:
              - name: status
                in: query
                schema:
                  type: string
                  enum: [postada, em_transito, saiu_para_entrega, entregue, devolvida]
              - name: limite
                in: query
                schema:
                  type: integer
                  minimum: 1
                  maximum: 100
                  default: 50
              - name: cursor
                in: query
                schema:
                  type: string
            responses:
              '200':
                description: Página de encomendas
                content:
                  application/json:
                    schema:
                      type: object
                      required: [itens]
                      properties:
                        itens:
                          type: array
                          items:
                            $ref: '#/components/schemas/Encomenda'
                        proximoCursor:
                          type: string
                          nullable: true
          post:
            operationId: criarEncomenda
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/EncomendaNova'
            responses:
              '201':
                description: Encomenda registrada
                headers:
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Encomenda'
              '400':
                description: Dados inválidos
      `, "Filtro como enum, limite com teto e cursor na resposta, com o POST preservado."], [
        ["re:\\n  post:.*$", "", "Perdeu o POST: registrar encomendas sumiu do contrato."],
        ["maximum: 100", "maximum: 100000", "Um teto de 100 mil itens por página sobrecarrega a API e o cliente."],
        ["re:\\n\\s+proximoCursor:\\n\\s+type: string\\n\\s+nullable: true", "", "A resposta não devolve o cursor da próxima página."],
      ], "criar"),
    ]],
    ["Etapa 4. Evolução: avisos por webhook", ["Erros em application/problem+json.", "Quando a loja informar o webhookUrl, a TransBrasil chama essa URL a cada mudança de status. O contrato precisa descrever essa chamada."], [
      PROBLEMA(),
      DC("webhook", "paths", "Como descrever o aviso de status no OpenAPI?", [`
        /encomendas:
          get:
            operationId: listarEncomendas
            parameters:
              - name: status
                in: query
                schema:
                  type: string
                  enum: [postada, em_transito, saiu_para_entrega, entregue, devolvida]
              - name: limite
                in: query
                schema:
                  type: integer
                  minimum: 1
                  maximum: 100
                  default: 50
              - name: cursor
                in: query
                schema:
                  type: string
            responses:
              '200':
                description: Página de encomendas
                content:
                  application/json:
                    schema:
                      type: object
                      required: [itens]
                      properties:
                        itens:
                          type: array
                          items:
                            $ref: '#/components/schemas/Encomenda'
                        proximoCursor:
                          type: string
                          nullable: true
          post:
            operationId: criarEncomenda
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/EncomendaNova'
            responses:
              '201':
                description: Encomenda registrada
                headers:
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Encomenda'
              '400':
                description: Dados inválidos
                content:
                  application/problem+json:
                    schema:
                      $ref: '#/components/schemas/Problema'
            callbacks:
              statusAlterado:
                '{$request.body#/webhookUrl}':
                  post:
                    requestBody:
                      required: true
                      content:
                        application/json:
                          schema:
                            type: object
                            required: [codigoRastreio, status]
                            properties:
                              codigoRastreio:
                                type: string
                              status:
                                type: string
                    responses:
                      '204':
                        description: Aviso recebido
      `, "O callbacks descreve a requisição que a API faz de volta, e a expressão aponta para o campo webhookUrl do corpo original."], [
        ["re:\\n\\s+callbacks:.*$", "", "Sem o callbacks, o contrato não documenta o aviso que a TransBrasil envia, e as lojas não sabem o que receber."],
        ["{$request.body#/webhookUrl}", "{$request.body#/url}", "A expressão precisa apontar para um campo que existe no corpo da requisição (webhookUrl)."],
        ["re:(statusAlterado:\\n\\s+'[^']*':\\n\\s+)post:", "$1get:", "Os avisos são enviados com POST, com um corpo. Um GET não carrega o evento."],
      ], "listar"),
    ]],
  ], "https://api.transbrasil.example/v1"),

  /* ---------- Streaming: avaliações ---------- */
  CT("contrato-streaming", "Monte o contrato: avaliações em um streaming de vídeo", "Quando o abuso aparece, o contrato precisa dizer como o limite funciona.", "rate-limiting", "Intermediário",
    "A StreamLab deixa os assinantes avaliarem filmes e séries. Pouco depois do lançamento, robôs começam a inundar as avaliações, e o time precisa de limites que os clientes entendam.", "API de Avaliações da StreamLab", [
    ["Etapa 1. Avaliar e consultar", ["O assinante registra uma avaliação de um título.", "Uma avaliação pode ser consultada pelo id."], [
      DC("criar", "paths", "Como descrever o registro da avaliação?", [`
        /avaliacoes:
          post:
            operationId: criarAvaliacao
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/AvaliacaoNova'
            responses:
              '201':
                description: Avaliação registrada
                headers:
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Avaliacao'
              '400':
                description: Avaliação inválida
      `, "Criação por POST, corpo obrigatório e 201 com Location."], [
        ["post:", "get:", "Registrar uma avaliação cria um recurso, o que pede POST."],
        ["'201'", "'200'", "Uma criação responde 201."],
        ["$ref: '#/components/schemas/AvaliacaoNova'", "type: object", "Sem referência ao schema, o contrato não diz o que o cliente deve enviar."],
      ]),
      DC("buscar", "paths", "E a consulta pelo id?", [`
        /avaliacoes/{id}:
          get:
            operationId: buscarAvaliacao
            parameters:
              - name: id
                in: path
                required: true
                schema:
                  type: string
            responses:
              '200':
                description: A avaliação
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Avaliacao'
              '404':
                description: Avaliação não encontrada
      `, "Id obrigatório no caminho e 404 documentado."], [
        ["in: path", "in: query", "O id do recurso fica no caminho."],
        ["required: true\n", "", "Parâmetros de caminho precisam ser obrigatórios."],
        ["re:\\n\\s+'404':.*$", "", "Sem a resposta 404, o contrato esconde o caso de a avaliação não existir."],
      ]),
    ]],
    ["Etapa 2. Modelar a avaliação", ["Nota inteira de 1 a 5 e um comentário opcional de até 500 caracteres.", "O id e a data de criação são do servidor."], [
      DC("entrada", "schemas", "Qual o schema da avaliação enviada?", [`
        AvaliacaoNova:
          type: object
          required: [tituloId, nota]
          properties:
            tituloId:
              type: string
            nota:
              type: integer
              minimum: 1
              maximum: 5
            comentario:
              type: string
              maxLength: 500
      `, "Nota como inteiro limitado entre 1 e 5, e um comentário com tamanho máximo."], [
        ["              maximum: 5\n", "", "Sem o máximo, notas como 50 seriam aceitas."],
        ["type: integer", "type: number", "Estrelas são inteiras. Decimais abririam um caso que o produto não prevê."],
        ["              maxLength: 500\n", "", "Sem o tamanho máximo, um comentário de megabytes passa."],
      ]),
      DC("saida", "schemas", "E o schema devolvido?", [`
        Avaliacao:
          allOf:
            - $ref: '#/components/schemas/AvaliacaoNova'
            - type: object
              required: [id, criadaEm]
              properties:
                id:
                  type: string
                  readOnly: true
                criadaEm:
                  type: string
                  format: date-time
                  readOnly: true
      `, "Reaproveita a entrada e marca como somente leitura o que é do servidor."], [
        ["format: date-time", "format: date", "Uma data com hora usa date-time."],
        ["- $ref: '#/components/schemas/AvaliacaoNova'", "- type: object", "Sem reaproveitar, a resposta perde o título, a nota e o comentário."],
        ["re:(id:\\n\\s+type: string\\n)\\s+readOnly: true\\n", "$1", "O id é gerado pelo servidor. Sem readOnly, os clientes achariam que podem enviá-lo."],
      ]),
    ]],
    ["Etapa 3. Segurança e consulta", ["Só assinantes autenticados, com OAuth 2.0 (escopos avaliacoes:ler e avaliacoes:escrever).", "Lista-se as avaliações de um título, com paginação por cursor."], [
      OAUTH("auth.streamlab.example", "authorizationCode", [["avaliacoes:ler", "Ver avaliações"], ["avaliacoes:escrever", "Avaliar títulos"]]),
      SEC(["avaliacoes:ler", "avaliacoes:escrever"]),
      DC("listar", "paths", "Como incluir a listagem de um título sem perder o POST?", [`
        /avaliacoes:
          get:
            operationId: listarAvaliacoes
            parameters:
              - name: tituloId
                in: query
                required: true
                schema:
                  type: string
              - name: limite
                in: query
                schema:
                  type: integer
                  minimum: 1
                  maximum: 50
                  default: 20
              - name: cursor
                in: query
                schema:
                  type: string
            responses:
              '200':
                description: Página de avaliações
                content:
                  application/json:
                    schema:
                      type: object
                      required: [itens]
                      properties:
                        itens:
                          type: array
                          items:
                            $ref: '#/components/schemas/Avaliacao'
                        proximoCursor:
                          type: string
                          nullable: true
          post:
            operationId: criarAvaliacao
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/AvaliacaoNova'
            responses:
              '201':
                description: Avaliação registrada
                headers:
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Avaliacao'
              '400':
                description: Avaliação inválida
      `, "O título é obrigatório na listagem, e o POST continua na rota."], [
        ["re:\\n  post:.*$", "", "Perdeu o POST: avaliar sumiu do contrato."],
        ["re:(name: tituloId\\n\\s+in: query\\n\\s+)required: true\\n\\s+", "$1", "Sem o título, a rota listaria todas as avaliações do catálogo."],
        ["maximum: 50", "maximum: 50000", "Um teto de 50 mil por página sobrecarrega a API."],
      ], "criar"),
    ]],
    ["Etapa 4. Evolução: limites de uso", ["Erros em application/problem+json.", "Para conter robôs, o POST passa a ter limite por assinante. Os clientes precisam saber quanto ainda podem usar e quando tentar de novo."], [
      PROBLEMA("", "Também serve para o 429."),
      DC("limites", "paths", "Como descrever o limite de uso no POST?", [`
        /avaliacoes:
          get:
            operationId: listarAvaliacoes
            parameters:
              - name: tituloId
                in: query
                required: true
                schema:
                  type: string
              - name: limite
                in: query
                schema:
                  type: integer
                  minimum: 1
                  maximum: 50
                  default: 20
              - name: cursor
                in: query
                schema:
                  type: string
            responses:
              '200':
                description: Página de avaliações
                content:
                  application/json:
                    schema:
                      type: object
                      required: [itens]
                      properties:
                        itens:
                          type: array
                          items:
                            $ref: '#/components/schemas/Avaliacao'
                        proximoCursor:
                          type: string
                          nullable: true
          post:
            operationId: criarAvaliacao
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/AvaliacaoNova'
            responses:
              '201':
                description: Avaliação registrada
                headers:
                  X-RateLimit-Limit:
                    schema:
                      type: integer
                  X-RateLimit-Remaining:
                    schema:
                      type: integer
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Avaliacao'
              '429':
                description: Limite de uso excedido
                headers:
                  Retry-After:
                    schema:
                      type: integer
                content:
                  application/problem+json:
                    schema:
                      $ref: '#/components/schemas/Problema'
      `, "O 429 com Retry-After diz quando tentar de novo, e os headers X-RateLimit-* mostram o limite e o que resta."], [
        ["'429'", "'503'", "Estourar o limite é um 429 Too Many Requests. O 503 indica indisponibilidade do serviço."],
        ["re:\\n\\s+Retry-After:\\n\\s+schema:\\n\\s+type: integer", "", "Sem o Retry-After, o cliente tenta de novo sem saber quando, e piora o problema."],
        ["re:\\n\\s+X-RateLimit-Remaining:\\n\\s+schema:\\n\\s+type: integer", "", "Sem o saldo restante, o cliente só descobre o limite ao ser bloqueado."],
      ], "listar"),
    ]],
  ], "https://api.streamlab.example/v1"),

  /* ---------- Mobilidade: viagens de bicicleta ---------- */
  CT("contrato-bicicletas", "Monte o contrato: viagens de bicicleta compartilhada", "Aposentar um campo sem quebrar os apps que o usam.", "versionamento-e-checklist", "Avançado",
    "A PedalaCity aluga bicicletas por app. O contrato nasce com uma distância em quilômetros, e meses depois o time precisa de precisão em metros: como mudar sem quebrar os apps antigos?", "API de Viagens da PedalaCity", [
    ["Etapa 1. Iniciar e consultar", ["O usuário inicia uma viagem em uma estação, com uma bicicleta.", "O app consulta a viagem pelo id."], [
      DC("criar", "paths", "Como descrever o início da viagem?", [`
        /viagens:
          post:
            operationId: iniciarViagem
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/ViagemNova'
            responses:
              '201':
                description: Viagem iniciada
                headers:
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Viagem'
              '409':
                description: Bicicleta indisponível
      `, "201 com Location, e 409 quando a bicicleta já está em uso."], [
        ["'409'", "'500'", "Uma bicicleta ocupada é um conflito (409), e não um erro do servidor."],
        ["post:", "put:", "Iniciar uma viagem cria um recurso na coleção, o que pede POST."],
        ["required: true\n", "", "O corpo precisa ser obrigatório."],
      ]),
      DC("buscar", "paths", "E a consulta pelo id?", [`
        /viagens/{id}:
          get:
            operationId: buscarViagem
            parameters:
              - name: id
                in: path
                required: true
                schema:
                  type: string
            responses:
              '200':
                description: A viagem
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Viagem'
              '404':
                description: Viagem não encontrada
      `, "Id no caminho, obrigatório, com 404."], [
        ["in: path", "in: query", "O id do recurso fica no caminho."],
        ["required: true\n", "", "Parâmetros de caminho precisam ser obrigatórios."],
        ["$ref: '#/components/schemas/Viagem'", "type: object", "A resposta precisa referenciar o schema Viagem."],
      ]),
    ]],
    ["Etapa 2. Modelar a viagem", ["A viagem tem a bicicleta e a estação de origem.", "O servidor define o id, o status (em_andamento, finalizada ou cancelada), o início e a distância percorrida em quilômetros."], [
      DC("entrada", "schemas", "Qual o schema enviado?", [`
        ViagemNova:
          type: object
          required: [bicicletaId, estacaoOrigemId]
          properties:
            bicicletaId:
              type: string
            estacaoOrigemId:
              type: string
      `, "Só o que o cliente deve informar. O resto é calculado pelo servidor."], [
        ["re:required: \\[bicicletaId, estacaoOrigemId\\]", "required: [bicicletaId]", "A estação de origem também é indispensável para iniciar a viagem."],
        ["re:\\n\\s+estacaoOrigemId:\\n\\s+type: string$", "\n    estacaoOrigemId:\n      type: integer", "Os ids do contrato são texto. Misturar tipos confunde os clientes."],
        ["re:(properties:\\n)", "$1    status:\n      type: string\n", "O status é do servidor. Aceitá-lo na entrada deixa o cliente mudar o estado da viagem."],
      ]),
      DC("saida", "schemas", "E o schema devolvido?", [`
        Viagem:
          allOf:
            - $ref: '#/components/schemas/ViagemNova'
            - type: object
              required: [id, status, iniciadaEm]
              properties:
                id:
                  type: string
                  readOnly: true
                status:
                  type: string
                  enum: [em_andamento, finalizada, cancelada]
                iniciadaEm:
                  type: string
                  format: date-time
                distanciaKm:
                  type: number
      `, "Reaproveita a entrada, status como enum e as datas em date-time."], [
        ["re:\\n\\s+enum: \\[em_andamento.*?\\]", "", "Sem enum, os apps não sabem quais status existem."],
        ["format: date-time", "format: date", "O início tem hora, e precisa de date-time."],
        ["- $ref: '#/components/schemas/ViagemNova'", "- type: object", "Perdeu a reutilização: a resposta não mostra bicicleta nem estação."],
      ]),
    ]],
    ["Etapa 3. Segurança e histórico", ["OAuth 2.0 com os escopos viagens:ler e viagens:escrever.", "O usuário lista as suas viagens, filtrando por status, com paginação por cursor."], [
      OAUTH("auth.pedalacity.example", "authorizationCode", [["viagens:ler", "Ver viagens"], ["viagens:escrever", "Iniciar viagens"]]),
      SEC(["viagens:ler", "viagens:escrever"]),
      DC("listar", "paths", "Como incluir o histórico sem perder o POST?", [`
        /viagens:
          get:
            operationId: listarViagens
            parameters:
              - name: status
                in: query
                schema:
                  type: string
                  enum: [em_andamento, finalizada, cancelada]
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
                description: Página de viagens
                content:
                  application/json:
                    schema:
                      type: object
                      required: [itens]
                      properties:
                        itens:
                          type: array
                          items:
                            $ref: '#/components/schemas/Viagem'
                        proximoCursor:
                          type: string
                          nullable: true
          post:
            operationId: iniciarViagem
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/ViagemNova'
            responses:
              '201':
                description: Viagem iniciada
                headers:
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Viagem'
              '409':
                description: Bicicleta indisponível
      `, "O filtro é um enum, o limite tem teto, o cursor volta na resposta, e o POST foi preservado."], [
        ["re:\\n  post:.*$", "", "Perdeu o POST: iniciar viagens sumiu do contrato."],
        ["re:\\n\\s+maximum: 100", "", "Sem teto de itens por página, um cliente pede tudo de uma vez."],
        ["re:\\n\\s+proximoCursor:\\n\\s+type: string\\n\\s+nullable: true", "", "A resposta não devolve o cursor da próxima página."],
      ], "criar"),
    ]],
    ["Etapa 4. Evolução: depreciar um campo", ["Erros em application/problem+json.", "A distância passa a ser devolvida em metros (inteiro). O campo distanciaKm continua por um tempo, mas deve ser marcado como depreciado.", "As respostas de consulta devem avisar a data de desligamento do campo antigo."], [
      PROBLEMA(),
      DC("saida2", "schemas", "Como evoluir o schema sem quebrar os apps antigos?", [`
        Viagem:
          allOf:
            - $ref: '#/components/schemas/ViagemNova'
            - type: object
              required: [id, status, iniciadaEm]
              properties:
                id:
                  type: string
                  readOnly: true
                status:
                  type: string
                  enum: [em_andamento, finalizada, cancelada]
                iniciadaEm:
                  type: string
                  format: date-time
                distanciaMetros:
                  type: integer
                  minimum: 0
                distanciaKm:
                  type: number
                  deprecated: true
                  description: Depreciado. Use distanciaMetros.
      `, "O campo novo convive com o antigo, que fica marcado com deprecated: true. Ninguém quebra."], [
        ["re:\\n\\s+distanciaKm:\\n\\s+type: number\\n\\s+deprecated: true\\n\\s+description: [^\\n]*", "", "Remover o campo antigo de uma vez quebra todos os apps que ainda o usam."],
        ["re:\\n\\s+deprecated: true", "", "Sem deprecated: true, os clientes e as ferramentas não sabem que o campo vai sair."],
        ["re:\\n\\s+distanciaMetros:\\n\\s+type: integer\\n\\s+minimum: 0", "\n        distanciaMetros:\n          type: number", "Metros inteiros evitam imprecisão, e o mínimo evita valores negativos."],
      ], "saida"),
      DC("sunset", "paths", "Como avisar a data de desligamento nas respostas?", [`
        /viagens/{id}:
          get:
            operationId: buscarViagem
            parameters:
              - name: id
                in: path
                required: true
                schema:
                  type: string
            responses:
              '200':
                description: A viagem
                headers:
                  Deprecation:
                    schema:
                      type: string
                    description: O campo distanciaKm está depreciado
                  Sunset:
                    schema:
                      type: string
                      format: date-time
                    description: Data em que distanciaKm deixa de existir
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Viagem'
              '404':
                description: Viagem não encontrada
                content:
                  application/problem+json:
                    schema:
                      $ref: '#/components/schemas/Problema'
      `, "Os headers Deprecation e Sunset avisam, em cada resposta, que o campo vai sair e quando."], [
        ["re:\\n\\s+Sunset:\\n\\s+schema:\\n\\s+type: string\\n\\s+format: date-time\\n\\s+description: [^\\n]*", "", "Sem o Sunset, não há data de fim, e a depreciação nunca termina."],
        ["re:\\n\\s+Deprecation:\\n\\s+schema:\\n\\s+type: string\\n\\s+description: [^\\n]*", "", "Sem o header Deprecation, os clientes não são avisados nas respostas."],
        ["Sunset:", "Retry-After:", "Retry-After diz quando repetir uma chamada, e não quando um recurso será desligado."],
      ], "buscar"),
    ]],
  ], "https://api.pedalacity.example/v1"),
];
