/** Glossário para quem está começando. Cada termo tem uma definição curta, sem depender de outros termos difíceis. */
export interface Term {
  id: string;
  termo: string;
  def: string;
  /** Formas que aparecem nos textos das lições e levam a este termo. */
  match: string[];
}

const T = (termo: string, def: string, ...match: string[]): Term => ({
  id: termo.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
  termo,
  def,
  match: [termo, ...match],
});

export const GLOSSARY: Term[] = [
  /* ---- Básico ---- */
  T("API", "Uma porta combinada entre programas. Um programa pede algo em um formato conhecido (por exemplo, \"me dê os dados do pedido 9\") e outro programa responde. É como o garçom: você pede pelo cardápio e ele leva à cozinha, sem você entrar lá."),
  T("Endpoint", "O endereço exato de uma função da API, como /pedidos/9. Cada endpoint faz uma coisa: ler, criar ou alterar algo.", "endpoints"),
  T("Requisição", "O pedido que um programa (o cliente) envia a outro. Ela diz o que quer, onde e com quais dados.", "requisições", "request"),
  T("Resposta", "O que o servidor devolve a uma requisição: um código de status e, em geral, dados.", "respostas", "response"),
  T("Cliente", "Quem faz o pedido: um aplicativo, um site ou outro serviço.", "clientes"),
  T("Servidor", "O programa (ou a máquina) que recebe os pedidos e devolve as respostas.", "servidores"),
  T("HTTP", "A \"língua\" combinada que navegadores e APIs usam para conversar na internet. Define como é um pedido e como é uma resposta."),
  T("HTTPS", "O HTTP com criptografia: o conteúdo viaja embaralhado, e só quem deve conseguir lê-lo."),
  T("Status code", "O número que abre a resposta e resume o resultado: 200 deu certo, 404 não achou, 500 o servidor falhou.", "status HTTP", "código de status"),
  T("Header", "Uma informação extra enviada junto da requisição ou da resposta, como o tipo do conteúdo ou a credencial de quem pede. É o \"envelope\" da mensagem.", "headers", "cabeçalho", "cabeçalhos"),
  T("JSON", "Um formato de texto para representar dados, com pares nome e valor, como {\"nome\": \"Ana\", \"idade\": 30}. É o mais usado em APIs."),
  T("YAML", "Outro formato de texto para dados e configuração, mais limpo que o JSON. A estrutura é dada pela indentação (os espaços no começo da linha)."),
  T("Latência", "O tempo entre fazer o pedido e receber a resposta. Quanto menor, mais rápido.", "latências"),
  T("DNS", "A \"lista telefônica\" da internet: transforma um nome (api.exemplo.com) no endereço numérico da máquina."),
  T("TLS", "O mecanismo que cifra a conversa entre cliente e servidor (o cadeado do navegador). Garante que ninguém no meio leia ou altere os dados."),
  T("REST", "Um jeito comum de desenhar APIs: cada coisa tem um endereço (/pedidos/9) e os métodos HTTP dizem a ação (GET lê, POST cria, DELETE apaga)."),
  T("GraphQL", "Outro estilo de API em que o cliente descreve exatamente quais campos quer em uma única consulta."),
  T("WebSocket", "Uma conexão que fica aberta e permite o envio de mensagens nos dois sentidos, a qualquer momento (como em um chat)."),
  T("Gateway", "A portaria da sua API: todo pedido passa por ele antes de chegar aos serviços. Ali você confere quem é, limita o uso e registra.", "API Gateway"),
  T("Proxy", "Um intermediário que recebe o pedido e o repassa a outro lugar.", "proxies"),
  T("Banco de dados", "Onde as informações ficam guardadas de forma permanente e organizada."),
  T("Microsserviço", "Um programa pequeno que cuida de uma só parte do sistema (por exemplo, só os pagamentos) e conversa com os outros por APIs.", "microsserviços"),

  /* ---- Escala e confiabilidade ---- */
  T("Load balancer", "Um distribuidor de pedidos: recebe o tráfego e o reparte entre várias máquinas iguais, para que nenhuma fique sobrecarregada.", "load balancers", "balanceador de carga"),
  T("Health check", "Uma verificação periódica que pergunta a cada máquina \"você está bem?\". A que não responde sai da rotação.", "health checks"),
  T("Cache", "Uma cópia guardada de uma resposta para entregá-la rápido da próxima vez, sem refazer o trabalho. Como anotar um telefone em vez de procurá-lo toda vez.", "caches"),
  T("TTL", "Quanto tempo uma informação pode ficar no cache antes de ser considerada velha (do inglês, tempo de vida)."),
  T("CDN", "Uma rede de servidores espalhados pelo mundo que guardam cópias do conteúdo perto de quem pede, para entregar mais rápido.", "CloudFront"),
  T("Fila", "Uma lista de tarefas em espera. Quem pede deixa a tarefa na fila e segue a vida, e outro programa a faz depois, uma de cada vez.", "filas", "SQS"),
  T("Evento", "Um aviso de que algo aconteceu (\"o pedido 9 foi pago\"). Outros programas reagem a ele.", "eventos"),
  T("DLQ", "Uma fila para onde vão as mensagens que falharam muitas vezes, para você analisá-las depois sem perdê-las (dead-letter queue)."),
  T("Rate limiting", "Limitar quantos pedidos cada cliente pode fazer em um período (por exemplo, 100 por minuto), para que um só não prejudique todos os outros."),
  T("Throttling", "Segurar ou recusar pedidos quando passam do limite combinado. É a aplicação prática do rate limiting.", "throttle"),
  T("Cota", "O total de pedidos permitidos em um período longo, como por dia ou por mês.", "quota", "cotas"),
  T("Burst", "Um pico curto de pedidos de uma só vez, acima do ritmo normal.", "rajada"),
  T("Timeout", "O tempo máximo que se espera uma resposta. Passou disso, desiste e trata como falha, em vez de esperar para sempre.", "timeouts"),
  T("Retry", "Tentar de novo depois de uma falha.", "retries", "tentativas"),
  T("Backoff exponencial", "Esperar cada vez mais entre as tentativas (1 s, 2 s, 4 s...) para não sobrecarregar um serviço que já está com problemas.", "backoff"),
  T("Jitter", "Uma pequena variação aleatória no tempo de espera, para que milhares de clientes não tentem de novo todos no mesmo instante."),
  T("Idempotência", "Uma operação é idempotente quando repeti-la dá o mesmo resultado que fazê-la uma vez. Assim, se o pedido for repetido por engano, ninguém é cobrado duas vezes.", "idempotente", "idempotentes"),
  T("Circuit breaker", "Um disjuntor: se um serviço falha muito, as chamadas a ele são cortadas por um tempo, para ele se recuperar e para você não ficar esperando uma resposta que não vem."),
  T("Observabilidade", "A capacidade de entender o que acontece dentro do sistema olhando para o que ele registra (logs, métricas e traces)."),
  T("Log", "Um registro de texto do que o programa fez, com data e hora. Como o diário de bordo.", "logs"),
  T("Métrica", "Um número medido ao longo do tempo, como pedidos por segundo ou porcentagem de erros.", "métricas"),
  T("Trace", "O mapa do caminho de um pedido por todos os serviços, mostrando quanto tempo cada parada levou.", "traces", "tracing"),
  T("SLO", "A meta de qualidade que você promete a si mesmo, por exemplo \"99,9% dos pedidos respondem em até 300 ms\"."),
  T("SLA", "O compromisso de qualidade combinado com o cliente, em geral com consequências se não for cumprido."),
  T("Percentil", "Um jeito de olhar o tempo de resposta sem se enganar com a média. O p99 diz: 99% dos pedidos foram mais rápidos que esse valor.", "p95", "p99"),
  T("N+1", "Um erro de desempenho: para listar 50 itens, o programa faz 1 consulta para a lista e mais 50, uma por item, em vez de buscar tudo de uma vez."),

  /* ---- Segurança ---- */
  T("Autenticação", "Provar quem você é (login, token, chave). Responde: \"quem está pedindo?\"", "autenticar"),
  T("Autorização", "Decidir o que essa pessoa pode fazer. Responde: \"ela pode ver ou alterar isto?\"", "autorizar"),
  T("Token", "Um \"crachá\" digital que o cliente apresenta em cada pedido para provar quem é e o que pode fazer.", "tokens"),
  T("OAuth 2.0", "Um padrão para uma pessoa autorizar um aplicativo a acessar seus dados sem entregar a senha a ele (como \"entrar com o Google\").", "OAuth", "OAuth2"),
  T("OIDC", "OpenID Connect: uma camada sobre o OAuth que, além de autorizar, informa quem é a pessoa que fez login."),
  T("PKCE", "Uma proteção extra do login por OAuth: o aplicativo cria um segredo temporário que só ele conhece, e assim um código roubado no caminho não serve a outra pessoa."),
  T("JWT", "Um token em formato de texto que carrega informações (quem é você, até quando vale) e uma assinatura que prova que não foi alterado.", "JWTs"),
  T("Claim", "Uma informação dentro de um token, como o id do usuário ou o seu papel.", "claims"),
  T("Escopo", "Uma permissão específica dada a um token, como \"ler pedidos\" ou \"escrever pedidos\".", "escopos", "scope", "scopes"),
  T("Assinatura", "Um selo matemático que prova que um conteúdo veio de quem diz e não foi alterado no caminho.", "assinado", "assinar"),
  T("Hash", "Uma \"impressão digital\" do conteúdo: o mesmo texto gera sempre o mesmo código curto, e qualquer mudança gera outro.", "hashes"),
  T("mTLS", "TLS nos dois sentidos: o servidor prova quem é e o cliente também, cada um com um certificado."),
  T("DPoP", "Uma técnica que amarra o token a quem o recebeu, para que, se ele for roubado, o ladrão não consiga usá-lo."),
  T("Certificado", "Um documento digital que prova a identidade de um servidor ou cliente, emitido por uma autoridade confiável.", "certificados"),
  T("BOLA", "Falha de autorização por objeto: a pessoa troca o id na URL (/pedidos/9 por /pedidos/10) e vê o dado de outra. É a falha mais comum em APIs."),
  T("BOPLA", "Falha de autorização por propriedade: a API mostra campos demais, ou aceita alterar campos que a pessoa não deveria (como o próprio papel)."),
  T("BFLA", "Falha de autorização por função: uma pessoa comum consegue chamar uma operação de administrador."),
  T("Mass assignment", "Quando a API grava no banco tudo que o cliente envia, inclusive campos que ele não devia controlar, como \"admin: true\".", "atribuição em massa"),
  T("RBAC", "Controle de acesso por papéis: cada pessoa tem um papel (admin, editor, leitor) e o papel define o que pode fazer."),
  T("ABAC", "Controle de acesso por atributos: a decisão considera características (departamento, horário, dono do dado), e não só o papel."),
  T("SSRF", "Enganar a API para ela mesma fazer uma requisição a um endereço escolhido pelo atacante, como a rede interna da empresa."),
  T("OWASP", "Uma comunidade que publica listas e guias de segurança. O \"Top 10 de APIs\" lista os dez riscos mais comuns."),
  T("STRIDE", "Uma lista de seis tipos de ameaça (falsificação, adulteração, repúdio, vazamento, negação de serviço e elevação de privilégio) para pensar como o atacante."),
  T("Shift-left", "Tratar a segurança no começo do projeto (no desenho e no código), em vez de só no fim."),
  T("Zero trust", "Não confiar em ninguém por padrão, nem na rede interna: cada pedido é verificado, sempre."),
  T("Tenant", "Um cliente (empresa) que usa o mesmo sistema compartilhado com outros. Os dados de cada tenant precisam ficar separados.", "tenants", "multi-tenant"),
  T("DDoS", "Um ataque que lota o serviço de pedidos vindos de milhares de máquinas ao mesmo tempo, para que ele pare de atender as pessoas reais."),
  T("Denial of wallet", "Um ataque que não derruba o serviço, mas faz você gastar muito dinheiro na nuvem (por exemplo, forçando milhões de execuções pagas)."),
  T("Rapid Reset", "Um ataque ao HTTP/2 que abre e cancela pedidos em altíssima velocidade, esgotando o servidor."),
  T("WAF", "Web Application Firewall: um filtro na frente da API que reconhece e bloqueia pedidos com cara de ataque."),
  T("FAPI", "Um conjunto de regras de segurança mais rígidas sobre o OAuth, criado para dados financeiros."),
  T("Open banking", "O sistema em que o cliente autoriza que outras empresas acessem os seus dados bancários por APIs padronizadas."),
  T("API zumbi", "Uma API antiga, esquecida, que ninguém mantém nem monitora, mas continua no ar.", "APIs zumbi", "zumbi"),
  T("API sombra", "Uma API criada sem o conhecimento da equipe de segurança ou de governança.", "APIs sombra", "shadow API"),
  T("Segredo", "Qualquer valor que não pode vazar: senha, chave de API, token. Nunca vai no código nem no log.", "segredos", "secrets", "secret"),

  /* ---- Contrato e OpenAPI ---- */
  T("OpenAPI", "Um formato padrão (em YAML ou JSON) para descrever uma API: os endereços, os dados aceitos e as respostas possíveis. Serve de manual e de contrato."),
  T("Contrato", "O acordo escrito sobre como a API se comporta. Quem consome e quem constrói seguem o mesmo documento.", "contratos"),
  T("Schema", "A descrição do formato de um dado: quais campos existem, de que tipo e quais são obrigatórios.", "schemas"),
  T("JSON Schema", "A linguagem usada para escrever schemas de dados em JSON."),
  T("$ref", "Uma referência dentro do OpenAPI: em vez de repetir um schema, você aponta para onde ele está definido."),
  T("allOf", "No schema, combina vários schemas: o dado precisa obedecer a todos.", "oneOf", "anyOf"),
  T("operationId", "O nome único de cada operação no OpenAPI, usado por ferramentas para gerar código e documentação."),
  T("Design-first", "Desenhar e combinar o contrato antes de escrever o código, para que todos trabalhem em cima do mesmo acordo."),
  T("Mock", "Uma versão de mentira da API que responde com dados de exemplo a partir do contrato, para o time de frontend começar antes do backend existir.", "mocks"),
  T("SDK", "Uma biblioteca pronta, em uma linguagem de programação, que facilita chamar a API sem montar as requisições à mão.", "SDKs"),
  T("Breaking change", "Uma mudança que quebra quem já usa a API, como remover um campo ou renomeá-lo.", "mudança incompatível", "mudanças incompatíveis", "breaking changes"),
  T("Versionamento", "Manter versões diferentes da API (/v1, /v2) para mudar sem quebrar quem usa a anterior."),
  T("Paginação", "Entregar uma lista longa em partes (páginas), em vez de tudo de uma vez.", "paginar"),
  T("Cursor", "Um marcador que diz \"continue a partir daqui\" na paginação, mais estável que contar páginas.", "cursores"),
  T("problem+json", "Um formato padrão para respostas de erro, com tipo, título, status e detalhe, para que o cliente entenda o problema.", "problem details"),
  T("Lint", "Uma checagem automática que aponta erros e desvios de padrão em um arquivo, como um corretor ortográfico para o contrato.", "linter"),
  T("Spectral", "Uma ferramenta de lint para OpenAPI, com regras que você define."),
  T("oasdiff", "Uma ferramenta que compara dois contratos OpenAPI e avisa se a mudança quebra quem já usa a API."),
  T("Prism", "Uma ferramenta que sobe um mock da API a partir do contrato OpenAPI."),
  T("Schemathesis", "Uma ferramenta que gera muitos pedidos de teste a partir do contrato e confere se a API responde como prometido."),
  T("Teste de contrato", "Um teste que confere se a API real respeita o que o contrato promete.", "testes de contrato"),
  T("Governança de APIs", "As regras e os processos que mantêm as APIs de uma empresa consistentes e seguras."),
  T("Design system", "Um conjunto de padrões e peças reutilizáveis (visuais e de contrato) que dá consistência a tudo que o time constrói."),

  /* ---- Entrega contínua ---- */
  T("Git", "O sistema que guarda o histórico de todas as mudanças no código e permite várias pessoas trabalharem juntas."),
  T("Pull request", "Um pedido para incluir uma mudança no código principal, aberto para revisão e testes antes de ser aceito.", "pull requests", "PR"),
  T("CI", "Integração contínua: a cada mudança, o sistema constrói o projeto e roda os testes automaticamente."),
  T("CD", "Entrega contínua: o caminho automático que leva uma versão aprovada até o ambiente onde as pessoas a usam."),
  T("Pipeline", "A esteira automática de etapas (construir, testar, verificar, publicar) pela qual uma mudança passa.", "pipelines"),
  T("Workflow", "Em GitHub Actions, o arquivo que descreve uma esteira: quando ela dispara e o que executa.", "workflows"),
  T("Job", "Um conjunto de passos de um workflow, executado em uma máquina limpa.", "jobs"),
  T("Runner", "A máquina temporária que executa os jobs de um workflow.", "runners"),
  T("GitHub Actions", "O sistema do GitHub para automatizar tarefas (testes, publicações) a partir de eventos como um pull request."),
  T("Environment", "Um destino de publicação (homologação, produção) com regras próprias, como exigir aprovação e guardar segredos específicos.", "environments"),
  T("Artefato", "O resultado de uma construção (um pacote, uma imagem de contêiner) que será testado e publicado.", "artefatos"),
  T("Contêiner", "Um pacote que leva o programa e tudo o que ele precisa para rodar igual em qualquer máquina.", "contêineres", "imagem de contêiner", "container"),
  T("Kubernetes", "Um sistema que roda e gerencia muitos contêineres em várias máquinas, reiniciando os que falham."),
  T("Supply chain", "A cadeia de coisas de terceiros que o seu software usa (bibliotecas, ações, imagens). Se uma for comprometida, a sua também fica em risco.", "cadeia de suprimentos"),
  T("SHA", "O identificador único de um commit (uma versão do código). Fixar uma ferramenta pelo SHA garante que é exatamente aquele código."),
  T("Matrix", "Um recurso que repete o mesmo job com combinações diferentes, como várias versões da linguagem."),
  T("Deploy", "Colocar uma versão nova do programa no ar.", "deploys", "deployment"),
  T("Release", "Liberar uma funcionalidade para os usuários. Pode ser diferente do deploy: o código pode estar no ar, mas desligado.", "releases"),
  T("Rollback", "Voltar à versão anterior quando a nova dá problema."),
  T("Canário", "Soltar a versão nova só para uma pequena parte dos usuários primeiro (como o canário na mina) e ampliar se tudo estiver bem.", "canary"),
  T("Blue-green", "Manter dois ambientes completos: o atual e o novo. Depois de testar o novo, troca-se todo o tráfego de uma vez."),
  T("Rolling", "Trocar as máquinas por uma versão nova em lotes, aos poucos."),
  T("Feature flag", "Um interruptor no código que liga ou desliga uma funcionalidade sem novo deploy.", "feature flags"),
  T("Harness", "Uma plataforma de entrega contínua que organiza builds, deploys, aprovações e verificações."),
  T("Delegate", "O agente do Harness que roda dentro da sua rede e executa as tarefas do pipeline.", "delegates"),
  T("Connector", "No Harness, a configuração de acesso a um sistema externo (Git, nuvem, registry).", "connectors"),
  T("Continuous Verification", "O recurso do Harness que compara as métricas da versão nova com as da anterior durante o deploy e reverte se piorar."),
  T("Infraestrutura como código", "Descrever servidores, redes e APIs em arquivos versionados, em vez de clicar em um console.", "IaC"),
  T("Terraform", "Uma ferramenta de infraestrutura como código que funciona com várias nuvens."),
  T("CloudFormation", "O serviço da AWS para criar infraestrutura a partir de arquivos de descrição."),
  T("SAM", "Uma extensão do CloudFormation que simplifica a descrição de aplicações serverless (funções e APIs)."),
  T("CDK", "Um kit para descrever a infraestrutura da AWS usando uma linguagem de programação."),
  T("Drift", "Quando a infraestrutura real fica diferente do que o código diz, por mudanças feitas fora dele."),

  /* ---- AWS ---- */
  T("AWS", "A nuvem da Amazon: serviços de computação, armazenamento e redes alugados pela internet."),
  T("API Gateway", "O serviço da AWS que recebe os pedidos da sua API e os encaminha, cuidando de autorização, limites e registro."),
  T("Lambda", "Um serviço da AWS que executa um pedaço de código quando algo o chama, sem você manter servidores. Você paga pelo uso.", "Lambdas"),
  T("Cold start", "O atraso da primeira execução de uma função depois de um tempo parada, enquanto o ambiente é preparado."),
  T("Concorrência", "Quantas execuções de uma função acontecem ao mesmo tempo.", "concurrency"),
  T("IAM", "O serviço da AWS que define quem pode fazer o quê, com usuários, papéis e políticas."),
  T("Papel IAM", "Uma identidade temporária com permissões definidas, que um serviço ou pessoa assume para fazer algo.", "role", "roles"),
  T("Trust policy", "A regra de um papel IAM que diz quem tem permissão para assumi-lo."),
  T("STS", "O serviço da AWS que entrega credenciais temporárias a quem prova sua identidade."),
  T("Credenciais temporárias", "Chaves de acesso que expiram sozinhas em pouco tempo, mais seguras que chaves permanentes."),
  T("ARN", "O \"endereço\" único de qualquer recurso na AWS, como uma função ou uma fila."),
  T("VPC", "Uma rede privada isolada dentro da nuvem, onde ficam os seus recursos."),
  T("VPC link", "Uma ponte privada do API Gateway até serviços dentro de uma VPC, sem passar pela internet."),
  T("Stage", "Uma versão publicada da API, com seu próprio endereço e configuração (por exemplo, dev, homolog, prod).", "stages"),
  T("Authorizer", "Um verificador que decide se um pedido pode passar pelo API Gateway, usando token, função ou usuário.", "authorizers"),
  T("Cognito", "O serviço da AWS para cadastro e login de usuários."),
  T("CloudWatch", "O serviço da AWS que reúne logs, métricas e alarmes."),
  T("X-Ray", "O serviço da AWS que mostra o caminho e o tempo de um pedido pelos serviços (traces)."),
  T("DynamoDB", "Um banco de dados da AWS que guarda itens por chave e escala sozinho."),
  T("Step Functions", "Um serviço da AWS que coordena uma sequência de passos (um fluxo de trabalho)."),
  T("VTL", "Velocity Template Language: a linguagem simples usada nos templates do API Gateway para transformar pedidos e respostas.", "mapping template", "mapping templates"),
  T("Usage plan", "No API Gateway, o plano que define limite e cota de uso para cada cliente que tem uma chave.", "usage plans"),
  T("x-amazon-apigateway-integration", "A extensão do OpenAPI em que você diz ao API Gateway para onde enviar cada operação (função, serviço ou HTTP) e como transformar os dados."),

  /* ---- Kong ---- */
  T("Kong", "Um gateway de APIs de código aberto que recebe, filtra e encaminha os pedidos usando plugins."),
  T("Plugin", "Um módulo que adiciona um recurso ao gateway, como autenticação ou limite de uso.", "plugins"),
  T("Upstream", "O serviço de destino para onde o gateway encaminha o pedido."),
  T("decK", "Uma ferramenta que gerencia a configuração do Kong como arquivos versionados."),
  T("DB-less", "Um modo do Kong que roda sem banco de dados, lendo a configuração de um arquivo."),
  T("Redis", "Um banco de dados muito rápido, em memória, usado para cache e contadores compartilhados."),
  T("Prometheus", "Uma ferramenta que coleta e guarda métricas dos sistemas."),
  T("Correlation id", "Um código único colocado em cada pedido para seguir a sua história em vários serviços e logs."),

  /* ---- OPA ---- */
  T("OPA", "Open Policy Agent: um programa que decide se algo é permitido, seguindo regras escritas em uma linguagem própria, separadas do código da aplicação."),
  T("Rego", "A linguagem em que as regras do OPA são escritas."),
  T("Política como código", "Escrever as regras de permissão e de governança em arquivos versionados e testados, e não em documentos ou na memória das pessoas."),
  T("PDP", "Policy Decision Point: o ponto que decide se algo é permitido (o OPA)."),
  T("PEP", "Policy Enforcement Point: o ponto que faz cumprir a decisão, bloqueando ou liberando o pedido."),
  T("Bundle", "Um pacote com políticas e dados que o OPA baixa e atualiza sozinho.", "bundles"),
  T("Decision log", "O registro de cada decisão tomada pelo OPA, para auditoria.", "decision logs"),
  T("Sidecar", "Um programa auxiliar que roda ao lado do principal, na mesma máquina, para uma tarefa específica."),
  T("Envoy", "Um proxy moderno muito usado na frente de serviços, capaz de consultar o OPA a cada pedido."),
  T("ext_authz", "O recurso do Envoy que pergunta a um serviço externo (como o OPA) se cada pedido pode passar."),
  T("Fail closed", "Em caso de dúvida ou falha, negar o acesso. O contrário (fail open) libera tudo quando o verificador cai."),
  T("Conftest", "Uma ferramenta que testa arquivos de configuração (YAML, JSON, Terraform) contra regras em Rego."),
  T("Gatekeeper", "Um guarda no Kubernetes que recusa objetos que não seguem as regras definidas."),
  T("Input", "No OPA, os dados da pergunta enviados para a decisão: quem pede, o que quer e sobre qual recurso."),
];

/** Escapa o texto para uso dentro de uma expressão regular. */
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const forms: { re: string; term: Term }[] = GLOSSARY.flatMap((t) => t.match.map((m) => ({ re: esc(m), term: t }))).sort((a, b) => b.re.length - a.re.length);
const byForm = new Map(forms.map((f) => [f.re.replace(/\\(.)/g, "$1").toLowerCase(), f.term]));
const ALT = forms.map((f) => f.re).join("|");

/** Marca a primeira ocorrência de cada termo no HTML de um passo. Não mexe em <code> nem em tags. */
export function annotate(html: string, used: Set<string>): string {
  const re = new RegExp(`(?<![\\p{L}\\p{N}_$-])(${ALT})(?![\\p{L}\\p{N}_-])`, "giu");
  let code = 0;
  return html
    .split(/(<[^>]+>)/)
    .map((part) => {
      if (part.startsWith("<")) {
        if (/^<code[\s>]/i.test(part)) code++;
        else if (/^<\/code>/i.test(part)) code = Math.max(0, code - 1);
        return part;
      }
      if (code > 0 || !part.trim()) return part;
      return part.replace(re, (m) => {
        const term = byForm.get(m.toLowerCase());
        if (!term || used.has(term.id)) return m;
        used.add(term.id);
        return `<button type="button" class="gl" data-t="${term.id}">${m}</button>`;
      });
    })
    .join("");
}

/** Termos citados em um conjunto de textos, na ordem em que aparecem. */
export function termsIn(texts: string[]): Term[] {
  const used = new Set<string>();
  texts.forEach((t) => annotate(t, used));
  return GLOSSARY.filter((t) => used.has(t.id));
}

export const termById = (id: string) => GLOSSARY.find((t) => t.id === id);
