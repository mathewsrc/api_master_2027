import type { PracticeItem } from "./types";
import { m, f } from "./lessons/helpers";
import { C, M, O, S, Q, B, Z, D, A, L, W, MEM, DET, PA, ST, G, K, B2 } from "./practice-h";
import { nd, INC, WK, QZ } from "./practice-n-h";

export const NOVO_OPA: PracticeItem[] = [
  C("cards-opa-rego", "Cartas: OPA e Rego", "O modelo de decisão e a sintaxe.", "opa-rego-fundamentos", "Iniciante", [
    ["O que é o OPA?", "Um motor de políticas de uso geral: recebe um input, avalia as regras em Rego e devolve uma decisão."],
    ["O que é o input?", "O JSON enviado na consulta: quem pede, o quê e sobre qual recurso."],
    ["O que é o data?", "Os dados de apoio carregados no OPA, como papéis, tenants e permissões."],
    ["Para que serve default allow := false?", "Garante a negação por padrão: sem uma regra que case, a decisão é negar."],
    ["Como as condições se combinam no corpo de uma regra?", "Todas devem ser verdadeiras (E lógico)."],
    ["E várias regras com o mesmo nome?", "Formam um OU: basta uma ser verdadeira."],
    ["O que faz deny contains msg if { ... }?", "Acumula mensagens de violação em um conjunto, uma por caso que falha."],
    ["Como testar uma política?", "Com regras test_* em arquivos _test.rego e o comando opa test."],
  ]),
  C("cards-opa-autorizacao", "Cartas: OPA na autorização", "PEP, PDP, bundles e decision logs.", "opa-autorizacao-api", "Avançado", [
    ["O que é um PEP?", "O ponto que intercepta a requisição e aplica a decisão (Envoy, gateway, a própria API)."],
    ["O que é um PDP?", "O ponto que decide: o OPA."],
    ["Como o Envoy consulta o OPA?", "Pelo filtro ext_authz, com o plugin do OPA, usando o pacote envoy.authz."],
    ["O que são bundles?", "Pacotes de políticas e dados que o OPA baixa e atualiza sem redeploy dos serviços."],
    ["Para que servem os decision logs?", "Registrar cada decisão (input, resultado, versão) para auditoria e depuração."],
    ["O que é fail closed?", "Negar quando o OPA não responde, em vez de liberar."],
    ["Por que usar o tenant do token e não do corpo?", "O token é assinado e verificado, e o corpo é controlado pelo cliente."],
  ]),
  C("cards-opa-pipeline", "Cartas: políticas no pipeline", "Conftest, Terraform, Harness e Gatekeeper.", "opa-politicas-no-pipeline", "Avançado", [
    ["O que é o Conftest?", "Uma ferramenta que roda políticas Rego sobre arquivos de configuração (YAML, JSON, HCL)."],
    ["Como avaliar um plano do Terraform?", "Convertendo com terraform show -json e usando input.resource_changes."],
    ["O que são policy sets no Harness?", "Agrupamentos de políticas vinculados a eventos como on save e on run."],
    ["O que é o OPA Gatekeeper?", "Um admission controller do Kubernetes que aplica constraints escritas em Rego."],
    ["Por que começar o Gatekeeper em modo audit?", "Para ver o que seria bloqueado antes de aplicar o enforce."],
    ["Como tratar as exceções?", "De forma explícita, com dono e prazo, em um arquivo revisado."],
  ]),
  M("match-rego-sintaxe", "Combine: elementos do Rego", "Cada construção e o seu papel.", "opa-rego-fundamentos", "Iniciante", [
    ["default allow := false", "Nega por padrão"], ["allow if { ... }", "Concede o acesso quando o corpo é verdadeiro"], ["deny contains msg if { ... }", "Acumula as violações"], ["some p in coleção", "Itera sobre os elementos"], ["x in lista", "Testa a pertinência"],
  ]),
  M("match-opa-componentes", "Combine: componentes da autorização", "Papel de cada peça.", "opa-autorizacao-api", "Avançado", [
    ["PEP", "Aplica a decisão"], ["PDP", "Decide a partir da política"], ["Bundle", "Distribui política e dados"], ["Decision log", "Registra cada decisão"], ["ext_authz", "Filtro do Envoy que consulta o OPA"],
  ]),
  M("match-onde-aplicar-opa", "Combine: onde aplicar a política", "Cada camada com o seu alvo.", "opa-politicas-no-pipeline", "Avançado", [
    ["Conftest sobre o OpenAPI", "Contrato sem security ou operationId"], ["Conftest sobre o plano do Terraform", "Mudança de infraestrutura insegura"], ["Harness Policy as Code", "Pipeline sem scan ou aprovação"], ["Gatekeeper", "Objetos do Kubernetes fora do padrão"], ["OPA com Envoy", "Requisições à API em execução"],
  ]),
  O("ordem-opa-bundle", "Ordene: a política até o OPA", "O caminho de uma mudança de regra.", "opa-autorizacao-api", "Avançado", "Uma regra de autorização muda, e os sidecars precisam recebê-la.", [
    ["Alterar o Rego e os testes em um pull request", "A política é código e passa por revisão."], ["Rodar opa fmt, opa check e opa test no CI", "Erros e regressões aparecem antes."], ["Empacotar e assinar o bundle", "Garante a integridade."], ["Publicar o bundle no servidor ou no bucket", "Os sidecars o buscam daqui."], ["Conferir os decision logs e a versão ativa nos sidecars", "Confirma que a regra nova está valendo."],
  ]),
  O("ordem-conftest-terraform", "Ordene: validar o plano do Terraform", "Governança antes do apply.", "opa-politicas-no-pipeline", "Avançado", "O pipeline deve barrar mudanças de infraestrutura que violem a política.", [
    ["terraform plan -out=plan.tfplan", "Gera o que vai acontecer."], ["terraform show -json plan.tfplan > plan.json", "Converte o plano em JSON."], ["conftest test plan.json -p politicas/", "Avalia o plano com as regras em Rego."], ["Falhar o job se houver violações", "O PR não avança."], ["Só então rodar o apply, após a aprovação", "O apply vem depois da governança."],
  ]),
  O("ordem-rego-regra", "Ordene: escrever uma regra", "Do default ao teste.", "opa-rego-fundamentos", "Iniciante", "Você vai escrever a política de cancelamento de pedidos.", [
    ["Definir o input esperado e os dados", "A regra depende do que chega."], ["Escrever default allow := false", "Negar por padrão."], ["Escrever allow if com as condições", "Conceder só quando tudo for verdadeiro."], ["Escrever os testes de permissão e de negação", "Os casos de negação importam mais."], ["Rodar opa test e opa fmt", "Garante qualidade antes do merge."],
  ]),
  S("sort-rego-semantica", "Classifique: E ou OU no Rego", "Como as construções combinam.", "opa-rego-fundamentos", "Iniciante", "Em Rego, cada situação funciona como E ou como OU?", ["E (todas valem)", "OU (basta uma)"], [
    ["Duas linhas dentro do corpo de uma regra", 0, "As condições do corpo se combinam com E."], ["Duas regras allow separadas", 1, "Cada regra é uma alternativa."], ["Uma comparação e uma pertinência no mesmo corpo", 0, "Todas devem valer."], ["Duas definições de deny contains", 1, "Cada uma pode gerar a sua mensagem."], ["role == \"admin\" e tenant == recurso.tenant no corpo", 0, "As duas valem."], ["Papel admin em uma regra e papel dono em outra", 1, "Qualquer um dos caminhos concede."],
  ]),
  S("sort-opa-onde", "Classifique: PEP ou PDP?", "Quem faz o quê.", "opa-autorizacao-api", "Intermediário", "Cada responsabilidade é do PEP ou do PDP?", ["PEP", "PDP"], [
    ["Bloquear a requisição com 403", 0, "Quem aplica é o PEP."], ["Avaliar as regras em Rego", 1, "O OPA decide."], ["Montar o input com método, caminho e claims", 0, "O PEP prepara a consulta."], ["Carregar o bundle com a política", 1, "O PDP guarda as regras."], ["Decidir o que acontece quando o OPA não responde", 0, "É a política de falha do PEP."], ["Devolver a decisão e a razão", 1, "A saída do PDP."],
  ]),
  Q("rapido-rego", "Rápido: Rego", "Sintaxe e semântica.", "opa-rego-fundamentos", "Iniciante", 15, [
    ["Como negar por padrão?", ["default allow := false", "deny all", "allow = nothing", "default deny"], 0, "O default garante a negação."],
    ["Como juntar condições em uma regra?", ["Uma por linha no corpo (E)", "Com OR", "Com vírgula e ponto", "Com colchetes"], 0, "Linhas do corpo são um E."],
    ["O que é o input?", ["O JSON da consulta", "O bundle", "O log", "O arquivo de teste"], 0, "O que a aplicação envia ao OPA."],
    ["Como testar políticas?", ["opa test", "opa run --test-all-the-things", "rego check", "go test"], 0, "Regras test_* em _test.rego."],
    ["O que o operador in faz?", ["Testa a pertinência", "Importa um pacote", "Define uma variável", "Itera sempre"], 0, "x in lista."],
    ["Qual a saída comum de uma política de validação?", ["Um conjunto de mensagens de violação", "Um número", "Um arquivo", "Um token"], 0, "deny contains msg."],
    ["Onde ficam os papéis e permissões?", ["Em data", "No input sempre", "No código da API", "No log"], 0, "Dados mudam sem mexer nas regras."],
  ]),
  Q("rapido-opa-authz", "Rápido: OPA na API", "PEP, PDP e falhas.", "opa-autorizacao-api", "Avançado", 15, [
    ["Qual o padrão seguro quando o OPA falha?", ["Negar (fail closed)", "Liberar", "Repetir sempre", "Ignorar"], 0, "Liberar abre a API quando o OPA cai."],
    ["Onde o tenant deve vir?", ["Do token verificado", "Do corpo da requisição", "Do header X-Tenant", "Da query"], 0, "O cliente não controla o token assinado."],
    ["O que são bundles?", ["Pacotes de política e dados", "Imagens de contêiner", "Tokens", "Logs"], 0, "Atualizam o OPA sem redeploy."],
    ["Por que mascarar os decision logs?", ["Evitar dados sensíveis nos logs", "Reduzir o custo", "Acelerar", "Compactar"], 0, "O input pode ter dados pessoais."],
    ["Como consultar com baixa latência?", ["OPA local, como sidecar", "Um OPA em outro continente", "Um banco", "Um e-mail"], 0, "Consulta por localhost."],
    ["Qual a função do ext_authz?", ["Consultar o OPA a cada requisição no Envoy", "Cifrar o tráfego", "Balancear carga", "Cachear"], 0, "É o filtro de autorização externa."],
    ["Autenticar é o mesmo que autorizar?", ["Não", "Sim", "Só em APIs REST", "Só com OPA"], 0, "Um token válido não diz que o recurso pode ser acessado."],
  ]),
  B("bug-rego-sem-default", "Caça ao bug: a política que libera", "Falhas de segurança em uma regra de acesso.", "opa-rego-fundamentos", "Intermediário", "Uma revisão de segurança encontrou acessos indevidos nesta política.", "rego", [
    "package api.authz", "", "allow if {", "  input.method == \"GET\"", "}", "", "allow if {", "  input.user.role == \"admin\"", "}", "", "allow if {", "  input.resource.tenant == input.body.tenant", "}",
  ], [["input.method == \"GET\"", "Todo GET é permitido, sem olhar o usuário nem o recurso."], ["input.body.tenant", "O tenant vem do corpo, controlado pelo cliente. Use o do token."], ["package api.authz", "Falta o default allow := false, e a regra deve negar de modo explícito quando nada casa."]]),
  B("bug-rego-openapi", "Caça ao bug: política do OpenAPI", "Falhas em uma regra do Conftest.", "opa-politicas-no-pipeline", "Avançado", "A regra deveria reprovar operações sem security, mas aprova tudo.", "rego", [
    "package main", "", "deny contains msg if {", "  some path, item in input.paths", "  some method, op in item", "  not op.security", "  msg := sprintf(\"%s sem security\", [path])", "}", "", "deny contains msg if {", "  input.openapi == \"3.0.3\"", "  msg := \"versão antiga\"", "}",
  ], [["not op.security", "Não considera o security global: operações herdam o de nível superior, o que gera falsos positivos."], ["input.openapi == \"3.0.3\"", "A regra reprova qualquer contrato 3.0.3, em vez de uma condição de fato."], ["msg := sprintf", "A mensagem não inclui o método, e isso dificulta localizar a operação."]]),
  B("bug-rego-envoy", "Caça ao bug: a política do Envoy", "Falhas no pacote envoy.authz.", "opa-autorizacao-api", "Avançado", "O Envoy deixa passar requisições que deveriam ser negadas.", "rego", [
    "package envoy.authz", "", "default allow := true", "", "allow if {", "  input.attributes.request.http.method == \"GET\"", "}", "", "token := payload if {", "  [_, payload, _] := io.jwt.decode(bearer)", "}",
  ], [["default allow := true", "O padrão deve ser negar."], ["io.jwt.decode(bearer)", "O decode não verifica a assinatura. Use io.jwt.decode_verify."], ["== \"GET\"", "Libera todo GET sem checar o token."]]),
  Z("cloze-rego-allow", "Complete: a regra de acesso", "Preencha a política de cancelamento.", "opa-rego-fundamentos", "Iniciante", "Só um admin do mesmo tenant pode cancelar um pedido.", "rego", [
    "package pedidos.authz", "", "default allow := [[0]]", "", "allow if {", "  input.user.role == \"admin\"", "  input.user.tenant == input.resource.[[1]]", "}",
  ], ["false", "tenant"], ["true", "null", "owner", "id"], ["O default nega o que não casa.", "O tenant do usuário deve ser o do recurso."]),
  Z("cloze-rego-deny", "Complete: o deny do Conftest", "Uma regra para o OpenAPI.", "opa-politicas-no-pipeline", "Avançado", "Reprove operações sem operationId.", "rego", [
    "package main", "", "[[0]] contains msg if {", "  some path, item in input.paths", "  some method, op in item", "  not op.[[1]]", "  msg := sprintf(\"%s %s sem operationId\", [method, path])", "}",
  ], ["deny", "operationId"], ["allow", "warn", "summary", "tags"], ["No Conftest, o deny gera as violações.", "O campo verificado é o operationId."]),
  Z("cloze-opa-envoy", "Complete: o pacote do Envoy", "A política para o ext_authz.", "opa-autorizacao-api", "Avançado", "A regra consulta o método e o caminho.", "rego", [
    "package [[0]]", "", "default allow := false", "", "allow if {", "  input.attributes.request.http.[[1]] == \"GET\"", "  startswith(input.attributes.request.http.path, \"/catalogo\")", "}",
  ], ["envoy.authz", "method"], ["kong.authz", "verb", "api.authz", "action"], ["O plugin do OPA no Envoy usa o pacote envoy.authz.", "O método da requisição fica em http.method."]),
  Z("cloze-harness-policy", "Complete: a política do Harness", "Exige aprovação antes de produção.", "opa-politicas-no-pipeline", "Avançado", "O input é o pipeline em JSON.", "rego", [
    "package pipeline_environment", "", "deny contains msg if {", "  some stage in input.pipeline.stages", "  stage.stage.[[0]] == \"Deployment\"", "  not tem_aprovacao(stage)", "  msg := \"deploy sem [[1]]\"", "}",
  ], ["type", "aprovação"], ["name", "scan", "tags", "janela"], ["O tipo do stage identifica o deploy.", "A mensagem explica o que faltou."]),
  D("duelo-opa-authz", "Duelo: ataques à autorização", "Defesas com o OPA.", "opa-autorizacao-api", "Avançado", "Você protege uma API multi-tenant com o OPA.", [
    ["Um usuário troca o ID do pedido na URL para o de outro tenant.", "Regra que compara o tenant do token com o do recurso", "Autorização por objeto, no PDP.", [["Confiar no ID do corpo", "O cliente controla."], ["Esconder os IDs", "Obscuridade."]]],
    ["Um atacante derruba o OPA para a API liberar tudo.", "Fail closed: negar quando o OPA não responde", "O padrão seguro nega.", [["failure_mode_allow: true", "Libera sem controle."], ["Cache infinito da decisão", "Mantém decisões velhas."]]],
    ["Um token forjado com um tenant de outra empresa chega à API.", "Verificar assinatura, emissor e expiração com decode_verify", "O token só vale se for válido.", [["Só decodificar o JWT", "Aceita um forjado."], ["Aceitar qualquer emissor", "Qualquer um assina."]]],
    ["Uma política velha continua ativa depois de uma correção urgente.", "Bundles assinados e monitoramento da versão ativa", "A correção chega aos sidecars e fica visível.", [["Esperar o próximo deploy dos serviços", "Lento."], ["Editar o sidecar à mão", "Inconsistente."]]],
  ]),
  D("duelo-opa-governanca", "Duelo: governança por política", "Defesas no pipeline.", "opa-politicas-no-pipeline", "Avançado", "Você implanta a política como código na empresa.", [
    ["Um time contorna o pipeline e aplica direto no cluster com kubectl.", "Gatekeeper no cluster como última barreira", "Barra o que passar por fora.", [["Pedir com educação", "Não é controle."], ["Esconder o kubeconfig", "Não vale para quem já o tem."]]],
    ["Uma mudança do Terraform abre um bucket ao público.", "Avaliar o plano com o Conftest antes do apply", "A mudança real é checada.", [["Revisar o código por olho", "Falha."], ["Corrigir depois do incidente", "Tarde."]]],
    ["A política é rígida e um time cria exceções informais.", "Fluxo de exceção explícito, com dono e prazo", "A exceção fica visível e expira.", [["Desligar a política", "Perde o controle."], ["Ignorar", "As exceções viram a regra."]]],
    ["Uma política nova bloqueia deploys legítimos em produção.", "Primeiro em modo audit, depois enforce", "Mostra o impacto antes de bloquear.", [["Ativar em produção direto", "Para os times."], ["Nunca ativar", "Sem efeito."]]],
  ]),
  A("arq-opa-plataforma", "Arquitetura: a plataforma de políticas", "Monte a governança de uma empresa de APIs.", "opa-politicas-no-pipeline", "Avançado", "Metas: reduzir contratos sem segurança, mudanças de infraestrutura inseguras e acessos indevidos.", [
    ["Contratos sem security", "por mês", 15, 0, "max"], ["Mudanças de infraestrutura inseguras", "por mês", 8, 1, "max"], ["Acessos indevidos por objeto", "por mês", 20, 2, "max"],
  ], [
    ["Conftest com regras do OpenAPI no CI", "Barra o contrato antes do merge", "shield", [-15, 0, 0]], ["Plano do Terraform avaliado pelo OPA", "Barra a infraestrutura antes do apply", "doc", [0, -7, 0]], ["OPA como PDP local nas APIs", "Autorização por objeto central", "key", [0, 0, -18]], ["Gatekeeper no cluster", "Última barreira no Kubernetes", "gateway", [0, -1, 0]], ["Decision logs e alertas", "Detecta o que escapou", "monitor", [0, 0, -1]],
  ]),
  L("log-opa-decisao", "Log: a decisão negada", "Entenda por que o acesso falhou.", "opa-autorizacao-api", "Avançado", "Uma pessoa do tenant A não consegue ver um pedido que acha ser dela.", [
    "{\"decision_id\":\"a1\",\"path\":\"envoy/authz/allow\",\"input\":{\"method\":\"GET\",\"path\":\"/pedidos/9\",\"claims\":{\"tenant\":\"A\",\"role\":\"user\"}}}", "{\"decision_id\":\"a1\",\"result\":false,\"resource_tenant\":\"B\"}", "{\"decision_id\":\"a2\",\"result\":true}",
  ], "\"resource_tenant\":\"B\"", "Por que foi negado?", ["O pedido pertence ao tenant B, e o usuário é do A", "O token expirou", "O OPA estava fora do ar", "O método é inválido"], "A política compara o tenant do token com o do recurso."),
  L("log-conftest-falha", "Log: o Conftest reprovou", "Leia a violação.", "opa-politicas-no-pipeline", "Intermediário", "O CI falha em um PR que altera o contrato.", [
    "FAIL - openapi.yaml - main - GET /relatorios sem security", "FAIL - openapi.yaml - main - POST /pagamentos sem operationId", "2 tests, 0 passed, 0 warnings, 2 failures",
  ], "POST /pagamentos sem operationId", "O que corrigir na operação de pagamentos?", ["Declarar um operationId único", "Adicionar security", "Remover o método", "Trocar o servidor"], "A violação aponta o operationId ausente."),
  PA("patch-rego-default", "Corrija: a política que libera", "Negue por padrão.", "opa-rego-fundamentos", "Intermediário", "Uma política tem o default permissivo.", "rego", [
    "package api.authz", "default allow := true", "allow if {", "  input.user.role == \"admin\"", "}",
  ], [["default allow := true", "Qual o default seguro?", ["default allow := false", "default allow := true", "default allow := null", "Nenhum default"], "default allow := false", "O que não casar deve ser negado."]]),
  PA("patch-rego-jwt", "Corrija: o token sem verificação", "Verifique a assinatura.", "opa-autorizacao-api", "Avançado", "A política só decodifica o token.", "rego", [
    "claims := payload if {", "  [_, payload, _] := io.jwt.decode(input.token)", "}",
  ], [["io.jwt.decode(input.token)", "Qual a função segura?", ["io.jwt.decode_verify com a chave e as restrições", "io.jwt.decode", "base64.decode", "json.unmarshal"], "[valid, _, payload] := io.jwt.decode_verify(input.token, {\"cert\": cert, \"iss\": \"https://auth.exemplo.com\", \"aud\": \"api\"})", "A verificação checa assinatura, emissor, audiência e expiração."]]),
  ST("historia-opa-failopen", "História: o OPA que caiu", "Uma queda do OPA em produção.", "opa-autorizacao-api", "Avançado", "Uma atualização derrubou os sidecars do OPA. As APIs continuaram respondendo normalmente, e ninguém percebeu.", {
    t: "Por que ninguém percebeu?", c: [
      ["O PEP estava em fail open: sem o OPA, liberava tudo", { t: "O que você muda?", c: [["Fail closed, alerta de disponibilidade do OPA e uma exceção explícita para o health check", G("Uma queda do OPA passa a ser um incidente visível, e não um acesso sem controle.", "Autorização que falha aberta é inexistente quando o OPA cai.")], ["Só adicionar mais réplicas do OPA", K("Ajuda a disponibilidade, mas continua falhando aberto.", "O padrão da falha importa mais que a redundância.")]] }],
      ["O OPA é lento demais", B2("O problema é o modo de falha, e não a velocidade.", "A lentidão não explica o acesso liberado.")],
      ["Foi azar", B2("Foi uma decisão de projeto.", "Falha aberta é uma escolha.")],
    ],
  }),
  ST("historia-opa-excecoes", "História: a política que todo mundo contorna", "Governança sem caminho de exceção.", "opa-politicas-no-pipeline", "Avançado", "Uma política do pipeline bloqueia deploys sem scan. Três times pedem para desligá-la porque o scan é lento.", {
    t: "O que você faz?", c: [
      ["Acelero o scan e crio um fluxo de exceção com dono e prazo", G("A política segue ativa, o scan fica rápido e as exceções ficam visíveis e expiram.", "Governança precisa de um caminho de exceção auditável.")],
      ["Desligo a política", B2("Todos os deploys ficam sem a verificação.", "Desligar remove o controle.")],
      ["Mantenho como está", K("O controle continua, mas os times vão contorná-lo por fora.", "Uma regra sem exceção explícita vira um atalho informal.")],
    ],
  }),
  W("term-rego", "Termo: a linguagem do OPA", "opa-rego-fundamentos", "Iniciante", "REGO", ["Linguagem declarativa de políticas", "É a do OPA", "Quatro letras"], "Rego é a linguagem das políticas do OPA."),
  W("term-bundle", "Termo: o pacote de políticas", "opa-autorizacao-api", "Intermediário", "BUNDLE", ["Pacote de políticas e dados", "O OPA o baixa e se atualiza", "Em inglês, um pacote"], "O bundle distribui política e dados sem redeploy."),
  W("term-conftest", "Termo: políticas sobre arquivos", "opa-politicas-no-pipeline", "Intermediário", "CONFTEST", ["Roda Rego sobre YAML, JSON e HCL", "Usado no CI", "Junção de conf e test"], "O Conftest avalia arquivos de configuração com Rego."),
  W("term-gatekeeper", "Termo: o guarda do Kubernetes", "opa-politicas-no-pipeline", "Avançado", "GATEKEEPER", ["Admission controller", "Aplica constraints em Rego", "Guarda do portão"], "O Gatekeeper aplica políticas do OPA no cluster."),
  MEM("memoria-opa-modelo", "Memória: o modelo do OPA", "opa-rego-fundamentos", "Iniciante", [
    ["input", "A consulta em JSON"], ["data", "Dados de apoio"], ["allow", "Decisão de acesso"], ["deny", "Conjunto de violações"], ["default", "Valor sem regra casada"], ["opa test", "Roda os testes"],
  ]),
  MEM("memoria-opa-camadas", "Memória: camadas de política", "opa-politicas-no-pipeline", "Intermediário", [
    ["Conftest", "Arquivos no CI"], ["Gatekeeper", "Cluster Kubernetes"], ["Harness Policy", "Pipelines"], ["Envoy ext_authz", "Requisições da API"], ["Audit", "Mostra sem bloquear"], ["Enforce", "Bloqueia"],
  ]),
  DET("detetive-opa-lento", "Detetive: a latência da autorização", "opa-autorizacao-api", "Avançado", "A latência p99 da API subiu 150 ms depois de colocar o OPA no Envoy.", [
    ["Topologia", "O OPA roda em um serviço central, em outra zona, e não como sidecar.", true], ["Decision logs", "Cada decisão leva em média 120 ms, quase só de rede.", true], ["Política", "Quatro regras simples, sem laços grandes.", false], ["Bundle", "Atualiza a cada 60 s, sem falhas.", false], ["CPU do OPA", "Em 12%.", false],
  ], "Qual a causa?", ["O OPA central, remoto, adiciona a latência de rede em cada decisão", "A política é complexa", "O bundle é lento", "O OPA está sem CPU"], "Rode o OPA como sidecar, para consultar por localhost."),
  DET("detetive-opa-vazamento", "Detetive: o acesso entre tenants", "opa-autorizacao-api", "Avançado", "Um cliente do tenant A viu dados do tenant B em /relatorios.", [
    ["Política", "A regra compara input.body.tenant com o tenant do recurso.", true], ["Requisição", "O corpo enviado trazia {\"tenant\": \"B\"}.", true], ["Token", "Válido, com tenant A.", false], ["Decision log", "Decisão: allow = true.", false], ["Versão", "A política mais recente.", false],
  ], "Qual a causa?", ["O tenant vem do corpo, controlado pelo cliente, em vez de vir do token", "O token expirou", "O OPA foi hackeado", "O bundle é antigo"], "A regra deve usar o tenant das claims verificadas."),
  QZ("quiz-opa-geral", "Quiz: OPA e Rego", "Conceitos de política como código.", "opa-rego-fundamentos", "Intermediário", [
    ["Qual a vantagem de separar a política do código?", ["Mudar e auditar a regra em um lugar só", "Código menor", "Mais velocidade", "Dispensar testes"], 0, "Uma política central e testada."],
    ["O OPA aplica a decisão?", ["Não: o serviço que o consultou aplica", "Sim, bloqueia sozinho", "Só em Kubernetes", "Só no Envoy"], 0, "O OPA decide, e o PEP aplica."],
    ["O que há de errado em uma política sem default?", ["A decisão fica indefinida quando nada casa", "Nada", "Fica lenta", "Não compila"], 0, "O chamador pode tratar como liberada."],
    ["Onde guardar papéis e permissões?", ["Em data, fora das regras", "No código da API", "No log", "No token sempre"], 0, "Dados mudam mais que a lógica."],
    ["Quais casos testar?", ["Permitidos e, sobretudo, negados", "Só os permitidos", "Nenhum", "Só os de borda"], 0, "A negação é o risco."],
    ["Quando usar o Conftest?", ["Para validar arquivos de configuração no CI", "Para balancear carga", "Para cifrar", "Para logs"], 0, "Rego sobre YAML, JSON e HCL."],
  ]),
  QZ("quiz-opa-pipeline", "Quiz: governança em camadas", "Conftest, Harness e Gatekeeper.", "opa-politicas-no-pipeline", "Avançado", [
    ["O que o input de uma política do Harness contém?", ["O próprio pipeline em JSON", "O código-fonte", "Os logs", "O banco"], 0, "A política avalia a definição do pipeline."],
    ["Por que avaliar o plano do Terraform e não só o código?", ["O plano mostra a mudança real", "É mais rápido", "Evita testes", "Cifra o estado"], 0, "O código pode gerar efeitos inesperados."],
    ["Qual a função do Gatekeeper?", ["Barrar objetos fora do padrão no Kubernetes", "Fazer o build", "Escanear imagens", "Gerar certificados"], 0, "É o admission control."],
    ["Por que o modo audit antes do enforce?", ["Ver o impacto antes de bloquear", "Ser mais lento", "Evitar logs", "Reduzir custos"], 0, "Evita parar equipes por surpresa."],
    ["O que uma exceção deve ter?", ["Dono e prazo, revisados", "Nada", "Um e-mail", "Um segredo"], 0, "Exceções invisíveis viram a regra."],
    ["Quantas camadas de política são úteis?", ["Várias: contrato, infraestrutura, pipeline e cluster", "Uma só", "Nenhuma", "Só o cluster"], 0, "Cada camada pega o que a outra deixa passar."],
  ]),
  WK("pf-opa-authz", "Ache as falhas: autorização com OPA", "O que deixa esta API aberta?", "opa-autorizacao-api", "Avançado", "Marque os pontos que precisam de correção.", [
    nd("c", "client", "Cliente", 90, 220), nd("pep", "gateway", "Envoy", 330, 220, "failure_mode_allow: true"), nd("opa", "shield", "OPA central remoto", 560, 100, "allow := true por padrão"), nd("api", "server", "API", 690, 330, "tenant vem do corpo"),
  ], [f("c", "pep", "requisição"), f("pep", "opa", "consulta"), f("pep", "api", "encaminha")], ["pep", "opa", "api"], {
    pep: "Com failure_mode_allow verdadeiro, uma queda do OPA libera todo o tráfego.",
    opa: "O default allow := true libera tudo o que nenhuma regra nega. Negue por padrão.",
    api: "O tenant do corpo é controlado pelo cliente. Use o do token verificado.",
  }),
  WK("pf-opa-governanca", "Ache as falhas: governança", "Onde a política falha?", "opa-politicas-no-pipeline", "Avançado", "Marque os pontos fracos.", [
    nd("pr", "doc", "PR", 90, 220), nd("ct", "shield", "Conftest", 330, 100, "só em main"), nd("hn", "bot", "Harness", 330, 340, "policy set inativo"), nd("k8s", "gateway", "Cluster", 690, 220, "sem Gatekeeper"),
  ], [f("pr", "ct", "valida"), f("pr", "hn", "deploy"), f("hn", "k8s", "aplica")], ["ct", "hn", "k8s"], {
    ct: "Rodar só na main não barra o PR: a violação só aparece depois do merge.",
    hn: "Uma política sem policy set ativo não é aplicada.",
    k8s: "Sem o admission control, um kubectl apply direto contorna o pipeline.",
  }),
  INC("incidente-opa-bundle", "O bundle com a regra errada", "Uma política nova libera acessos indevidos.", "opa-autorizacao-api", "Avançado", "Um bundle publicado às 14h tinha uma regra que comparava o tenant do corpo. Os decision logs mostram acessos entre tenants desde então.", [
    nd("reg", "doc", "Bundle v42", 110, 220, "regra errada", "bad"), nd("opa", "shield", "OPA nos sidecars", 400, 220), nd("api", "server", "APIs", 690, 220, "acessos indevidos", "bad"),
  ], [f("reg", "opa", "baixa", "bad", 2), f("opa", "api", "allow indevido", "bad", 3)], [m("Acessos entre tenants", "340", "bad"), m("Tempo exposto", "2 h", "bad"), m("Versão anterior", "v41 (boa)", "info")], [
    ["Voltar o bundle para a v41, investigar com os decision logs e adicionar testes de negação entre tenants", "good", "O acesso indevido para na próxima atualização dos sidecars, e a investigação mede o impacto.", [m("Acessos novos", "0", "ok"), m("Impacto", "medido nos logs", "info"), m("Regressão", "coberta por testes", "ok")]],
    ["Desligar o OPA", "bad", "Com fail open, abre tudo. Com fail closed, derruba a API.", [m("Disponibilidade", "ruim", "bad"), m("Risco", "alto", "bad"), m("Controle", "perdido", "bad")]],
    ["Corrigir à mão em cada sidecar", "ok", "Funciona de forma desigual e sem rastro.", [m("Acessos novos", "caindo", "warn"), m("Consistência", "baixa", "warn"), m("Rastro", "nenhum", "warn")]],
    ["Esperar o próximo ciclo de release", "bad", "Os acessos seguem por dias.", [m("Acessos indevidos", "crescendo", "bad"), m("Tempo exposto", "dias", "bad"), m("Risco", "alto", "bad")]],
  ]),
  INC("incidente-conftest-fora", "O contrato sem security", "Uma rota pública chegou à produção.", "opa-politicas-no-pipeline", "Intermediário", "A rota GET /relatorios foi publicada sem security. O Conftest passou porque a regra só verificava POST.", [
    nd("pr", "doc", "openapi.yaml", 110, 220, "sem security", "bad"), nd("ct", "shield", "Conftest", 400, 220, "regra só para POST"), nd("api", "gateway", "Produção", 690, 220, "dados expostos", "bad"),
  ], [f("pr", "ct", "passou", "bad", 2), f("ct", "api", "publicado", "bad", 2)], [m("Rotas sem security", "1", "bad"), m("Cobertura da regra", "só POST", "warn"), m("Tempo exposto", "1 dia", "bad")], [
    ["Corrigir a rota, estender a regra a todos os métodos e acrescentar um teste que falha para GET sem security", "good", "A exposição acaba, e o teste impede a regressão.", [m("Rotas sem security", "0", "ok"), m("Cobertura da regra", "todos os métodos", "ok"), m("Teste", "novo", "ok")]],
    ["Corrigir só a rota", "ok", "Resolve hoje, mas a regra continua a deixar passar.", [m("Rotas sem security", "0", "ok"), m("Cobertura da regra", "parcial", "warn"), m("Risco", "repete", "warn")]],
    ["Desligar o Conftest", "bad", "Remove o controle.", [m("Controle", "perdido", "bad"), m("Risco", "alto", "bad"), m("Cobertura", "nenhuma", "bad")]],
    ["Pedir cuidado na revisão", "bad", "Volta à wiki.", [m("Controle", "humano", "warn"), m("Risco", "igual", "bad"), m("Processo", "igual", "warn")]],
  ]),
];
