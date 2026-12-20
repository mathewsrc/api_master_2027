import type { PracticeItem } from "./types";
import { CT, DC, PROBLEMA, OAUTH, SEC } from "./practice-ct-h";

export const CONTRATOS_4: PracticeItem[] = [
  /* ---------- Educação: matrículas ---------- */
  CT("contrato-matriculas", "Monte o contrato: matrículas de uma escola", "Atualizações parciais e erros de validação por campo.", "erros-problem-json", "Intermediário",
    "O Colégio Horizonte quer que a secretaria e o portal dos pais gerenciem matrículas. O contrato começa simples, e depois precisa de atualizações parciais (trancar uma matrícula) e erros de validação claros.", "API de Matrículas do Colégio Horizonte", [
    ["Etapa 1. Matricular e consultar", ["A secretaria matricula um aluno em uma turma.", "Uma matrícula pode ser consultada pelo id."], [
      DC("criar", "paths", "Como descrever a matrícula?", [`
        /matriculas:
          post:
            operationId: criarMatricula
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/MatriculaNova'
            responses:
              '201':
                description: Matrícula criada
                headers:
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Matricula'
              '409':
                description: O aluno já está matriculado na turma
      `, "Criação por POST, 201 com Location e 409 para duplicidade."], [
        ["'409'", "'404'", "Uma matrícula duplicada é um conflito (409). O 404 diz que algo não existe."],
        ["post:", "get:", "Matricular cria um recurso, o que pede POST."],
        ["required: true\n", "", "O corpo precisa ser obrigatório."],
      ]),
      DC("buscar", "paths", "E a consulta pelo id?", [`
        /matriculas/{id}:
          get:
            operationId: buscarMatricula
            parameters:
              - name: id
                in: path
                required: true
                schema:
                  type: string
            responses:
              '200':
                description: A matrícula
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Matricula'
              '404':
                description: Matrícula não encontrada
      `, "Id obrigatório no caminho e 404 documentado."], [
        ["in: path", "in: query", "O id do recurso fica no caminho."],
        ["required: true\n", "", "Parâmetros de caminho precisam ser obrigatórios."],
        ["re:\\n\\s+'404':.*$", "", "Falta o 404 para uma matrícula que não existe."],
      ]),
    ]],
    ["Etapa 2. Modelar a matrícula", ["Aluno, turma e o aceite dos termos (obrigatório, sempre verdadeiro).", "O id, o status (ativa, trancada, cancelada ou concluida) e a data de criação são do servidor."], [
      DC("entrada", "schemas", "Qual o schema enviado?", [`
        MatriculaNova:
          type: object
          required: [alunoId, turmaId, aceiteTermos]
          properties:
            alunoId:
              type: string
            turmaId:
              type: string
            aceiteTermos:
              type: boolean
              enum: [true]
      `, "O aceite é obrigatório e só aceita o valor true."], [
        ["re:\\n\\s+enum: \\[true\\]", "", "Sem a restrição, aceiteTermos: false também seria uma matrícula válida."],
        ["required: [alunoId, turmaId, aceiteTermos]", "required: [alunoId, turmaId]", "O aceite dos termos é obrigatório, e precisa constar em required."],
        ["type: boolean", "type: string", "O aceite é um booleano, e não um texto."],
      ]),
      DC("saida", "schemas", "E o schema devolvido?", [`
        Matricula:
          allOf:
            - $ref: '#/components/schemas/MatriculaNova'
            - type: object
              required: [id, status, criadaEm]
              properties:
                id:
                  type: string
                  readOnly: true
                status:
                  type: string
                  enum: [ativa, trancada, cancelada, concluida]
                criadaEm:
                  type: string
                  format: date-time
                  readOnly: true
      `, "Reaproveita a entrada, com status em enum e a data em date-time."], [
        ["re:\\n\\s+enum: \\[ativa.*?\\]", "", "Sem enum, o status é texto livre."],
        ["format: date-time", "format: date", "A criação tem hora, e precisa de date-time."],
        ["- $ref: '#/components/schemas/MatriculaNova'", "- type: object", "Sem reaproveitar, a resposta perde o aluno e a turma."],
      ]),
    ]],
    ["Etapa 3. Segurança e consulta", ["OAuth 2.0 com os escopos matriculas:ler e matriculas:escrever.", "A secretaria lista matrículas por turma e status, com paginação por cursor."], [
      OAUTH("auth.horizonte.example", "authorizationCode", [["matriculas:ler", "Ver matrículas"], ["matriculas:escrever", "Criar e alterar matrículas"]]),
      SEC(["matriculas:ler", "matriculas:escrever"]),
      DC("listar", "paths", "Como incluir a listagem sem perder o POST?", [`
        /matriculas:
          get:
            operationId: listarMatriculas
            parameters:
              - name: turmaId
                in: query
                schema:
                  type: string
              - name: status
                in: query
                schema:
                  type: string
                  enum: [ativa, trancada, cancelada, concluida]
              - name: limite
                in: query
                schema:
                  type: integer
                  minimum: 1
                  maximum: 100
                  default: 30
              - name: cursor
                in: query
                schema:
                  type: string
            responses:
              '200':
                description: Página de matrículas
                content:
                  application/json:
                    schema:
                      type: object
                      required: [itens]
                      properties:
                        itens:
                          type: array
                          items:
                            $ref: '#/components/schemas/Matricula'
                        proximoCursor:
                          type: string
                          nullable: true
          post:
            operationId: criarMatricula
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/MatriculaNova'
            responses:
              '201':
                description: Matrícula criada
                headers:
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Matricula'
              '409':
                description: O aluno já está matriculado na turma
      `, "Dois filtros opcionais, o limite com teto, o cursor na resposta e o POST preservado."], [
        ["re:\\n  post:.*$", "", "Perdeu o POST: matricular sumiu do contrato."],
        ["re:\\n\\s+enum: \\[ativa, trancada, cancelada, concluida\\]", "", "O filtro de status precisa do mesmo enum do schema."],
        ["re:\\n\\s+maximum: 100", "", "Sem teto, um cliente pede todas as matrículas de uma vez."],
      ], "criar"),
    ]],
    ["Etapa 4. Evolução: atualização parcial e validação", ["Erros de validação devolvem a lista de campos com problema, em application/problem+json.", "A secretaria precisa trancar ou cancelar uma matrícula sem reenviar o objeto inteiro (atualização parcial)."], [
      PROBLEMA("erros:\n  type: array\n  items:\n    type: object\n    properties:\n      campo:\n        type: string\n      mensagem:\n        type: string", "O array erros detalha cada campo inválido."),
      DC("patch", "paths", "Como descrever a atualização parcial do status?", [`
        /matriculas/{id}:
          get:
            operationId: buscarMatricula
            parameters:
              - name: id
                in: path
                required: true
                schema:
                  type: string
            responses:
              '200':
                description: A matrícula
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Matricula'
              '404':
                description: Matrícula não encontrada
          patch:
            operationId: atualizarMatricula
            parameters:
              - name: id
                in: path
                required: true
                schema:
                  type: string
            requestBody:
              required: true
              content:
                application/merge-patch+json:
                  schema:
                    type: object
                    properties:
                      status:
                        type: string
                        enum: [ativa, trancada, cancelada]
            responses:
              '200':
                description: Matrícula atualizada
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Matricula'
              '422':
                description: Alteração inválida
                content:
                  application/problem+json:
                    schema:
                      $ref: '#/components/schemas/Problema'
      `, "PATCH com merge-patch+json altera só o que foi enviado, e o 422 devolve o erro de validação no formato padrão."], [
        ["patch:", "put:", "PUT substitui o recurso inteiro. Para alterar só um campo, use PATCH."],
        ["application/merge-patch+json", "application/json", "O JSON Merge Patch tem o seu próprio media type: application/merge-patch+json."],
        ["re:\\n\\s+'422':.*$", "", "Sem o 422, o contrato esconde o erro de validação que o cliente vai receber."],
      ], "buscar"),
    ]],
  ], "https://api.horizonte.example/v1"),

  /* ---------- IoT agrícola: leituras de sensores ---------- */
  CT("contrato-sensores", "Monte o contrato: sensores de uma fazenda", "Telemetria em lote, com sucesso parcial.", "filas-e-eventos", "Avançado",
    "A AgroSense instala sensores de umidade e temperatura em fazendas. No início, cada sensor envia uma leitura por chamada. Com milhares de sensores, o time precisa de envio em lote e de respostas que digam o que deu certo e o que não deu.", "API de Telemetria da AgroSense", [
    ["Etapa 1. Enviar e consultar leituras", ["O sensor envia uma leitura.", "O painel consulta a última leitura de um sensor."], [
      DC("criar", "paths", "Como descrever o envio da leitura?", [`
        /leituras:
          post:
            operationId: registrarLeitura
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/LeituraNova'
            responses:
              '201':
                description: Leitura registrada
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Leitura'
              '400':
                description: Leitura inválida
      `, "POST com corpo obrigatório e 201."], [
        ["post:", "get:", "Enviar uma leitura cria um registro, o que pede POST."],
        ["'201'", "'204'", "O servidor devolve a leitura registrada, com 201, e não uma resposta vazia."],
        ["required: true\n", "", "O corpo precisa ser obrigatório."],
      ]),
      DC("buscar", "paths", "E a última leitura de um sensor?", [`
        /sensores/{id}/leituras/ultima:
          get:
            operationId: buscarUltimaLeitura
            parameters:
              - name: id
                in: path
                required: true
                schema:
                  type: string
            responses:
              '200':
                description: A última leitura
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Leitura'
              '404':
                description: Sensor sem leituras
      `, "O sensor é o recurso pai e a leitura mais recente é uma sub-rota, com 404 para sensor sem dados."], [
        ["in: path", "in: query", "O id do sensor está no caminho."],
        ["required: true\n", "", "Parâmetros de caminho precisam ser obrigatórios."],
        ["/sensores/{id}/leituras/ultima:", "/ultimaLeitura:", "Sem o sensor no caminho, a rota não diz de quem é a leitura."],
      ]),
    ]],
    ["Etapa 2. Modelar a leitura", ["Sensor, instante da medição, umidade (0 a 100%) e temperatura (-50 a 80 °C).", "O id e o instante de recebimento são do servidor."], [
      DC("entrada", "schemas", "Qual o schema da leitura enviada?", [`
        LeituraNova:
          type: object
          required: [sensorId, medidoEm, umidadePercentual]
          properties:
            sensorId:
              type: string
            medidoEm:
              type: string
              format: date-time
            umidadePercentual:
              type: number
              minimum: 0
              maximum: 100
            temperaturaC:
              type: number
              minimum: -50
              maximum: 80
      `, "Tipos corretos para as medições e limites físicos plausíveis."], [
        ["              maximum: 100\n", "", "Sem o máximo, uma umidade de 400% seria aceita."],
        ["format: date-time", "format: date", "A medição precisa do instante exato, e não só do dia."],
        ["re:(umidadePercentual:\\n\\s+type: )number", "$1string", "A medição é numérica. Como texto, exige conversões e aceita lixo."],
      ]),
      DC("saida", "schemas", "E o schema devolvido?", [`
        Leitura:
          allOf:
            - $ref: '#/components/schemas/LeituraNova'
            - type: object
              required: [id, recebidaEm]
              properties:
                id:
                  type: string
                  readOnly: true
                recebidaEm:
                  type: string
                  format: date-time
                  readOnly: true
      `, "Reaproveita a entrada, com os campos do servidor como somente leitura."], [
        ["format: date-time", "format: date", "O instante de recebimento tem hora."],
        ["- $ref: '#/components/schemas/LeituraNova'", "- type: object", "Perdeu a reutilização e os campos da leitura."],
        ["re:(id:\\n\\s+type: string\\n)\\s+readOnly: true\\n", "$1", "O id é do servidor, e precisa ser somente leitura."],
      ]),
    ]],
    ["Etapa 3. Segurança entre sistemas e histórico", ["Os sensores e o painel usam OAuth 2.0 entre sistemas, com escopos leituras:ler e leituras:escrever.", "O painel lista as leituras de um sensor em um período, com paginação por cursor."], [
      OAUTH("auth.agrosense.example", "clientCredentials", [["leituras:ler", "Consultar leituras"], ["leituras:escrever", "Enviar leituras"]]),
      SEC(["leituras:ler", "leituras:escrever"]),
      DC("listar", "paths", "Como incluir o histórico sem perder o POST?", [`
        /leituras:
          get:
            operationId: listarLeituras
            parameters:
              - name: sensorId
                in: query
                required: true
                schema:
                  type: string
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
                  maximum: 1000
                  default: 100
              - name: cursor
                in: query
                schema:
                  type: string
            responses:
              '200':
                description: Página de leituras
                content:
                  application/json:
                    schema:
                      type: object
                      required: [itens]
                      properties:
                        itens:
                          type: array
                          items:
                            $ref: '#/components/schemas/Leitura'
                        proximoCursor:
                          type: string
                          nullable: true
          post:
            operationId: registrarLeitura
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/LeituraNova'
            responses:
              '201':
                description: Leitura registrada
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Leitura'
              '400':
                description: Leitura inválida
      `, "O sensor é obrigatório no histórico, o período é opcional, e o POST permanece."], [
        ["re:\\n  post:.*$", "", "Perdeu o POST: enviar leituras sumiu do contrato."],
        ["re:(name: sensorId\\n\\s+in: query\\n\\s+)required: true\\n\\s+", "$1", "Sem o sensor, a rota devolveria as leituras de toda a fazenda."],
        ["re:(name: de\\n\\s+in: query\\n\\s+schema:\\n\\s+type: string\\n\\s+)format: date-time", "$1format: int64", "O período usa datas em ISO 8601."],
      ], "criar"),
    ]],
    ["Etapa 4. Evolução: envio em lote", ["Erros em application/problem+json.", "Os sensores passam a enviar até 500 leituras por chamada. A API processa o que for válido e informa o resultado de cada item."], [
      PROBLEMA("", "Também serve para o 413."),
      DC("lote", "paths", "Como descrever o envio em lote com sucesso parcial?", [`
        /leituras:
          get:
            operationId: listarLeituras
            parameters:
              - name: sensorId
                in: query
                required: true
                schema:
                  type: string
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
                  maximum: 1000
                  default: 100
              - name: cursor
                in: query
                schema:
                  type: string
            responses:
              '200':
                description: Página de leituras
                content:
                  application/json:
                    schema:
                      type: object
                      required: [itens]
                      properties:
                        itens:
                          type: array
                          items:
                            $ref: '#/components/schemas/Leitura'
                        proximoCursor:
                          type: string
                          nullable: true
          post:
            operationId: registrarLeituras
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    type: array
                    minItems: 1
                    maxItems: 500
                    items:
                      $ref: '#/components/schemas/LeituraNova'
            responses:
              '207':
                description: Resultado de cada leitura do lote
                content:
                  application/json:
                    schema:
                      type: array
                      items:
                        type: object
                        required: [indice, status]
                        properties:
                          indice:
                            type: integer
                          status:
                            type: integer
              '413':
                description: Lote grande demais
                content:
                  application/problem+json:
                    schema:
                      $ref: '#/components/schemas/Problema'
      `, "O corpo vira um array com tamanho máximo, e o 207 Multi-Status informa o resultado de cada item. O 413 cobre o lote grande demais."], [
        ["re:\\n\\s+maxItems: 500", "", "Sem o tamanho máximo, um lote gigante derruba a API."],
        ["'207'", "'201'", "Com sucesso parcial, um 201 mentiria sobre os itens que falharam. O 207 descreve cada resultado."],
        ["re:\\n\\s+'413':.*$", "", "Sem o 413, o contrato não diz o que acontece com um lote acima do limite."],
      ], "listar"),
    ]],
  ], "https://api.agrosense.example/v1"),

  /* ---------- Seguros: sinistros ---------- */
  CT("contrato-sinistros", "Monte o contrato: abertura de sinistros", "Envio de arquivos junto com um processo de negócio.", "rest-e-contratos", "Avançado",
    "A Seguradora Norte quer que os segurados abram sinistros pelo app. Depois do básico, o processo exige o envio de fotos e laudos, e o contrato precisa descrever o upload de arquivos.", "API de Sinistros da Seguradora Norte", [
    ["Etapa 1. Abrir e consultar", ["O segurado abre um sinistro para uma apólice.", "O segurado consulta o sinistro pelo id."], [
      DC("criar", "paths", "Como descrever a abertura do sinistro?", [`
        /sinistros:
          post:
            operationId: abrirSinistro
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/SinistroNovo'
            responses:
              '201':
                description: Sinistro aberto
                headers:
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Sinistro'
              '400':
                description: Dados inválidos
      `, "POST na coleção, corpo obrigatório, 201 com Location."], [
        ["'201'", "'200'", "Abrir um sinistro cria um recurso, com 201."],
        ["/sinistros:", "/abrirSinistro:", "O caminho nomeia o recurso, e não a ação."],
        ["required: true\n", "", "O corpo precisa ser obrigatório."],
      ]),
      DC("buscar", "paths", "E a consulta pelo id?", [`
        /sinistros/{id}:
          get:
            operationId: buscarSinistro
            parameters:
              - name: id
                in: path
                required: true
                schema:
                  type: string
            responses:
              '200':
                description: O sinistro
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Sinistro'
              '404':
                description: Sinistro não encontrado
      `, "Id obrigatório no caminho, com 404."], [
        ["in: path", "in: query", "O id do recurso fica no caminho."],
        ["required: true\n", "", "Parâmetros de caminho precisam ser obrigatórios."],
        ["$ref: '#/components/schemas/Sinistro'", "type: object", "A resposta precisa referenciar o schema Sinistro."],
      ]),
    ]],
    ["Etapa 2. Modelar o sinistro", ["A apólice, a data da ocorrência, uma descrição de até 2000 caracteres e o valor estimado em centavos.", "O servidor define o id, o protocolo e o status (aberto, em_analise, aprovado, negado ou pago)."], [
      DC("entrada", "schemas", "Qual o schema enviado?", [`
        SinistroNovo:
          type: object
          required: [apoliceId, ocorridoEm, descricao]
          properties:
            apoliceId:
              type: string
            ocorridoEm:
              type: string
              format: date
            descricao:
              type: string
              maxLength: 2000
            valorEstimadoCentavos:
              type: integer
              minimum: 0
      `, "A data da ocorrência é um date, o valor é inteiro em centavos, e a descrição tem limite."], [
        ["format: date\n", "format: date-time\n", "A ocorrência é registrada por dia. Exigir a hora complica o app sem necessidade."],
        ["type: integer", "type: number", "Dinheiro em decimal gera erros de arredondamento."],
        ["              maxLength: 2000\n", "", "Sem tamanho máximo, a descrição pode virar um arquivo disfarçado."],
      ]),
      DC("saida", "schemas", "E o schema devolvido?", [`
        Sinistro:
          allOf:
            - $ref: '#/components/schemas/SinistroNovo'
            - type: object
              required: [id, protocolo, status]
              properties:
                id:
                  type: string
                  readOnly: true
                protocolo:
                  type: string
                  readOnly: true
                status:
                  type: string
                  readOnly: true
                  enum: [aberto, em_analise, aprovado, negado, pago]
      `, "Reaproveita a entrada, e o servidor controla id, protocolo e status."], [
        ["re:\\n\\s+enum: \\[aberto.*?\\]", "", "Sem enum, o status é livre e os apps não sabem os valores."],
        ["re:(protocolo:\\n\\s+type: string\\n)\\s+readOnly: true\\n", "$1", "O protocolo é gerado pelo servidor, e precisa ser somente leitura."],
        ["- $ref: '#/components/schemas/SinistroNovo'", "- type: object", "A resposta perde os dados informados pelo segurado."],
      ]),
    ]],
    ["Etapa 3. Segurança e acompanhamento", ["OAuth 2.0 com os escopos sinistros:ler e sinistros:escrever.", "O segurado lista os seus sinistros, filtrando por status, com paginação por cursor."], [
      OAUTH("auth.seguradoranorte.example", "authorizationCode", [["sinistros:ler", "Ver sinistros"], ["sinistros:escrever", "Abrir sinistros"]]),
      SEC(["sinistros:ler", "sinistros:escrever"]),
      DC("listar", "paths", "Como incluir o acompanhamento sem perder o POST?", [`
        /sinistros:
          get:
            operationId: listarSinistros
            parameters:
              - name: status
                in: query
                schema:
                  type: string
                  enum: [aberto, em_analise, aprovado, negado, pago]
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
                description: Página de sinistros
                content:
                  application/json:
                    schema:
                      type: object
                      required: [itens]
                      properties:
                        itens:
                          type: array
                          items:
                            $ref: '#/components/schemas/Sinistro'
                        proximoCursor:
                          type: string
                          nullable: true
          post:
            operationId: abrirSinistro
            requestBody:
              required: true
              content:
                application/json:
                  schema:
                    $ref: '#/components/schemas/SinistroNovo'
            responses:
              '201':
                description: Sinistro aberto
                headers:
                  Location:
                    schema:
                      type: string
                content:
                  application/json:
                    schema:
                      $ref: '#/components/schemas/Sinistro'
              '400':
                description: Dados inválidos
      `, "Filtro por status, limite com teto, cursor e o POST preservado."], [
        ["re:\\n  post:.*$", "", "Perdeu o POST: abrir sinistros sumiu do contrato."],
        ["re:\\n\\s+maximum: 50", "", "Sem teto, o cliente pode pedir todos os sinistros de uma vez."],
        ["re:\\n\\s+proximoCursor:\\n\\s+type: string\\n\\s+nullable: true", "", "A resposta não devolve o cursor da próxima página."],
      ], "criar"),
    ]],
    ["Etapa 4. Evolução: envio de documentos", ["Erros em application/problem+json.", "O segurado anexa fotos, laudos e notas fiscais a um sinistro. Aceita-se apenas JPEG, PNG e PDF, e arquivos grandes demais são recusados."], [
      PROBLEMA("", "Também serve para o 413 e o 415."),
      DC("documentos", "paths", "Como descrever o upload do arquivo?", [`
        /sinistros/{id}/documentos:
          post:
            operationId: anexarDocumento
            parameters:
              - name: id
                in: path
                required: true
                schema:
                  type: string
            requestBody:
              required: true
              content:
                multipart/form-data:
                  schema:
                    type: object
                    required: [arquivo, tipo]
                    properties:
                      tipo:
                        type: string
                        enum: [foto, laudo, nota_fiscal]
                      arquivo:
                        type: string
                        format: binary
                  encoding:
                    arquivo:
                      contentType: image/jpeg, image/png, application/pdf
            responses:
              '201':
                description: Documento anexado
              '413':
                description: Arquivo grande demais
                content:
                  application/problem+json:
                    schema:
                      $ref: '#/components/schemas/Problema'
              '415':
                description: Tipo de arquivo não aceito
                content:
                  application/problem+json:
                    schema:
                      $ref: '#/components/schemas/Problema'
      `, "multipart/form-data com o arquivo binário, os tipos permitidos declarados no encoding e as respostas 413 e 415."], [
        ["multipart/form-data", "application/json", "Um arquivo binário não cabe em JSON sem codificá-lo em base64, que incha o tamanho em cerca de um terço."],
        ["contentType: image/jpeg, image/png, application/pdf", "contentType: '*/*'", "Aceitar qualquer tipo de arquivo abre a porta para executáveis e scripts."],
        ["re:\\n\\s+'415':.*$", "", "Sem o 415, o contrato não diz o que acontece com um tipo de arquivo não aceito."],
      ]),
    ]],
  ], "https://api.seguradoranorte.example/v1"),
];
