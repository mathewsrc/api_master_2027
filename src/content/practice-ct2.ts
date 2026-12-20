import type { PracticeItem } from "./types";
import { CT, DC, PROBLEMA, OAUTH, SEC } from "./practice-ct-h";

export const CONTRATOS_2: PracticeItem[] = [
  /* ---------- Banco digital: transferências ---------- */
  CT("contrato-pix", "Monte o contrato: transferências de um banco digital", "Dinheiro, assincronia e consulta de extrato.", "openapi-anatomia", "Intermediário",
    "O Banco Tupi precisa expor uma API para o app iniciar transferências entre contas. O contrato começa simples e ganha processamento assíncrono quando o time descobre que algumas transferências demoram.", "API de Transferências do Banco Tupi", [
    ["Etapa 1. Iniciar e consultar", ["O cliente inicia uma transferência para uma chave de destino.", "O cliente consulta uma transferência pelo id."], [
      DC("criar", "paths", "Como descrever o início da transferência?", [`
        /transferencias:
          post:
            operationId: criarTransferencia
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/TransferenciaNova'
            responses:
              '201':
                description: Transferência registrada
                headers:
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Transferencia'
              '400':
                description: Dados inválidos
      `, "POST na coleção, corpo obrigatório e 201 com Location."], [
        ["'201'", "'200'", "Um recurso criado responde 201, e o Location diz onde encontrá-lo."],
        ["required: true\n", "", "O corpo precisa ser obrigatório, ou a requisição sem corpo seria válida."],
        ["/transferencias:", "/transferir:", "O caminho deve nomear o recurso (substantivo), e não a ação."],
      ]),
      DC("buscar", "paths", "E a consulta por id?", [`
        /transferencias/{id}:
          get:
            operationId: buscarTransferencia
            parameters:
              - name: id
                in: path
                required: true
                schema:
                  type: string
            responses:
              '200':
                description: A transferência
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Transferencia'
              '404':
                description: Transferência não encontrada
      `, "Parâmetro de caminho obrigatório e a resposta 404."], [
        ["in: path", "in: query", "Um parâmetro que está na URL do recurso tem in: path."],
        ["required: true\n", "", "Parâmetros de caminho precisam de required: true."],
        ["re:\\n\\s+'404':.*$", "", "Falta a resposta 404 para o caso de a transferência não existir."],
      ]),
    ]],
    ["Etapa 2. Modelar o dinheiro", ["Valor em centavos, de no mínimo 1, e uma descrição de até 140 caracteres.", "O id, o status e a data de criação são definidos pelo servidor. Status: pendente, concluida, falhou ou devolvida."], [
      DC("entrada", "schemas", "Qual o schema da transferência enviada?", [`
        TransferenciaNova:
          type: object
          required: [chaveDestino, valorCentavos]
          properties:
            chaveDestino:
              type: string
            valorCentavos:
              type: integer
              minimum: 1
            descricao:
              type: string
              maxLength: 140
      `, "Dinheiro em inteiro (centavos) com mínimo, e a descrição com tamanho máximo."], [
        ["type: integer", "type: number", "Dinheiro em decimal acumula erros de arredondamento. Use inteiros."],
        ["              minimum: 1\n", "", "Sem o mínimo, uma transferência de 0 ou negativa seria aceita."],
        ["required: [chaveDestino, valorCentavos]", "required: [chaveDestino]", "O valor é indispensável, e precisa ser obrigatório."],
      ]),
      DC("saida", "schemas", "E o schema devolvido?", [`
        Transferencia:
          allOf:
            - $ref: '#/components/schemas/TransferenciaNova'
            - type: object
              required: [id, status, criadaEm]
              properties:
                id:
                  type: string
                  readOnly: true
                status:
                  type: string
                  readOnly: true
                  enum: [pendente, concluida, falhou, devolvida]
                criadaEm:
                  type: string
                  format: date-time
                  readOnly: true
      `, "Reaproveita a entrada, marca como somente leitura o que é do servidor, usa enum no status e date-time na data."], [
        ["re:\\n\\s+enum: \\[pendente.*?\\]", "", "Status sem enum é um texto livre: os clientes não sabem quais valores tratar."],
        ["format: date-time", "format: int64", "Uma data em formato ISO 8601 usa format: date-time."],
        ["re:(id:\\n\\s+type: string\\n)\\s+readOnly: true\\n", "$1", "O id também é definido pelo servidor, e precisa ser somente leitura."],
      ]),
    ]],
    ["Etapa 3. Segurança e extrato", ["Apenas clientes autenticados, com OAuth 2.0 (escopos transferencias:ler e transferencias:escrever).", "O cliente lista as suas transferências por período e com paginação por cursor."], [
      OAUTH("auth.tupi.example", "authorizationCode", [["transferencias:ler", "Consultar transferências"], ["transferencias:escrever", "Iniciar transferências"]]),
      SEC(["transferencias:ler", "transferencias:escrever"]),
      DC("listar", "paths", "Como incluir a listagem por período sem perder o POST?", [`
        /transferencias:
          get:
            operationId: listarTransferencias
            parameters:
              - name: de
                in: query
                schema:
                  type: string
                  format: date-time
              - name: ate
                in: query
                schema:
                  type: string
                  format: date-time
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
                description: Página de transferências
                content:
                  application/json:
                    schema:
                      type: object
                      required: [itens]
                      properties:
                        itens:
                          type: array
                          items:
                            $ref: '#/components/schemas/Transferencia'
                        proximoCursor:
                          type: string
                          nullable: true
          post:
            operationId: criarTransferencia
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/TransferenciaNova'
            responses:
              '201':
                description: Transferência registrada
                headers:
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Transferencia'
              '400':
                description: Dados inválidos
      `, "GET e POST convivem na rota, as datas são date-time e a resposta traz o cursor."], [
        ["re:\\n  post:.*$", "", "Perdeu o POST: iniciar transferências sumiu do contrato."],
        ["re:(name: ate\\n\\s+in: query\\n\\s+schema:\\n\\s+type: string\\n\\s+)format: date-time", "$1format: int64", "O período usa datas em ISO 8601, e não números."],
        ["re:\\n\\s+proximoCursor:\\n\\s+type: string\\n\\s+nullable: true", "", "A resposta não devolve o cursor da próxima página."],
      ], "criar"),
    ]],
    ["Etapa 4. Evolução: processamento assíncrono", ["Os erros seguem application/problem+json, com um código de negócio.", "Algumas transferências levam segundos. A API passa a aceitar o pedido e processar depois: o cliente acompanha pela consulta."], [
      PROBLEMA("codigo:\n  type: string\n  description: Código de negócio, como SALDO_INSUFICIENTE", "O campo codigo identifica o erro de negócio."),
      DC("assincrono", "paths", "Como mudar o POST para o processamento assíncrono?", [`
        /transferencias:
          get:
            operationId: listarTransferencias
            parameters:
              - name: de
                in: query
                schema:
                  type: string
                  format: date-time
              - name: ate
                in: query
                schema:
                  type: string
                  format: date-time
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
                description: Página de transferências
                content:
                  application/json:
                    schema:
                      type: object
                      required: [itens]
                      properties:
                        itens:
                          type: array
                          items:
                            $ref: '#/components/schemas/Transferencia'
                        proximoCursor:
                          type: string
                          nullable: true
          post:
            operationId: criarTransferencia
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/TransferenciaNova'
            responses:
              '202':
                description: Pedido aceito. O resultado final sai pela consulta.
                headers:
                  Location:
                    schema:
                      type: string
                  Retry-After:
                    schema:
                      type: integer
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Transferencia'
              '422':
                description: Regra de negócio violada
                content:
                  application/problem+json:
                    schema:
                      $ref: '#/components/schemas/Problema'
      `, "202 Accepted indica que o pedido foi aceito mas não concluído. Location aponta o recurso a consultar e Retry-After sugere quando voltar."], [
        ["'202'", "'201'", "201 diz que o recurso está pronto. Para processamento posterior, use 202 Accepted."],
        ["re:\\n\\s+Location:\\n\\s+schema:\\n\\s+type: string", "", "Sem Location, o cliente não sabe qual recurso consultar para acompanhar o resultado."],
        ["re:\\n\\s+Retry-After:\\n\\s+schema:\\n\\s+type: integer", "", "Sem Retry-After, os clientes consultam sem parar e sobrecarregam a API."],
      ], "listar"),
    ]],
  ], "https://api.tupi.example/v1"),

  /* ---------- Clínica: agendamento ---------- */
  CT("contrato-clinica", "Monte o contrato: agendamento de consultas", "Dois usuários remarcam a mesma consulta. Como evitar perder uma alteração?", "rest-e-contratos", "Intermediário",
    "A Clínica Vida quer que o site e o app agendem consultas. O contrato começa com o básico e, depois, a recepção e o paciente passam a remarcar ao mesmo tempo, e uma alteração apaga a outra.", "API de Agendamentos da Clínica Vida", [
    ["Etapa 1. Agendar e consultar", ["Um paciente agenda uma consulta com um médico em um horário.", "A consulta pode ser consultada pelo id."], [
      DC("criar", "paths", "Como descrever o agendamento?", [`
        /consultas:
          post:
            operationId: agendarConsulta
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/ConsultaNova'
            responses:
              '201':
                description: Consulta agendada
                headers:
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Consulta'
              '409':
                description: Horário indisponível
      `, "201 com Location na criação, e 409 para o conflito de horário."], [
        ["'409'", "'500'", "Um horário ocupado é um conflito (409), e não um erro do servidor."],
        ["'201'", "'204'", "Criar devolve 201 com o recurso, e 204 não tem corpo."],
        ["post:", "get:", "Agendar cria um recurso. Isso pede POST."],
      ]),
      DC("buscar", "paths", "E a consulta pelo id?", [`
        /consultas/{id}:
          get:
            operationId: buscarConsulta
            parameters:
              - name: id
                in: path
                required: true
                schema:
                  type: string
            responses:
              '200':
                description: A consulta
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Consulta'
              '404':
                description: Consulta não encontrada
      `, "Caminho com id obrigatório e 404 documentado."], [
        ["in: path", "in: header", "O id do recurso vai no caminho da URL."],
        ["required: true\n", "", "Parâmetros de caminho são sempre obrigatórios."],
        ["$ref: '#/components/schemas/Consulta'", "type: string", "A resposta deveria descrever o objeto Consulta, e não um texto."],
      ]),
    ]],
    ["Etapa 2. Modelar a consulta", ["O horário de início é uma data e hora, e a duração é de 15, 30, 45 ou 60 minutos.", "O id e o status são do servidor: agendada, confirmada, cancelada ou realizada."], [
      DC("entrada", "schemas", "Qual o schema da consulta enviada?", [`
        ConsultaNova:
          type: object
          required: [pacienteId, medicoId, inicio, duracaoMinutos]
          properties:
            pacienteId:
              type: string
            medicoId:
              type: string
            inicio:
              type: string
              format: date-time
            duracaoMinutos:
              type: integer
              enum: [15, 30, 45, 60]
      `, "Enum fechado para a duração e date-time para o início."], [
        ["re:\\n\\s+enum: \\[15, 30, 45, 60\\]", "\n              minimum: 1", "Uma duração livre aceita 1 minuto ou 600, e a clínica só trabalha com blocos de 15, 30, 45 e 60."],
        ["format: date-time", "format: date", "Sem a hora, não dá para agendar um horário. Use date-time."],
        ["required: [pacienteId, medicoId, inicio, duracaoMinutos]", "required: [pacienteId]", "Todos os quatro campos são indispensáveis para agendar."],
      ]),
      DC("saida", "schemas", "E o schema devolvido?", [`
        Consulta:
          allOf:
            - $ref: '#/components/schemas/ConsultaNova'
            - type: object
              required: [id, status]
              properties:
                id:
                  type: string
                  readOnly: true
                status:
                  type: string
                  enum: [agendada, confirmada, cancelada, realizada]
      `, "Reaproveita a entrada, id somente leitura e status como enum."], [
        ["re:\\n\\s+enum: \\[agendada.*?\\]", "", "Sem enum, o status é livre e os clientes não sabem os valores possíveis."],
        ["readOnly: true", "writeOnly: true", "writeOnly esconderia o id nas respostas, justamente onde ele é necessário."],
        ["- $ref: '#/components/schemas/ConsultaNova'", "- type: object", "Perdeu a reutilização, e os campos da consulta não aparecem na resposta."],
      ]),
    ]],
    ["Etapa 3. Segurança e agenda", ["OAuth 2.0 com os escopos agenda:ler e agenda:escrever.", "A recepção lista as consultas de um médico em um dia, com paginação por cursor."], [
      OAUTH("auth.clinicavida.example", "authorizationCode", [["agenda:ler", "Ver consultas"], ["agenda:escrever", "Agendar e remarcar"]]),
      SEC(["agenda:ler", "agenda:escrever"]),
      DC("listar", "paths", "Como incluir a agenda do médico sem perder o POST?", [`
        /consultas:
          get:
            operationId: listarConsultas
            parameters:
              - name: medicoId
                in: query
                required: true
                schema:
                  type: string
              - name: dia
                in: query
                required: true
                schema:
                  type: string
                  format: date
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
                description: Consultas do dia
                content:
                  application/json:
                    schema:
                      type: object
                      required: [itens]
                      properties:
                        itens:
                          type: array
                          items:
                            $ref: '#/components/schemas/Consulta'
                        proximoCursor:
                          type: string
                          nullable: true
          post:
            operationId: agendarConsulta
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/ConsultaNova'
            responses:
              '201':
                description: Consulta agendada
                headers:
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Consulta'
              '409':
                description: Horário indisponível
      `, "O médico e o dia são obrigatórios na listagem (a agenda precisa de um recorte), e o POST continua na rota."], [
        ["re:\\n  post:.*$", "", "Perdeu o POST: o agendamento sumiu do contrato."],
        ["re:(name: medicoId\\n\\s+in: query\\n\\s+)required: true\\n\\s+", "$1", "Sem o médico, a rota devolveria todas as consultas da clínica de uma vez."],
        ["format: date\n", "format: time\n", "O dia é uma data (format: date), e não uma hora."],
      ], "criar"),
    ]],
    ["Etapa 4. Evolução: remarcar sem sobrescrever", ["Erros em application/problem+json.", "A consulta pode ser remarcada (PATCH), mas se a recepção e o paciente alterarem ao mesmo tempo, a segunda alteração não pode apagar a primeira."], [
      PROBLEMA("", "Também serve para o 412 e o 428 da remarcação."),
      DC("remarcar", "paths", "Como proteger a remarcação com concorrência otimista?", [`
        /consultas/{id}:
          get:
            operationId: buscarConsulta
            parameters:
              - name: id
                in: path
                required: true
                schema:
                  type: string
            responses:
              '200':
                description: A consulta
                headers:
                  ETag:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Consulta'
              '404':
                description: Consulta não encontrada
          patch:
            operationId: remarcarConsulta
            parameters:
              - name: id
                in: path
                required: true
                schema:
                  type: string
              - name: If-Match
                in: header
                required: true
                schema:
                  type: string
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    type: object
                    properties:
                      inicio:
                        type: string
                        format: date-time
            responses:
              '200':
                description: Consulta remarcada
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Consulta'
              '412':
                description: A consulta mudou desde a leitura
                content:
                  application/problem+json:
                    schema:
                      $ref: '#/components/schemas/Problema'
              '428':
                description: Falta o If-Match
                content:
                  application/problem+json:
                    schema:
                      $ref: '#/components/schemas/Problema'
      `, "O GET devolve o ETag, e o PATCH exige If-Match. Se a versão mudou, a API responde 412 e ninguém sobrescreve ninguém."], [
        ["re:\\n\\s+ETag:\\n\\s+schema:\\n\\s+type: string", "", "Sem o ETag na leitura, o cliente não tem a versão para enviar no If-Match."],
        ["re:(name: If-Match\\n\\s+in: header\\n\\s+)required: true\\n\\s+", "$1", "Se o If-Match for opcional, a proteção só vale para quem se lembrar de enviá-lo."],
        ["'412'", "'409'", "A falha de precondição tem o seu próprio código: 412 Precondition Failed."],
      ], "buscar"),
    ]],
  ], "https://api.clinicavida.example/v1"),

  /* ---------- E-commerce: catálogo ---------- */
  CT("contrato-catalogo", "Monte o contrato: catálogo de produtos", "Uma API de leitura pesada que precisa de cache.", "cache", "Intermediário",
    "A Loja Aurora tem um catálogo consultado milhões de vezes por dia. O contrato começa simples, e quando o tráfego explode, o time precisa descrever o cache HTTP para a CDN e para os apps.", "API de Catálogo da Loja Aurora", [
    ["Etapa 1. Cadastrar e consultar produtos", ["O time de catálogo cadastra um produto.", "Qualquer cliente consulta um produto pelo id."], [
      DC("criar", "paths", "Como descrever o cadastro?", [`
        /produtos:
          post:
            operationId: criarProduto
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/ProdutoNovo'
            responses:
              '201':
                description: Produto cadastrado
                headers:
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Produto'
              '400':
                description: Dados inválidos
      `, "Cadastro por POST na coleção, com 201 e Location."], [
        ["post:", "put:", "PUT substitui um recurso de id conhecido. Cadastrar em uma coleção é POST."],
        ["'201'", "'202'", "O produto é criado na hora: 201, e não 202."],
        ["required: true\n", "", "Sem a obrigatoriedade do corpo, uma requisição vazia seria válida."],
      ]),
      DC("buscar", "paths", "E a consulta pelo id?", [`
        /produtos/{id}:
          get:
            operationId: buscarProduto
            parameters:
              - name: id
                in: path
                required: true
                schema:
                  type: string
            responses:
              '200':
                description: O produto
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Produto'
              '404':
                description: Produto não encontrado
      `, "Id obrigatório no caminho e 404 documentado."], [
        ["in: path", "in: query", "O id identifica o recurso, e fica no caminho."],
        ["'404'", "'410'", "Um produto que não existe é um 404. O 410 indica algo que existiu e foi removido de vez."],
        ["required: true\n", "", "Parâmetros de caminho precisam ser obrigatórios."],
      ]),
    ]],
    ["Etapa 2. Modelar o produto", ["Nome, preço em centavos (inteiro) e categoria: moda, casa, eletronicos ou livros.", "O id e a data de atualização são do servidor."], [
      DC("entrada", "schemas", "Qual o schema do produto enviado?", [`
        ProdutoNovo:
          type: object
          required: [nome, precoCentavos, categoria]
          properties:
            nome:
              type: string
              minLength: 1
              maxLength: 120
            precoCentavos:
              type: integer
              minimum: 0
            categoria:
              type: string
              enum: [moda, casa, eletronicos, livros]
      `, "Texto com limites, preço inteiro e categoria como enum."], [
        ["type: integer", "type: number", "Preço em decimal sofre com arredondamento. Use inteiros em centavos."],
        ["re:\\n\\s+enum: \\[moda.*?\\]", "", "Sem enum, qualquer texto vira categoria e o catálogo se fragmenta."],
        ["              maxLength: 120\n", "", "Sem o tamanho máximo, um nome gigante entra no catálogo."],
      ]),
      DC("saida", "schemas", "E o schema devolvido?", [`
        Produto:
          allOf:
            - $ref: '#/components/schemas/ProdutoNovo'
            - type: object
              required: [id, atualizadoEm]
              properties:
                id:
                  type: string
                  readOnly: true
                atualizadoEm:
                  type: string
                  format: date-time
                  readOnly: true
      `, "Reaproveita a entrada e marca como somente leitura o que o servidor define."], [
        ["format: date-time", "format: date", "A atualização tem hora: use date-time."],
        ["- $ref: '#/components/schemas/ProdutoNovo'", "- type: object", "Sem reaproveitar, o produto devolvido perde o nome, o preço e a categoria."],
        ["re:(id:\\n\\s+type: string\\n\\s+)readOnly: true", "$1writeOnly: true", "writeOnly esconderia o id nas respostas."],
      ]),
    ]],
    ["Etapa 3. Segurança e navegação", ["A leitura é pública, e a escrita exige OAuth 2.0 com o escopo catalogo:escrever.", "Qualquer cliente lista produtos por categoria, com paginação por cursor."], [
      OAUTH("auth.aurora.example", "clientCredentials", [["catalogo:escrever", "Cadastrar e alterar produtos"]]),
      DC("global", "top", "Como exigir a autenticação só onde faz sentido?", [`
        security:
          - oauth2: [catalogo:escrever]
      `, "O padrão da API exige o escopo de escrita, e as operações de leitura vão sobrescrever com security: []."], [
        ["security:\n  - oauth2: [catalogo:escrever]", "security: []", "Sem nenhuma exigência no padrão, a escrita fica aberta a qualquer um."],
        ["oauth2:", "chave:", "Referencia um esquema que não existe no contrato."],
        ["re:security:\\n  - oauth2: \\[.*\\]", "securityScheme: oauth2", "Esse campo não existe no OpenAPI."],
      ]),
      DC("listar", "paths", "Como incluir a listagem pública, sem perder o POST?", [`
        /produtos:
          get:
            operationId: listarProdutos
            security: []
            parameters:
              - name: categoria
                in: query
                schema:
                  type: string
                  enum: [moda, casa, eletronicos, livros]
              - name: limite
                in: query
                schema:
                  type: integer
                  minimum: 1
                  maximum: 100
                  default: 24
              - name: cursor
                in: query
                schema:
                  type: string
            responses:
              '200':
                description: Página de produtos
                content:
                  application/json:
                    schema:
                      type: object
                      required: [itens]
                      properties:
                        itens:
                          type: array
                          items:
                            $ref: '#/components/schemas/Produto'
                        proximoCursor:
                          type: string
                          nullable: true
          post:
            operationId: criarProduto
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/ProdutoNovo'
            responses:
              '201':
                description: Produto cadastrado
                headers:
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Produto'
              '400':
                description: Dados inválidos
      `, "security: [] na leitura torna a listagem pública, e o POST continua com a exigência padrão."], [
        ["            security: []\n", "", "Sem security: [] na operação, a listagem herda a exigência global e deixa de ser pública."],
        ["re:\\n  post:.*$", "", "Perdeu o POST: o cadastro sumiu do contrato."],
        ["maximum: 100", "maximum: 100000", "Um teto de 100 mil itens por página derruba a CDN e os clientes."],
      ], "criar"),
    ]],
    ["Etapa 4. Evolução: cache HTTP", ["Erros em application/problem+json.", "O app consulta o mesmo produto várias vezes por minuto. A API deve permitir cache e revalidação (304) sem reenviar o corpo."], [
      PROBLEMA(),
      DC("cache", "paths", "Como descrever o cache na consulta por id?", [`
        /produtos/{id}:
          get:
            operationId: buscarProduto
            security: []
            parameters:
              - name: id
                in: path
                required: true
                schema:
                  type: string
              - name: If-None-Match
                in: header
                schema:
                  type: string
            responses:
              '200':
                description: O produto
                headers:
                  ETag:
                    schema:
                      type: string
                  Cache-Control:
                    schema:
                      type: string
                      example: public, max-age=60
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Produto'
              '304':
                description: Não modificado
              '404':
                description: Produto não encontrado
                content:
                  application/problem+json:
                    schema:
                      $ref: '#/components/schemas/Problema'
      `, "ETag e Cache-Control na resposta, If-None-Match na requisição e 304 sem corpo quando nada mudou."], [
        ["re:\\n\\s+'304':\\n\\s+description: Não modificado", "", "Sem o 304 documentado, os clientes não sabem que podem revalidar sem baixar o corpo."],
        ["name: If-None-Match", "name: If-Match", "If-Match é para escritas condicionais. A revalidação de leitura usa If-None-Match."],
        ["example: public, max-age=60", "example: no-store", "no-store proíbe o cache, o contrário do que se quer para um catálogo público."],
      ], "buscar"),
    ]],
  ], "https://api.aurora.example/v1"),
];
