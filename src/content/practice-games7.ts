import type { PracticeItem, Lesson, Story } from "./types";

type Lv = Lesson["level"];
type Tree = { t: string; c?: [string, Tree][]; e?: "good" | "ok" | "bad"; l?: string };

const ST = (id: string, title: string, blurb: string, lesson: string, level: Lv, intro: string, tree: Tree): PracticeItem => {
  const nodes: Story["nodes"] = {};
  let n = 0;
  const build = (x: Tree): string => {
    const key = `n${n++}`;
    nodes[key] = { text: x.t, end: x.e, lesson: x.l, choices: undefined };
    if (x.c) nodes[key].choices = x.c.map(([label, sub]) => ({ label, next: build(sub) }));
    return key;
  };
  const start = build(tree);
  return { kind: "story", id, title, blurb, lesson, level, minutes: 4, intro, start, nodes };
};
const G = (t: string, l: string): Tree => ({ t, e: "good", l });
const K = (t: string, l: string): Tree => ({ t, e: "ok", l });
const B = (t: string, l: string): Tree => ({ t, e: "bad", l });

export const GAME_PRACTICE_7: PracticeItem[] = [
  ST("aventura-chave-vazada", "Aventura: a chave na madrugada", "Uma chave de produção apareceu num repositório público. Cada decisão conta.", "deteccao-e-testes-de-seguranca", "Intermediário", "São 3h da manhã. O scanner de segredos avisa que uma chave de API de produção foi publicada num repositório público. Você é a pessoa de plantão.", {
    t: "O alerta mostra que o commit foi publicado há 40 minutos. O que você faz primeiro?",
    c: [
      ["Apagar o commit e fazer force-push", { t: "O commit some do histórico visível, mas cópias e caches já podem ter a chave. Você ainda precisa decidir sobre a chave.", c: [
        ["Dormir de novo: o problema foi removido", B("Às 7h, o time vê cobranças estranhas na conta de um parceiro. Alguém copiou a chave nos 40 minutos de exposição.", "Apagar o commit não desfaz a exposição. Revogue sempre a chave: assuma que ela foi copiada.")],
        ["Revogar a chave agora", K("A chave vazada deixa de valer, mas você a revogou sem preparar a nova e alguns serviços ficam sem acesso por uma hora.", "Revogar foi certo. O ideal é ter um processo de rotação que emita a chave nova ao mesmo tempo.")],
      ] }],
      ["Revogar a chave imediatamente e emitir uma nova", { t: "A chave antiga deixa de valer. Os serviços legítimos recebem a nova pelo cofre de segredos. Agora, o que vem a seguir?", c: [
        ["Analisar os logs de uso da chave nas últimas 24 horas", G("Os logs mostram duas chamadas de um IP desconhecido, ambas bloqueadas pela revogação. Você documenta, avisa o time de segurança e adiciona um scanner de segredos ao CI.", "Revogar primeiro, investigar depois e corrigir a causa (scanner no CI e cofre) é a ordem certa.")],
        ["Encerrar o incidente sem olhar os logs", K("Tudo parece normal, mas você não sabe se houve acesso indevido antes da revogação.", "Sem analisar os logs, você não sabe se precisa avisar clientes ou autoridades.")],
      ] }],
    ],
  }),
  ST("aventura-parceiro-acesso-total", "Aventura: o parceiro quer acesso total", "Um parceiro grande pede o escopo admin. Como negociar sem abrir mão da segurança?", "autorizacao-bola", "Intermediário", "Um parceiro importante pede um token com permissão total na sua API, para \"não ter problemas\" na integração. O time comercial está pressionando.", {
    t: "Qual é a sua resposta?",
    c: [
      ["Conceder o escopo admin, para fechar o negócio logo", { t: "Duas semanas depois, o app do parceiro tem um bug que apaga pedidos em massa com o token admin.", c: [
        ["Culpar o parceiro", B("O parceiro responde que você deu a permissão. Os pedidos precisam ser restaurados do backup, e o contrato é questionado.", "Permissão demais transforma qualquer bug em incidente. Aplique o menor privilégio desde o início.")],
        ["Restringir o token agora, para o que o parceiro usa de fato", K("O estrago foi contido, mas o dano já aconteceu. Você define escopos finos depois do incidente.", "Corrigir é melhor do que não corrigir, mas é mais barato fazer isso antes do incidente.")],
      ] }],
      ["Levantar o que o parceiro precisa fazer e propor escopos específicos", { t: "O parceiro precisa ler pedidos e criar entregas. Você propõe os escopos pedidos:ler e entregas:escrever.", c: [
        ["Emitir os dois escopos, com tokens de vida curta e limites por cliente", G("A integração funciona, e o parceiro usa apenas o que precisa. Quando o app dele tem um bug, o estrago é pequeno e rastreável.", "Escopos finos, tokens curtos e limites por cliente reduzem o raio de impacto de qualquer erro, do parceiro ou do atacante.")],
        ["Emitir os escopos, mas sem limite por cliente", K("A integração funciona. Meses depois, um loop do parceiro gera milhões de chamadas e derruba a API para outros clientes.", "O escopo é só uma parte: rate limiting por cliente protege o resto dos usuários de um parceiro com problema.")],
      ] }],
    ],
  }),
  ST("aventura-lancamento-sexta", "Aventura: lançamento na sexta-feira", "A API nova vai ao ar na sexta à tarde. Que cuidados você toma?", "versionamento-e-checklist", "Intermediário", "A equipe quer lançar a API de pagamentos v2 na sexta, às 17h. Você é a pessoa que decide o plano de lançamento.", {
    t: "Como lançar?",
    c: [
      ["Deploy completo agora, para todos, e torcer", { t: "Às 18h, a taxa de erros sobe para 12% e os clientes reclamam.", c: [
        ["Investigar no código, sem voltar a versão", B("O fim de semana vai embora na depuração, e os clientes ficam sem pagamentos.", "Sem rollback rápido, um problema no lançamento vira uma crise. Volte à versão estável e depure depois.")],
        ["Fazer rollback para a v1", K("A taxa de erros volta ao normal em minutos. O lançamento foi adiado, mas o impacto ficou pequeno.", "O rollback salvou o dia, mas um lançamento gradual teria exposto o problema a 5% dos usuários, e não a todos.")],
      ] }],
      ["Lançar de forma gradual (canário) para 5% do tráfego, com monitoramento", { t: "Com 5% do tráfego, você vê erros 500 em um tipo de cartão específico.", c: [
        ["Interromper o canário e corrigir antes de avançar", G("Só 5% dos usuários viram o problema por alguns minutos. Na segunda-feira, a correção vai a 100% do tráfego sem surpresa.", "Canário, métricas e a decisão de parar limitam o impacto. Lançar com controle vale mais do que lançar rápido.")],
        ["Ignorar e subir para 100%, porque são poucos casos", B("A taxa de falha de pagamentos com aquele cartão vira um incidente para todos.", "Um sinal de erro num canário é um aviso. Ignorá-lo desperdiça o motivo de ter um canário.")],
      ] }],
    ],
  }),
  ST("aventura-pico-black-friday", "Aventura: o pico da Black Friday", "O tráfego está dez vezes acima do normal. O que priorizar?", "cache", "Intermediário", "Às 10h da Black Friday, a latência da API de produtos passa de 150 ms para 2 s. O banco está a 97% de CPU.", {
    t: "Primeira ação?",
    c: [
      ["Dobrar o número de servidores da API", { t: "Os servidores novos sobem, mas a latência quase não muda, porque o gargalo é o banco, e agora há ainda mais conexões chegando a ele.", c: [
        ["Dobrar o tamanho do banco", K("A situação melhora, mas o custo é alto, e 85% das leituras ainda são repetidas.", "Ajuda, mas não ataca a causa: leituras repetidas que não precisavam chegar ao banco.")],
        ["Colocar um cache com TTL curto na frente do banco", G("A maior parte das leituras passa a ser respondida pelo cache, a CPU do banco cai e a latência volta ao normal.", "Quando a carga é de leituras repetidas, cache é a alavanca mais barata. Lembre do TTL e da invalidação.")],
      ] }],
      ["Colocar um cache com TTL curto na frente do banco", { t: "A latência cai para 200 ms, mas alguns clientes veem o preço antigo depois de uma atualização.", c: [
        ["Invalidar o cache no momento em que o preço muda", G("Preços ficam corretos e a carga no banco segue baixa.", "Invalidação por evento mantém o cache correto sem abrir mão do ganho.")],
        ["Remover o cache, porque ele causou o problema", B("A carga volta ao banco, a latência sobe e o pico derruba a API.", "O problema não era o cache, e sim a invalidação. Remover o cache devolve o gargalo original.")],
      ] }],
    ],
  }),
  ST("aventura-quebra-de-contrato", "Aventura: o campo renomeado", "Um time quer renomear um campo. Quem decide e como?", "versionamento-e-checklist", "Intermediário", "Um time quer renomear price para priceCents em uma API usada por 3 apps móveis e 12 integrações de parceiros.", {
    t: "O que você recomenda?",
    c: [
      ["Renomear e publicar direto: é mais limpo", B("Os apps antigos mostram telas em branco, e parceiros enviam chamados ao longo do fim de semana.", "Renomear é remover o campo antigo para quem o usa. Sem compatibilidade, é uma breaking change.")],
      ["Manter os dois campos por um período e avisar", { t: "Você mantém price e price­Cents e publica um aviso de depreciação, com data de fim.", c: [
        ["Enviar Deprecation e Sunset nas respostas e acompanhar quem ainda usa o campo antigo", G("Na data combinada, 98% já migraram e os poucos restantes foram avisados diretamente. O campo antigo sai sem surpresa.", "Depreciar com prazo, avisos nos headers e telemetria de uso permite remover com segurança.")],
        ["Manter os dois campos para sempre", K("Ninguém quebra, mas a API vira um depósito de campos duplicados.", "Compatibilidade sem fim cobra o seu preço. A depreciação precisa terminar em remoção.")],
      ] }],
    ],
  }),
  ST("aventura-pentest-bola", "Aventura: o pentest achou um BOLA", "O relatório diz que dá para ler pedidos de outros clientes. E agora?", "autorizacao-bola", "Avançado", "O pentest do trimestre encontrou um BOLA: GET /pedidos/{id} devolve o pedido de qualquer cliente. Você lidera a correção.", {
    t: "Como você começa?",
    c: [
      ["Corrigir só aquele endpoint e fechar o chamado", { t: "O endpoint passa a checar o dono. Duas semanas depois, o mesmo problema aparece em /faturas/{id}.", c: [
        ["Corrigir também esse e seguir", B("Todo mês surge um novo endpoint com o mesmo problema.", "Corrigir caso a caso não elimina a classe do problema. Falta uma defesa central.")],
        ["Criar uma checagem de dono central e testes automáticos de acesso", G("Um middleware verifica a propriedade do objeto em toda rota, e os testes de CI tentam acessar objetos de outros usuários. A classe de falha desaparece.", "Centralize a autorização e teste o acesso entre usuários no CI.")],
      ] }],
      ["Procurar o padrão: onde mais a API usa o id da URL sem checar o dono?", { t: "A busca mostra 14 endpoints com o mesmo padrão.", c: [
        ["Corrigir os 14 e criar testes automatizados de acesso entre usuários", G("Os 14 pontos são corrigidos, e o CI passa a barrar qualquer endpoint novo sem a checagem.", "Tratar a causa, e não só o sintoma, é o que evita que a falha volte.")],
        ["Corrigir os 14, mas sem testes", K("Os 14 estão corrigidos hoje. Daqui a seis meses, ninguém terá certeza de que o 15º será seguro.", "Sem teste automático, a correção depende da memória de quem escreve o próximo endpoint.")],
      ] }],
    ],
  }),
  ST("aventura-fatura-nuvem", "Aventura: a fatura triplicou", "A API vai bem, mas a conta da nuvem não. O que fazer?", "ddos-e-denial-of-wallet", "Avançado", "A fatura de funções serverless triplicou. A API está rápida e sem erros. Você suspeita de abuso.", {
    t: "Qual é o primeiro passo?",
    c: [
      ["Ignorar: se está rápido, está bom", B("A fatura continua a subir, e o orçamento do trimestre acaba em 10 dias.", "Em serverless, abuso pode aparecer só na fatura. Meça custo por rota.")],
      ["Medir invocações e custo por rota", { t: "Uma rota de geração de relatório recebe milhões de chamadas anônimas.", c: [
        ["Exigir autenticação, limitar a concorrência da função e criar alarmes de orçamento", G("As chamadas anônimas passam a ser recusadas na borda, a concorrência tem teto e um alarme avisa em 80% do orçamento.", "Autenticação antes do trabalho caro, teto de concorrência e alarmes são as defesas contra denial of wallet.")],
        ["Só aumentar o orçamento", K("A API segue de pé, mas você está pagando o atacante.", "Aumentar o orçamento não resolve. O custo do abuso continua a crescer.")],
      ] }],
    ],
  }),
  ST("aventura-desligar-v1", "Aventura: desligar a v1", "A API antiga ainda recebe tráfego. Como aposentá-la?", "inventario-e-consumo-inseguro", "Intermediário", "A v1 da API deveria ter sido desligada há um ano, mas ainda recebe 3% do tráfego, e ninguém sabe de quem.", {
    t: "O que fazer?",
    c: [
      ["Desligar a v1 amanhã: já avisamos no ano passado", B("Um parceiro grande, que dependia da v1 sem você saber, fica sem integração e escala o problema para a diretoria.", "Antes de desligar, descubra quem usa a API. Aviso genérico não basta.")],
      ["Descobrir quem ainda chama a v1 pelos logs do gateway", { t: "Você encontra 5 clientes ativos, entre eles um parceiro importante.", c: [
        ["Avisá-los diretamente, dar um prazo, enviar Sunset nas respostas e desligar na data", G("Os cinco migram no prazo. A v1 sai do ar sem surpresas, e um alvo a menos fica exposto.", "Descoberta, aviso direto, prazo e desligamento de fato é o ciclo completo.")],
        ["Avisá-los e deixar a v1 no ar para sempre, sem prazo", K("Ninguém reclama, mas a v1 continua um zumbi, sem manutenção.", "Sem data de fim, a depreciação vira promessa vazia e a API segue como risco.")],
      ] }],
    ],
  }),
  ST("aventura-oauth-mobile", "Aventura: login no app de celular", "Escolha o fluxo OAuth certo para um app público.", "oauth2-pkce", "Intermediário", "Você vai implementar o login do app de celular da empresa usando OAuth 2.0.", {
    t: "Qual fluxo usar?",
    c: [
      ["Implicit: o token já volta na URL, é mais simples", B("Um app malicioso intercepta o token na URL de retorno e acessa a conta do usuário.", "O fluxo implicit é legado e expõe o token. Use authorization code com PKCE.")],
      ["Authorization code com PKCE", { t: "O fluxo funciona. Agora você decide como guardar os tokens no aparelho.", c: [
        ["Guardar no armazenamento seguro do sistema (Keychain ou Keystore), com access token de vida curta", G("Mesmo que o aparelho seja analisado, os tokens ficam protegidos e expiram logo. O refresh token é rotacionado.", "Armazenamento seguro, tokens curtos e rotação do refresh token reduzem o dano de um vazamento.")],
        ["Guardar em um arquivo de texto no aparelho, para simplificar", K("Funciona, mas qualquer app com acesso ao arquivo lê os tokens.", "Tokens são segredos. Guarde em armazenamento protegido pelo sistema.")],
      ] }],
    ],
  }),
  ST("aventura-terceiro-instavel", "Aventura: o parceiro que cai", "A API de CEP de terceiros fica fora do ar e leva o seu checkout junto.", "timeouts-retries-idempotencia", "Avançado", "Seu checkout consulta uma API de terceiros para validar o endereço. Hoje ela ficou lenta, e o checkout inteiro travou.", {
    t: "Como evitar que isso se repita?",
    c: [
      ["Aumentar o timeout para 60 segundos, para dar tempo", { t: "O checkout agora espera 60 s por chamada, e as threads se acumulam.", c: [
        ["Aumentar o número de threads", B("As threads novas também travam, e o checkout todo cai com a sobrecarga.", "Esperar mais não resolve uma dependência lenta. Falhe rápido.")],
        ["Voltar para um timeout curto, com circuit breaker", K("O checkout fica estável, mas sem validar o endereço quando o parceiro cai.", "Timeout curto e circuit breaker protegem você. Falta ainda um plano alternativo.")],
      ] }],
      ["Timeout curto, circuit breaker e um plano alternativo", { t: "Com o breaker aberto, o checkout precisa continuar a funcionar.", c: [
        ["Aceitar o endereço digitado e validar depois, em segundo plano", G("O cliente conclui a compra, e a validação roda depois, quando o parceiro volta. A queda dele deixa de ser a sua queda.", "Degradação graciosa: o serviço continua, com uma função reduzida, enquanto a dependência se recupera.")],
        ["Recusar todas as compras enquanto o parceiro estiver fora", K("O checkout não trava, mas você perde vendas durante a queda inteira.", "Falhar rápido é bom, mas dá para ir além e manter o negócio funcionando de forma reduzida.")],
      ] }],
    ],
  }),
];
