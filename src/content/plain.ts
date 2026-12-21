/**
 * "Em palavras simples": uma explicação de poucas frases, sem jargão e com uma analogia,
 * para quem está começando. Aparece no topo de cada lição.
 */
export const PLAIN: Record<string, { simples: string; analogia: string; antes?: string }> = {
  "ciclo-da-requisicao": {
    simples: "Quando você abre um aplicativo e ele mostra seus dados, o celular manda um pedido pela internet, o pedido passa por vários lugares e volta com a resposta. Cada parada leva um tempo, e a soma é o que você sente como \"rápido\" ou \"lento\".",
    analogia: "É como enviar uma carta e esperar a resposta: ela sai do seu bairro, passa por centros de distribuição, chega ao destino, é lida, e a resposta faz o caminho de volta.",
  },
  "load-balancer": {
    simples: "Um serviço famoso recebe muito mais pedidos do que uma máquina aguenta. A solução é ter várias máquinas iguais e um distribuidor na frente, que reparte os pedidos e para de enviar às máquinas que quebraram.",
    analogia: "É o funcionário da entrada de um restaurante cheio, que leva cada grupo a uma mesa livre e não leva ninguém a uma mesa quebrada.",
  },
  "cache": {
    simples: "Algumas respostas se repetem muito (a lista de produtos, por exemplo). Em vez de calcular tudo de novo a cada pedido, o sistema guarda a resposta pronta por um tempo e a entrega na hora. O cuidado é não entregar uma informação velha demais.",
    analogia: "É como deixar a jarra de água na mesa em vez de ir à cozinha a cada copo. Mas, se a água ficar lá por dias, ela estraga.",
  },
  "rest-e-contratos": {
    simples: "Para dois programas se entenderem, precisam combinar o formato das conversas: qual endereço usar para cada coisa, qual ação cada método faz e como os erros aparecem. Esse acordo escrito se chama contrato, e ele deve ser seguido por todos.",
    analogia: "É o cardápio de um restaurante: ele diz o que existe, como pedir e o que esperar. Se a cozinha e o salão usarem cardápios diferentes, o pedido sai errado.",
  },
  "filas-e-eventos": {
    simples: "Nem tudo precisa ser feito na hora. O sistema pode anotar a tarefa em uma lista de espera e responder logo \"recebi\", enquanto outro programa a executa no seu ritmo. Isso evita perder trabalho nos picos de movimento.",
    analogia: "É a fila de pedidos de uma pizzaria: o caixa anota o pedido e entrega a senha, e a cozinha vai fazendo um de cada vez.",
  },
  "rate-limiting": {
    simples: "Se qualquer cliente puder fazer pedidos sem limite, um programa com defeito (ou um mal-intencionado) consome tudo e os outros ficam sem atendimento. Por isso cada cliente recebe um limite, como 100 pedidos por minuto.",
    analogia: "É a regra do buffet de pegar uma porção por vez: ninguém fica sem comida porque uma pessoa levou tudo.",
  },
  "timeouts-retries-idempotencia": {
    simples: "Redes falham, e é normal. A resposta certa é: não esperar para sempre (timeout), tentar de novo com calma (retry) e garantir que repetir um pedido não faça a ação duas vezes, como cobrar duas vezes. Essa última garantia se chama idempotência.",
    analogia: "É apertar o botão do elevador: apertar duas vezes não chama dois elevadores. O resultado é o mesmo que apertar uma vez.",
  },
  "observabilidade": {
    simples: "Quando algo dá errado em um sistema grande, você precisa descobrir o que e onde. Para isso, o sistema registra o que faz (logs), mede o seu estado (métricas) e mostra o caminho de cada pedido (traces). Com isso você enxerga por dentro sem abrir o sistema.",
    analogia: "É o painel de um carro: velocímetro, nível de combustível e luzes de alerta mostram o que acontece sem você abrir o motor.",
  },
  "oauth2-pkce": {
    simples: "Você quer que um aplicativo acesse seus dados sem dar a ele a sua senha. No OAuth, você faz login no serviço de confiança, e ele entrega ao aplicativo um código temporário, que vira uma permissão limitada. O PKCE impede que, se alguém copiar esse código no caminho, consiga usá-lo.",
    analogia: "É o manobrista: você dá a ele a chave de valet, que liga o carro, mas não abre o porta-malas, e não a sua chave completa.",
  },
  "jwt": {
    simples: "Um JWT é um \"crachá\" em forma de texto. Ele diz quem você é e até quando vale, e leva uma assinatura que prova que ninguém o alterou. A API precisa conferir essa assinatura em todo pedido, senão qualquer pessoa poderia forjar um crachá.",
    analogia: "É um ingresso com selo holográfico: quem confere o selo sabe que é verdadeiro, sem precisar ligar para a bilheteria.",
  },
  "autorizacao-bola": {
    simples: "Fazer login prova quem você é, mas não diz o que você pode ver. Se a API não conferir de quem é cada dado, uma pessoa pode trocar o número na URL e ver o pedido de outra. Essa falha é a mais comum em APIs, e a correção é conferir o dono do dado em todo acesso.",
    analogia: "É como um hotel em que o seu cartão abre qualquer quarto, e não só o seu. Estar hospedado não deveria dar acesso a todas as portas.",
  },
  "owasp-api-top-10": {
    simples: "Uma comunidade de segurança estudou milhares de ataques reais a APIs e listou os dez tipos de falha mais frequentes. A lista funciona como um roteiro de revisão: se você conhece os dez, evita a maior parte dos problemas.",
    analogia: "É a lista de verificação de um inspetor de obras: não cobre tudo, mas pega os defeitos que mais derrubam prédios.",
  },
  "governanca-de-apis": {
    simples: "Quando muitos times criam APIs, cada um faz de um jeito, e quem usa sofre. A governança define regras comuns (nomes, erros, segurança), ferramentas que as conferem sozinhas e um catálogo onde todas as APIs aparecem.",
    analogia: "É o código de trânsito de uma cidade: se cada motorista seguisse as próprias regras, ninguém chegaria a lugar nenhum.",
  },
  "modelagem-de-ameacas": {
    simples: "Antes de escrever o código, você desenha como os dados se movem e pergunta, em cada ponto: \"como alguém mal-intencionado poderia abusar disto?\". Achar o problema no desenho custa muito menos do que achá-lo depois do ataque.",
    analogia: "É o arquiteto que pensa em saídas de emergência na planta do prédio, e não depois do incêndio.",
  },
  "zero-trust-e-validacao": {
    simples: "A ideia antiga era confiar em tudo que estivesse dentro da rede da empresa. Hoje, uma máquina invadida já está dentro. Por isso, nenhum pedido é confiável por padrão: tudo é verificado, e toda entrada de dados é validada.",
    analogia: "É um prédio em que, mesmo dentro, cada porta exige o seu crachá, e não só a portaria da entrada.",
  },
  "bopla-e-bfla": {
    simples: "Além de proteger os objetos inteiros, é preciso proteger cada campo e cada função. A API não deve mostrar campos que a pessoa não deve ver, nem aceitar que ela altere campos como o próprio papel, nem deixar que uma pessoa comum chame operações de administrador.",
    analogia: "É a ficha médica: o paciente vê seus exames, mas o campo \"anotações internas da equipe\" não deve aparecer, e ele não pode editar o próprio diagnóstico.",
  },
  "design-seguro-de-schemas": {
    simples: "Muita segurança se resolve no contrato: usar identificadores que ninguém consegue adivinhar, limitar o tamanho das entradas, recusar campos desconhecidos e marcar como somente leitura o que só o servidor pode definir.",
    analogia: "É um formulário bem desenhado: tem caixas com limite de caracteres e campos já preenchidos que você não consegue alterar.",
  },
  "abuso-de-fluxos-e-ssrf": {
    simples: "Nem todo ataque é técnico. Um robô pode comprar todo o estoque de um produto usando o fluxo normal. E uma API que busca uma URL enviada pelo usuário pode ser enganada para acessar a rede interna da empresa (SSRF). A defesa é limitar o uso do fluxo e validar os destinos.",
    analogia: "É o gerente enganado: alguém liga dizendo \"vá até a sala do cofre e leia o que está lá\", e o gerente obedece por achar que o pedido é legítimo.",
  },
  "tokens-vinculados-e-oidc": {
    simples: "Um token roubado funciona para o ladrão como para o dono. Técnicas como mTLS e DPoP \"amarram\" o token a quem o recebeu, e ele deixa de servir a outra pessoa. O OIDC informa quem fez login, e o RBAC organiza o que cada papel pode fazer.",
    analogia: "É a diferença entre uma chave comum, que abre a porta para quem a tiver, e um cartão que só funciona com a sua digital.",
  },
  "deteccao-e-testes-de-seguranca": {
    simples: "Segurança não é só prevenir: é também perceber quando algo ruim está acontecendo e testar antes do atacante. Isso exige registrar os eventos certos (tentativas de login, acessos negados) e testar o contrato e as permissões de forma automática.",
    analogia: "É o alarme com câmeras: não impede a entrada, mas avisa que alguém tentou, e permite agir a tempo.",
  },
  "openapi-anatomia": {
    simples: "O OpenAPI é um arquivo que descreve uma API por completo: os endereços, os dados que cada um recebe e devolve, os erros e a segurança. Com ele, ferramentas geram a documentação, simulam a API e checam se ela está certa.",
    analogia: "É a planta de uma casa: todos (pedreiro, eletricista, cliente) trabalham a partir do mesmo desenho.",
  },
  "json-schema-e-composicao": {
    simples: "O JSON Schema descreve como um dado deve ser: quais campos, de que tipo, quais obrigatórios, quais valores permitidos. Com ele a API recusa dados errados antes de usá-los, e você consegue combinar descrições pequenas em outras maiores.",
    analogia: "É a lista de regras de um formulário: \"o CPF tem 11 números\", \"a data não pode ser futura\". O que não segue as regras não é aceito.",
  },
  "design-first": {
    simples: "Em vez de escrever o código e depois documentar, você escreve primeiro o contrato e o revisa com todos. Assim, quem faz a tela e quem faz o servidor trabalham ao mesmo tempo, com um servidor de mentira respondendo conforme o contrato.",
    analogia: "É combinar o roteiro antes de gravar o filme: atores, câmeras e som trabalham juntos, sem esperar o filme ficar pronto.",
  },
  "colecoes-filtros-paginacao": {
    simples: "Uma lista pode ter milhões de itens, e enviá-los todos de uma vez trava tudo. A API entrega a lista em partes (paginação), permite filtrar e ordenar, e diz como pedir a próxima parte.",
    analogia: "É um livro: você não lê todas as páginas de uma vez, abre em uma página, e o índice ajuda a achar o que procura.",
  },
  "erros-problem-json": {
    simples: "Quando algo dá errado, a resposta deve explicar o que aconteceu e o que fazer, em um formato padronizado. Assim o programa que chamou consegue tratar o erro, e a pessoa que lê entende o motivo.",
    analogia: "É a diferença entre \"erro\" e \"o seu cartão foi recusado por falta de limite: tente outro\". A segunda mensagem ajuda a resolver.",
  },
  "versionamento-e-checklist": {
    simples: "Mudar uma API que já tem usuários é arriscado: se você remove ou renomeia um campo, o programa deles quebra. Por isso é preciso saber o que quebra e o que não quebra, e ter um jeito combinado de lançar mudanças (por exemplo, publicando uma versão /v2 e mantendo a /v1).",
    analogia: "É uma tomada: se o governo mudar o formato, todos os aparelhos antigos deixam de funcionar. Por isso as mudanças são avisadas e feitas em transição.",
  },
  "aws-mapa-de-apis": {
    simples: "A AWS oferece mais de uma \"porta de entrada\" para APIs, cada uma com preço e recursos diferentes. Escolher a certa depende do que você precisa: recursos completos, baixo custo, conversa em tempo real ou apenas distribuir tráfego.",
    analogia: "É como escolher o meio de transporte: avião, carro ou bicicleta servem a viagens diferentes. Nenhum é o melhor sempre.",
    antes: "A AWS é a nuvem da Amazon. O API Gateway é o serviço dela que recebe os pedidos da sua API.",
  },
  "aws-throttling-e-planos": {
    simples: "No API Gateway, você pode ter ambientes separados (como teste e produção) e dar a cada cliente um limite de uso próprio. Assim, um cliente que exagera não prejudica os outros, e você pode vender planos diferentes.",
    analogia: "É um plano de celular: cada pessoa tem a sua franquia, e passar dela não derruba a rede de todo mundo.",
  },
  "aws-autenticacao": {
    simples: "O API Gateway tem várias maneiras de verificar quem pode chamar a API: contas da própria AWS, usuários cadastrados no Cognito, tokens JWT, ou uma função sua que decide. Cada uma serve a um caso.",
    analogia: "É a portaria de um prédio: pode conferir um crachá, uma lista de moradores ou ligar para o apartamento. O melhor jeito depende de quem costuma chegar.",
  },
  "aws-borda": {
    simples: "A \"borda\" é a parte da sua API que fica voltada para a internet. Você pode colocar camadas na frente: um filtro que bloqueia ataques (WAF), uma rede que entrega cópias do conteúdo (CloudFront) e, se a API for só interna, escondê-la em uma rede privada.",
    analogia: "É a segurança de um evento: portão, revista na entrada e uma área VIP sem acesso ao público. Cada camada pega o que a anterior deixou passar.",
  },
  "aws-resiliencia": {
    simples: "Quando algo falha, você precisa enxergar o problema (CloudWatch, X-Ray) e impedir que ele se espalhe. Isso inclui limites de tempo, filas para absorver picos e uma fila especial para as mensagens que falharam muito.",
    analogia: "É um navio com compartimentos estanques: se um enche de água, as portas fecham e o navio não afunda.",
  },
  "kong-conceitos": {
    simples: "O Kong é um gateway: fica na frente das suas APIs e decide para onde cada pedido vai. Você descreve rotas (que endereços ele atende), serviços (para onde enviar) e plugins (extras, como autenticação), e ele aplica.",
    analogia: "É a recepção de uma empresa: recebe a visita, confere quem é, e a encaminha para a sala certa.",
  },
  "kong-autenticacao": {
    simples: "O Kong tem plugins que verificam quem está chamando: chave de API, JWT, login por OIDC. Você também pode agrupar os clientes e liberar cada rota só para certos grupos.",
    analogia: "É a lista de convidados de uma festa: o segurança confere o nome e ainda separa quem vai à área reservada.",
  },
  "kong-rate-limiting": {
    simples: "O plugin de rate limiting do Kong conta os pedidos de cada cliente e bloqueia quando passam do limite. A contagem pode ficar em cada servidor ou ser compartilhada (por exemplo, em um Redis), e a escolha muda a precisão.",
    analogia: "É a catraca do metrô com um contador: se cada catraca contar sozinha, a pessoa pode passar em várias. Um contador compartilhado fecha essa brecha.",
  },
  "kong-em-producao": {
    simples: "Em produção, a configuração do Kong não deve ser feita clicando: ela fica em arquivos versionados, aplicados por uma ferramenta (decK). Há também modos de execução, com ou sem banco de dados, que mudam como o Kong escala e se atualiza.",
    analogia: "É a receita escrita de uma rede de restaurantes: todas as unidades preparam o mesmo prato, porque seguem o mesmo documento.",
  },
  "kong-observabilidade": {
    simples: "O Kong ajuda a acompanhar o que passa por ele: cada pedido ganha um código único para ser rastreado, e métricas e logs são enviados a ferramentas. Há ainda plugins que alteram pedidos e guardam respostas em cache.",
    analogia: "É o código de rastreio de uma encomenda: você acompanha cada etapa, em qualquer lugar do caminho.",
  },
  "modelagem-de-dominio": {
    simples: "Antes de definir endereços e campos, entenda o problema do negócio: quais são as coisas importantes (cliente, pedido, pagamento), como se relacionam e quais histórias de uso existem. A API nasce daí, e não o contrário.",
    analogia: "É conversar com o dono da loja antes de desenhar o sistema, para saber o que ele faz de verdade no dia a dia.",
  },
  "mocks-e-geracao-de-codigo": {
    simples: "Com o contrato pronto, ferramentas criam sozinhas um servidor de mentira (mock) que responde com dados de exemplo, e geram o esqueleto do código e as bibliotecas para chamar a API. Isso economiza tempo e evita divergência entre contrato e código.",
    analogia: "É uma maquete: as pessoas já podem andar pela rua e opinar antes de o prédio real existir.",
  },
  "mudancas-no-contrato-com-git": {
    simples: "O contrato deve ser tratado como código: fica em um repositório, e toda mudança é proposta em um pull request, revisada por quem usa e verificada por testes automáticos. Assim, ninguém quebra a API sem perceber.",
    analogia: "É a revisão de um texto em equipe com o controle de alterações ligado: dá para ver quem mudou o quê e desfazer.",
  },
  "experiencia-do-desenvolvedor": {
    simples: "Uma boa API é fácil de começar a usar: nomes previsíveis, erros que explicam, exemplos prontos, um ambiente de teste e bibliotecas. Quanto menos a pessoa sofre para fazer a primeira chamada, mais ela adota a API.",
    analogia: "É um eletrodoméstico com manual claro e botões bem rotulados: você usa sem precisar ligar para o suporte.",
  },
  "programa-de-seguranca": {
    simples: "Segurança de APIs não é uma tarefa única: é um programa contínuo. Você avalia onde está, corrige o que é urgente, define regras e responsáveis na organização e prepara os registros para auditorias.",
    analogia: "É a saúde: não basta um exame, é preciso hábitos, acompanhamento e check-ups regulares.",
  },
  "inventario-e-consumo-inseguro": {
    simples: "Você só protege o que conhece. Muitas empresas têm APIs esquecidas ou criadas sem aviso, que continuam no ar e sem vigilância. E também é arriscado confiar cegamente nos dados que vêm de APIs de outras empresas.",
    analogia: "É um prédio com portas que ninguém lembra: o segurança vigia as que conhece, e o ladrão entra pela esquecida.",
  },
  "fapi-e-open-banking": {
    simples: "Dados financeiros exigem mais proteção que um login comum. O FAPI é um conjunto de regras mais rígidas sobre o OAuth: pedidos protegidos, tokens amarrados ao aplicativo e mensagens assinadas. É a base do open banking.",
    analogia: "É a diferença entre uma portaria de condomínio e o cofre de um banco: o segundo exige mais etapas e mais provas.",
  },
  "ddos-e-denial-of-wallet": {
    simples: "Um ataque pode tentar derrubar a API com um volume enorme de pedidos (DDoS) ou usar a cobrança por uso da nuvem para fazer você gastar muito dinheiro (denial of wallet). A defesa vem em camadas, da borda ao código, e inclui limites de custo.",
    analogia: "É uma multidão que bloqueia a porta de uma loja, ou alguém que liga sua torneira e deixa a conta de água explodir.",
  },
  "aws-x-integration": {
    simples: "No OpenAPI, você descreve a API. Para a AWS, também é preciso dizer, em cada operação, o que fazer com o pedido: chamar uma função, enviar a um servidor, falar com outro serviço da AWS ou só responder com um valor fixo. Isso se escreve em uma extensão chamada x-amazon-apigateway-integration, no mesmo arquivo.",
    analogia: "É a planta de uma casa que, além dos cômodos, mostra para onde cada cano e cada fio vai. O desenho e a instalação ficam no mesmo papel.",
    antes: "OpenAPI é o arquivo que descreve a API. Uma extensão é um campo extra, que começa com x-, que ferramentas específicas (como a AWS) entendem.",
  },
  "aws-x-extensoes": {
    simples: "Além da integração, o API Gateway tem outras extensões para o OpenAPI: o verificador de quem pode chamar (authorizer), a validação automática dos dados, os erros que o próprio gateway devolve e a forma de importar o arquivo. Tudo pode ficar no contrato.",
    analogia: "É um formulário com campos extras de uma repartição: o formulário principal descreve o pedido, e as folhas extras cuidam das regras internas.",
  },
  "aws-lambda-proxy": {
    simples: "Uma função Lambda recebe o pedido como um pacote de dados e deve devolver a resposta em um formato exato. Quando devolve algo fora do formato, o API Gateway responde com erro 502. Entender o formato, os tempos limites e o atraso da primeira execução evita a maioria dos problemas.",
    analogia: "É preencher um formulário de devolução: se faltar um campo ou ele estiver no lugar errado, o guichê recusa e devolve.",
  },
  "aws-integracao-servicos": {
    simples: "Às vezes a API só precisa colocar uma mensagem em uma fila ou ler um item de uma tabela. Nesses casos, o API Gateway pode falar direto com o serviço da AWS, sem uma função no meio, o que reduz custo e atraso. Se a lógica crescer, volta a valer a pena ter uma função.",
    analogia: "É o caixa que entrega o pedido direto à cozinha, sem um atendente a mais só para repetir o que foi dito.",
  },
  "aws-estagios-canario-dominio": {
    simples: "Editar a API não a coloca no ar. É preciso criar uma publicação (deployment) e apontar um ambiente (stage) para ela. Você pode liberar a versão nova a uma pequena parte do tráfego primeiro (canário), usar um endereço próprio e voltar à versão anterior se algo falhar.",
    analogia: "É um livro: escrever um capítulo novo não o põe na livraria. Só depois da impressão (deployment) e da entrega (stage) os leitores o têm.",
  },
  "aws-iac-e-openapi": {
    simples: "Em vez de criar a API clicando no console, você a descreve em arquivos (infraestrutura como código), usando o OpenAPI como fonte única. Mudanças passam por revisão, e uma verificação periódica mostra se alguém alterou algo por fora (drift).",
    analogia: "É o projeto de uma obra versionado: reformas passam pelo arquiteto, e uma vistoria compara o prédio com a planta para achar mudanças não autorizadas.",
  },
  "github-actions-fundamentos": {
    simples: "O GitHub Actions executa tarefas automaticamente quando algo acontece no repositório, por exemplo, rodar os testes a cada pull request e publicar a API depois da aprovação. Você descreve tudo em um arquivo, e o GitHub o executa em máquinas temporárias.",
    analogia: "É uma linha de montagem que liga sozinha quando uma peça nova chega e confere cada etapa, sem depender de uma pessoa lembrar.",
    antes: "Um repositório é a pasta do projeto no GitHub. Um pull request é o pedido para incluir uma mudança, que pode ser revisado e testado antes.",
  },
  "github-actions-oidc-aws": {
    simples: "Para publicar na AWS, o pipeline precisa de permissão. Guardar uma chave permanente é arriscado, porque ela nunca expira. Com o OIDC, o GitHub prova quem é a cada execução e recebe uma permissão temporária, que some sozinha em cerca de uma hora.",
    analogia: "É a diferença entre uma chave de casa copiada para todo mundo e um código de acesso que vale só por uma visita.",
    antes: "IAM é o serviço da AWS que define quem pode fazer o quê. Um papel é uma identidade com permissões, que alguém pode assumir temporariamente.",
  },
  "ci-contrato-openapi": {
    simples: "O contrato é a parte mais importante da API para quem a usa, então ele merece testes automáticos. Em cada mudança, ferramentas checam o estilo, comparam com a versão publicada para achar mudanças que quebram os clientes e testam se a API de verdade faz o que o contrato promete.",
    analogia: "É um revisor de texto, um conferente de edição anterior e um teste de leitura, todos rodando antes de o livro ir para a gráfica.",
  },
  "harness-pipelines": {
    simples: "O Harness é uma plataforma que automatiza o caminho do código até produção. Uma etapa constrói e testa (CI), outra entrega (CD). Ele guarda os acessos de forma segura, executa dentro da sua rede por um agente e permite reaproveitar modelos entre os times.",
    analogia: "É uma central de logística: recebe o produto, confere, embala e entrega, com registro de cada passo e regras de quem pode autorizar.",
  },
  "harness-estrategias-deploy": {
    simples: "Publicar uma versão nova para todo mundo de uma vez é arriscado. Há jeitos de reduzir o risco: trocar as máquinas aos poucos, manter dois ambientes e trocar o tráfego, ou liberar para uma pequena parte dos usuários. O sistema compara as métricas e volta atrás sozinho se a versão nova piorar.",
    analogia: "É testar um prato novo em uma mesa antes de colocá-lo no cardápio inteiro. Se a mesa reclamar, o prato volta para a cozinha.",
  },
  "opa-rego-fundamentos": {
    simples: "Em vez de repetir em cada programa a regra \"quem pode fazer o quê\", você a escreve uma vez, em um lugar, em uma linguagem própria (Rego). Os programas perguntam ao OPA, que responde \"sim\" ou \"não\" e explica. A regra passa a ter testes e revisão, como qualquer código.",
    analogia: "É um regulamento único consultado por todos os departamentos, em vez de cada um ter a sua cópia, cada uma levemente diferente.",
  },
  "opa-autorizacao-api": {
    simples: "Na prática, quem recebe o pedido (o gateway, por exemplo) pergunta ao OPA se pode liberar. Ele envia quem está pedindo, o que quer e sobre qual dado, e aplica a resposta. As regras chegam ao OPA em pacotes, cada decisão é registrada, e, se o OPA não responder, o padrão seguro é negar.",
    analogia: "É o segurança que liga para a central antes de abrir cada porta, e que, se a linha cair, mantém a porta trancada.",
    antes: "Autorização é decidir o que uma pessoa pode fazer. Um token é o crachá digital com as informações dela.",
  },
  "opa-politicas-no-pipeline": {
    simples: "As mesmas regras do OPA podem barrar mudanças ruins antes de elas chegarem ao ar: um contrato sem segurança, uma infraestrutura aberta ao público ou um pipeline sem verificação. A violação aparece na hora, na própria mudança.",
    analogia: "É um fiscal na entrada da obra: ele confere o projeto antes de o concreto ser despejado, e não depois que a parede cai.",
  },
};
