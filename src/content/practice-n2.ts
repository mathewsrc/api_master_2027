import type { PracticeItem } from "./types";
import { m, f } from "./lessons/helpers";
import { C, M, O, S, Q, B, Z, D, A, L, W, MEM, DET, PA, ST, G, K, B2 } from "./practice-h";
import { nd, INC, WK, QZ } from "./practice-n-h";

export const NOVO_CICD: PracticeItem[] = [
  C("cards-gha-fundamentos", "Cartas: GitHub Actions", "Eventos, jobs, runners e segurança.", "github-actions-fundamentos", "Iniciante", [
    ["Onde ficam os workflows?", "Em arquivos YAML na pasta .github/workflows/ do repositório."],
    ["O que é um job?", "Um conjunto de steps que roda em um runner limpo. Jobs rodam em paralelo, a menos que haja needs."],
    ["Para que serve needs?", "Para ordenar os jobs: um só começa depois que os listados terminam com sucesso."],
    ["O que é um environment?", "Um destino (como producao) com segredos próprios, regras de aprovação e restrição de branches."],
    ["Como reduzir o poder do GITHUB_TOKEN?", "Declarando permissions: com o mínimo (contents: read) e elevando só no job que precisa."],
    ["Por que fixar as actions pelo SHA do commit?", "Uma tag móvel como @v3 pode ser alterada; o SHA garante o código que você revisou."],
    ["O que é um reusable workflow?", "Um workflow com o gatilho workflow_call, chamado por outros repositórios para padronizar o pipeline."],
    ["O que torna um check obrigatório?", "A regra de proteção da branch: sem o check verde, o merge é bloqueado."],
  ]),
  C("cards-gha-oidc", "Cartas: OIDC com a AWS", "Credenciais temporárias no lugar de chaves.", "github-actions-oidc-aws", "Avançado", [
    ["Qual a permissão do workflow para pedir o token OIDC?", "permissions: id-token: write."],
    ["Que action assume o papel na AWS?", "aws-actions/configure-aws-credentials, com role-to-assume."],
    ["Qual a condição aud da trust policy?", "sts.amazonaws.com."],
    ["Por que a condição sub é a mais importante?", "Ela limita qual repositório, branch ou environment assume o papel. Com curinga, qualquer repositório o assume."],
    ["Quanto duram as credenciais?", "Em torno de uma hora, e só existem no job."],
    ["Como dar aprovação ao deploy de produção?", "Com um environment protegido: o job declara environment e o sub inclui o environment."],
    ["Por que um papel por ambiente?", "Para o papel de produção só ser assumido por um deploy aprovado, e limitar o dano de um incidente."],
  ]),
  C("cards-ci-contrato", "Cartas: CI do contrato", "Lint, breaking changes e testes.", "ci-contrato-openapi", "Intermediário", [
    ["O que o Spectral faz?", "Faz o lint do OpenAPI com regras: operationId, descrições, segurança declarada, padrões de nome."],
    ["O que o oasdiff detecta?", "Mudanças incompatíveis entre duas versões do contrato: campo removido, tipo alterado, parâmetro obrigatório novo."],
    ["O que o Prism oferece?", "Um servidor mock a partir do contrato, para os clientes testarem."],
    ["O que o Schemathesis faz?", "Gera requisições a partir do schema e confere se as respostas obedecem ao contrato."],
    ["Em que ordem rodar os jobs?", "Os rápidos (lint e diff) primeiro, os testes de contrato depois, e SDK e docs só na main."],
    ["Qual a saída certa para uma quebra intencional?", "Uma nova versão da API ou um processo de depreciação, e não um merge silencioso."],
  ]),
  C("cards-harness-pipelines", "Cartas: Harness", "Stages, delegate, connectors e templates.", "harness-pipelines", "Intermediário", [
    ["O que é um stage de CI?", "O stage que faz o build, os testes e a publicação do artefato."],
    ["O que é um delegate?", "Um agente que roda na sua infraestrutura, executa as tarefas e abre só conexões de saída para a plataforma."],
    ["O que é um connector?", "A definição de acesso a Git, registry, nuvem ou cluster, referenciando segredos de um secrets manager."],
    ["Service, environment e infrastructure definition?", "O que entregar, onde (homologação ou produção) e a infraestrutura concreta."],
    ["O que faz o Test Intelligence?", "Roda só os testes afetados pela mudança, para encurtar a CI."],
    ["Para que servem os templates?", "Para concentrar o padrão de build e deploy e deixar os times só com parâmetros."],
  ]),
  C("cards-harness-estrategias", "Cartas: estratégias de deploy", "Rolling, blue-green e canário.", "harness-estrategias-deploy", "Avançado", [
    ["Como funciona o rolling?", "Troca as instâncias em lotes, sem capacidade extra, com as duas versões convivendo."],
    ["Como funciona o blue-green?", "Sobe o ambiente novo ao lado e troca o roteamento; o rollback é voltar o roteamento."],
    ["Como funciona o canário?", "A versão nova recebe fases crescentes do tráfego, com verificação entre elas."],
    ["O que é o Continuous Verification?", "A comparação automática das métricas e dos logs da versão nova com a anterior, durante o deploy."],
    ["Quando o rollback automático é seguro?", "Quando a versão antiga ainda funciona com o estado atual, como o esquema do banco."],
    ["Deploy e release são a mesma coisa?", "Não: deploy põe o código em produção; release expõe a funcionalidade, e uma feature flag separa os dois."],
  ]),
  M("match-gha-termos", "Combine: termos do GitHub Actions", "Cada termo com o seu significado.", "github-actions-fundamentos", "Iniciante", [
    ["on:", "O evento que dispara o workflow"], ["runner", "A máquina que executa um job"], ["needs", "Ordena jobs"], ["environment", "Destino com segredos e aprovação"], ["permissions", "Limita o GITHUB_TOKEN"],
  ]),
  M("match-oidc-claims", "Combine: claims e condições do OIDC", "O que cada uma controla.", "github-actions-oidc-aws", "Avançado", [
    ["aud", "Para quem o token foi emitido: sts.amazonaws.com"], ["sub", "Qual repositório e qual branch ou environment"], ["id-token: write", "Permite ao job pedir o token"], ["role-to-assume", "O papel IAM que o job assume"], ["Federated", "O provedor de identidade confiável na trust policy"],
  ]),
  M("match-harness-conceitos", "Combine: conceitos do Harness", "Termo e função.", "harness-pipelines", "Intermediário", [
    ["Delegate", "Agente dentro da sua rede"], ["Connector", "Acesso a Git, nuvem ou registry"], ["Service", "O que será entregue"], ["Environment", "Onde será entregue"], ["Template", "Padrão reutilizável"],
  ]),
  O("ordem-pipeline-contrato", "Ordene: o CI do contrato", "A sequência dos jobs em um pull request.", "ci-contrato-openapi", "Intermediário", "Um PR altera o openapi.yaml, e o pipeline deve validar o contrato.", [
    ["Lint com Spectral", "O mais rápido e mais barato primeiro."], ["Comparar com a main com o oasdiff", "Pega as quebras de compatibilidade."], ["Subir a API de homologação efêmera", "Os testes precisam de uma implementação."], ["Rodar os testes de contrato (Schemathesis)", "Confere a implementação contra o contrato."], ["Na main, gerar o SDK e publicar a documentação", "Só o que foi verificado e aprovado é publicado."],
  ]),
  O("ordem-oidc-setup", "Ordene: configurar o OIDC com a AWS", "Do provedor ao primeiro deploy.", "github-actions-oidc-aws", "Avançado", "A equipe quer parar de usar chaves de acesso nos secrets.", [
    ["Cadastrar o provedor OIDC do GitHub no IAM", "Cria a relação de confiança com o emissor."], ["Criar o papel com a trust policy restrita por aud e sub", "A confiança deve ser a mínima possível."], ["Anexar ao papel as permissões mínimas do deploy", "O token temporário só faz o necessário."], ["Ajustar o workflow: id-token: write e role-to-assume", "O job passa a pedir o token e assumir o papel."], ["Apagar a chave antiga e o usuário IAM", "Sem remover, o risco continua."],
  ]),
  O("ordem-harness-canario", "Ordene: um canário no Harness", "O pipeline de uma entrega gradual.", "harness-estrategias-deploy", "Avançado", "O pipeline entrega uma API de alto tráfego em produção.", [
    ["Build, testes e publicação da imagem", "O artefato imutável nasce na CI."], ["Portão de política e aprovação para produção", "Antes de qualquer tráfego real."], ["Canário de 5% com Continuous Verification", "A primeira fase expõe pouco."], ["Fases de 25% e 50%, com verificação entre elas", "Cada fase só avança se estiver saudável."], ["Promoção para 100% e limpeza da versão antiga", "A conclusão da entrega."],
  ]),
  S("sort-gha-seguro", "Classifique: seguro ou arriscado?", "Práticas em workflows.", "github-actions-fundamentos", "Intermediário", "Cada prática de um workflow é segura ou arriscada?", ["Segura", "Arriscada"], [
    ["permissions: contents: read no topo", 0, "Menor privilégio."], ["uses: acao/do-terceiro@main", 1, "Uma branch móvel pode mudar o código que você executa."], ["Actions fixadas pelo SHA do commit", 0, "O código revisado é o que roda."], ["Imprimir um segredo no log para depurar", 1, "O log expõe o segredo."], ["Environment de produção com aprovação", 0, "Um humano aprova o deploy."], ["pull_request_target executando código do fork", 1, "Roda com segredos sobre código não confiável."],
  ]),
  S("sort-ci-cd-onde", "Classifique: CI ou CD?", "Em que stage cada tarefa vive.", "harness-pipelines", "Iniciante", "Separe o que é integração contínua do que é entrega contínua.", ["CI", "CD"], [
    ["Compilar e rodar os testes unitários", 0, "Integração do código."], ["Publicar a imagem no registry", 0, "É o artefato da CI."], ["Aplicar o manifesto no cluster de produção", 1, "Entrega."], ["Pedir aprovação para produção", 1, "É uma etapa da entrega."], ["Escanear dependências", 0, "Antes do artefato seguir adiante."], ["Fazer o rollback de uma versão ruim", 1, "Parte da entrega."],
  ]),
  Q("rapido-gha", "Rápido: GitHub Actions", "Respostas curtas.", "github-actions-fundamentos", "Iniciante", 15, [
    ["Onde ficam os workflows?", [".github/workflows/", "/ci/", "/pipelines/", ".actions/"], 0, "Nessa pasta do repositório."],
    ["Como ordenar dois jobs?", ["needs", "after", "depends", "order"], 0, "O needs ordena os jobs."],
    ["Como proteger o deploy de produção?", ["Environment com aprovação", "Mudar o nome do job", "Mais runners", "Cache"], 0, "O environment exige revisores."],
    ["O que é fixar uma action pelo SHA?", ["Usar o commit exato, e não uma tag móvel", "Encurtar o nome", "Cachear a action", "Executá-la antes"], 0, "Garante o código revisado."],
    ["Qual a boa prática do GITHUB_TOKEN?", ["Permissões mínimas", "Escrita em tudo", "Compartilhar em logs", "Nunca usar"], 0, "Menor privilégio."],
    ["Para que serve a matrix?", ["Rodar o job em várias combinações", "Desenhar tabelas", "Guardar segredos", "Reduzir o log"], 0, "Testa várias versões em paralelo."],
    ["O que dispara um workflow de um pull request?", ["on: pull_request", "on: release", "on: cron", "on: deploy"], 0, "O evento é pull_request."],
  ]),
  Q("rapido-oidc", "Rápido: OIDC e a AWS", "Credenciais temporárias.", "github-actions-oidc-aws", "Avançado", 15, [
    ["Qual vantagem do OIDC sobre as chaves?", ["Credenciais temporárias, sem segredo guardado", "É mais rápido", "É gratuito", "Dispensa a AWS"], 0, "Não há nada de longa duração para vazar."],
    ["Qual permissão o workflow precisa?", ["id-token: write", "contents: write", "actions: read", "packages: write"], 0, "Para pedir o token."],
    ["Qual condição restringe o repositório?", ["sub", "aud", "iss", "exp"], 0, "O sub inclui o repositório e o environment."],
    ["O que há de errado com sub: repo:org/*?", ["Qualquer repositório da org assume o papel", "Nada", "É lento", "É inválido"], 0, "O curinga amplia demais."],
    ["Qual action assume o papel?", ["configure-aws-credentials", "checkout", "setup-node", "cache"], 0, "É a action oficial da AWS."],
    ["Quanto tempo valem as credenciais?", ["Cerca de uma hora", "Para sempre", "Um ano", "Um mês"], 0, "Expiram sozinhas."],
    ["Quantos papéis criar?", ["Um por ambiente", "Um para tudo", "Nenhum", "Um por pessoa"], 0, "Limita o dano."],
  ]),
  B("bug-gha-segredos", "Caça ao bug: o workflow inseguro", "Erros de segurança em um workflow de deploy.", "github-actions-fundamentos", "Intermediário", "A equipe de segurança reprovou este workflow de deploy.", "yaml", [
    "name: deploy", "on:", "  pull_request_target:", "permissions: write-all", "jobs:", "  deploy:", "    runs-on: ubuntu-latest", "    steps:", "      - uses: actions/checkout@main", "        with:", "          ref: ${{ github.event.pull_request.head.sha }}", "      - run: echo \"chave=${{ secrets.AWS_SECRET_ACCESS_KEY }}\"", "      - run: ./deploy.sh",
  ], [["pull_request_target", "Roda com segredos e executa código do fork, que não é confiável."], ["write-all", "Dá ao GITHUB_TOKEN permissões de escrita em tudo."], ["checkout@main", "Uma branch móvel pode ser alterada. Fixe pelo SHA."], ["echo \"chave=", "Imprime um segredo no log."]]),
  B("bug-gha-oidc-workflow", "Caça ao bug: o OIDC que não funciona", "Por que o job não assume o papel.", "github-actions-oidc-aws", "Avançado", "O job falha com 'Credentials could not be loaded' ao tentar assumir o papel.", "yaml", [
    "permissions:", "  contents: read", "jobs:", "  deploy:", "    runs-on: ubuntu-latest", "    environment: producao", "    steps:", "      - uses: aws-actions/configure-aws-credentials@v4", "        with:", "          role-to-assume: arn:aws:iam::111122223333:role/deploy-prod", "          aws-region: us-east-1",
  ], [["contents: read", "Falta id-token: write: sem ele o job não pode pedir o token OIDC."], ["configure-aws-credentials@v4", "A tag móvel permite a troca do código. Fixe a action pelo SHA."]]),
  B("bug-trust-policy", "Caça ao bug: a trust policy", "Erros na política de confiança do papel.", "github-actions-oidc-aws", "Avançado", "O papel de produção deveria ser assumido só pelo deploy aprovado.", "json", [
    "{", "  \"Effect\": \"Allow\",", "  \"Principal\": { \"Federated\": \"arn:aws:iam::111122223333:oidc-provider/token.actions.githubusercontent.com\" },", "  \"Action\": \"sts:AssumeRoleWithWebIdentity\",", "  \"Condition\": {", "    \"StringLike\": { \"token.actions.githubusercontent.com:sub\": \"repo:org/*\" }", "  }", "}",
  ], [["repo:org/*", "O curinga permite qualquer repositório da organização. Use repo:org/api:environment:producao."], ["\"Condition\": {", "Falta a condição de aud (sts.amazonaws.com), que deve estar junto da do sub."]]),
  B("bug-harness-pipeline", "Caça ao bug: o pipeline do Harness", "Falhas de segurança em um step.", "harness-pipelines", "Intermediário", "Uma política do Harness reprovou este pipeline.", "yaml", [
    "pipeline:", "  name: api-pedidos", "  identifier: api_pedidos", "  stages:", "    - stage:", "        name: deploy", "        type: Deployment", "        spec:", "          execution:", "            steps:", "              - step:", "                  type: ShellScript", "                  name: login", "                  spec:", "                    script: docker login -u admin -p SenhaFixa123",
  ], [["SenhaFixa123", "A senha está escrita no YAML. Use um segredo do secrets manager (<+secrets.getValue(...)>)."], ["type: Deployment", "O deploy não tem a aprovação nem o scan antes: a política exige um step de varredura e o de aprovação."]]),
  Z("cloze-gha-oidc", "Complete: o workflow com OIDC", "Preencha o que falta.", "github-actions-oidc-aws", "Avançado", "O job de deploy na AWS usa o OIDC.", "yaml", [
    "permissions:", "  id-token: [[0]]", "  contents: read", "jobs:", "  deploy:", "    environment: producao", "    steps:", "      - uses: aws-actions/configure-aws-credentials@<sha>", "        with:", "          role-to-assume: [[1]]", "          aws-region: us-east-1",
  ], ["write", "arn:aws:iam::111122223333:role/deploy-prod"], ["read", "none", "AKIAXXXXXXXX", "secrets.AWS_ACCESS_KEY_ID"], ["O job precisa de id-token: write para pedir o token.", "O papel é referenciado pelo ARN, e não por chaves."]),
  Z("cloze-gha-needs", "Complete: ordem e aprovação", "Os jobs de teste e deploy.", "github-actions-fundamentos", "Iniciante", "O deploy só deve rodar depois do teste e da aprovação.", "yaml", [
    "jobs:", "  teste:", "    runs-on: ubuntu-latest", "    steps:", "      - run: npm test", "  deploy:", "    needs: [[0]]", "    environment: [[1]]", "    runs-on: ubuntu-latest", "    steps:", "      - run: ./deploy.sh",
  ], ["teste", "producao"], ["deploy", "main", "build", "ubuntu"], ["O needs ordena: o deploy espera o teste.", "O environment com aprovação protege a produção."]),
  Z("cloze-oasdiff", "Complete: breaking changes no CI", "O job que protege o contrato.", "ci-contrato-openapi", "Intermediário", "O job compara o contrato do PR com o da main.", "yaml", [
    "- name: Comparar com a main", "  run: |", "    git show origin/main:openapi.yaml > base.yaml", "    oasdiff [[0]] base.yaml openapi.yaml --fail-on [[1]]",
  ], ["breaking", "ERR"], ["changelog", "diff", "NONE", "INFO"], ["O comando breaking lista as mudanças incompatíveis.", "Com --fail-on ERR, uma quebra reprova o job."]),
  Z("cloze-harness-step", "Complete: um step Run do Harness", "O YAML de um step de testes.", "harness-pipelines", "Intermediário", "Em um stage de CI, um step roda os testes.", "yaml", [
    "- step:", "    type: [[0]]", "    name: testes", "    identifier: testes", "    spec:", "      shell: [[1]]", "      command: npm test",
  ], ["Run", "Sh"], ["Deployment", "CI", "Bash2", "K8sRollingDeploy"], ["O step Run executa comandos de shell.", "O shell Sh é o padrão do step Run."]),
  D("duelo-ci-supply-chain", "Duelo: a cadeia de suprimentos do pipeline", "Ataques ao CI e a defesa certa.", "github-actions-fundamentos", "Avançado", "Você protege os workflows de um repositório da organização.", [
    ["Uma action de terceiros que você usa foi comprometida, e a tag @v3 apontou para um código malicioso.", "Actions fixadas pelo SHA e atualizadas por PR do Dependabot", "O SHA não muda sem você ver.", [["Confiar na tag", "A tag é móvel."], ["Cachear a action", "Cacheia o código malicioso."]]],
    ["Um PR de um fork tenta ler os segredos de deploy.", "Não usar pull_request_target para código do fork, e deixar segredos só em environments protegidos", "O fork não recebe os segredos.", [["Dar write-all ao token", "Aumenta o dano."], ["Rodar o PR com os segredos para testar", "Entrega os segredos ao atacante."]]],
    ["Um segredo aparece em um log depois de ser codificado em base64 por um script.", "Evitar imprimir segredos, rotacioná-los e usar OIDC onde existir", "A máscara só cobre o valor exato.", [["Confiar na máscara automática", "Uma versão codificada não é mascarada."], ["Apagar o log", "O segredo já vazou."]]],
    ["Alguém altera o workflow de um PR para assumir o papel de produção.", "Papel de produção só para o environment protegido, com a condição de sub", "O sub do PR não casa com a trust policy.", [["Mesmo papel para todos", "Dá produção a um PR."], ["Ocultar o ARN", "O ARN não é segredo."]]],
  ]),
  D("duelo-deploy-risco", "Duelo: o deploy que dá errado", "Cenários de entrega e a decisão certa.", "harness-estrategias-deploy", "Avançado", "Você é a pessoa de plantão durante uma entrega em produção.", [
    ["O canário de 5% mostra o p99 três vezes maior que a versão estável.", "Falhar a verificação e fazer o rollback automático", "Poucos usuários são afetados e o baseline decide.", [["Promover para ver se melhora", "Expõe todos."], ["Esperar uma hora", "Mantém o dano por mais tempo."]]],
    ["A versão nova exige uma coluna nova, e a antiga quebra sem ela.", "Mudança de esquema em duas etapas: expandir, e contrair depois", "As duas versões funcionam com o mesmo banco.", [["Alterar o banco e fazer o deploy de uma vez", "O rollback fica impossível."], ["Fazer o deploy na sexta à noite", "Piora o risco."]]],
    ["A aprovação manual é pedida sem nenhum contexto.", "Mostrar o diff, os testes e a política na aprovação", "A decisão passa a ter informação.", [["Aprovar todos os pedidos", "É um clique cego."], ["Remover a aprovação", "Perde-se o controle."]]],
    ["Uma funcionalidade nova precisa ser desligada rápido, sem novo deploy.", "Feature flag para desligar em um clique", "A release é separada do deploy.", [["Novo deploy de emergência", "É lento e arriscado."], ["Apagar o código", "Exige outro deploy."]]],
  ]),
  A("arq-pipeline-api", "Arquitetura: o pipeline de uma API", "Monte os portões de uma entrega segura.", "ci-contrato-openapi", "Avançado", "O pipeline entrega uma API crítica. Metas: bloquear mudanças ruins, reduzir o tempo e manter segurança.", [
    ["Mudanças ruins que chegam à produção", "por mês", 12, 1, "max"], ["Tempo do CI", "min", 35, 12, "max"], ["Segredos de longa duração", "chaves", 8, 0, "max"],
  ], [
    ["Spectral e oasdiff como checks obrigatórios", "Governança do contrato no PR", "shield", [-5, 1, 0]], ["Testes de contrato em ambiente efêmero", "Confere a implementação", "bot", [-4, 2, 0]], ["Cache e Test Intelligence", "Roda menos e mais rápido", "cache", [0, -30, 0]], ["OIDC no lugar de chaves", "Credenciais temporárias", "key", [0, 0, -8]], ["Canário com Continuous Verification", "Contém o erro que escapou", "monitor", [-3, 1, 0]],
  ]),
  L("log-gha-oidc", "Log: o OIDC que falha", "Ache a causa.", "github-actions-oidc-aws", "Avançado", "O deploy da branch de uma funcionalidade falha ao assumir o papel.", [
    "Run aws-actions/configure-aws-credentials", "Assuming role arn:aws:iam::111122223333:role/deploy-prod with OIDC", "Error: Could not assume role with OIDC: Not authorized to perform sts:AssumeRoleWithWebIdentity", "sub claim: repo:org/api:ref:refs/heads/feature-x",
  ], "Not authorized to perform", "Por que foi recusado?", ["O sub do branch não casa com a trust policy do papel de produção", "A chave expirou", "O runner está sem rede", "A região está errada"], "A trust policy só aceita o sub do environment de produção, e o da branch é outro."),
  L("log-harness-politica", "Log: a política que bloqueia", "Entenda a violação.", "opa-politicas-no-pipeline", "Avançado", "Um pipeline é bloqueado na execução.", [
    "Pipeline execution started: api-pedidos", "Policy set: governanca-producao", "Policy check failed: stage 'deploy' sem step de varredura", "Pipeline execution aborted: policy evaluation failed",
  ], "sem step de varredura", "O que faltou?", ["Um step de varredura de segurança antes do deploy", "O delegate", "Um template de CI", "Uma feature flag"], "A política exige o step antes de qualquer deploy."),
  PA("patch-gha-permissoes", "Corrija: permissões do workflow", "Menor privilégio no GITHUB_TOKEN.", "github-actions-fundamentos", "Intermediário", "Um workflow de CI com permissões demais.", "yaml", [
    "permissions: write-all", "jobs:", "  teste:", "    steps:", "      - uses: actions/checkout@main",
  ], [["write-all", "Qual a permissão adequada?", ["contents: read", "write-all", "admin: true", "none: none"], "permissions:\n  contents: read", "Só ler o código basta para os testes."], ["checkout@main", "Como fixar?", ["Pelo SHA do commit revisado", "@latest", "@master", "Sem versão"], "actions/checkout@<sha-do-commit>", "O SHA não muda sem revisão."]]),
  PA("patch-trust-sub", "Corrija: sub com curinga", "Restrinja a trust policy.", "github-actions-oidc-aws", "Avançado", "A trust policy aceita qualquer repositório da organização.", "json", [
    "\"StringLike\": {", "  \"token.actions.githubusercontent.com:sub\": \"repo:org/*\"", "}",
  ], [["repo:org/*", "Qual o valor seguro?", ["repo:org/api:environment:producao", "repo:*", "repo:org/*:*", "*"], "\"repo:org/api:environment:producao\"", "Repositório e environment fixados."], ["StringLike", "Qual operador, sem curinga?", ["StringEquals", "StringLike", "ForAnyValue", "Bool"], "\"StringEquals\": {", "Sem curinga, a igualdade basta."]]),
  ST("historia-gha-segredo", "História: a chave no log", "Um incidente de segredo em um workflow.", "github-actions-oidc-aws", "Avançado", "Um colega encontrou a AWS_SECRET_ACCESS_KEY no log público de uma execução, impressa por um script de depuração.", {
    t: "O que você faz primeiro?", c: [
      ["Revogo a chave imediatamente e verifico o CloudTrail", { t: "A chave está revogada. Há acessos suspeitos?", c: [["Migro o deploy para OIDC e removo as chaves", G("Sem chaves de longa duração, o risco desaparece e o incidente fica documentado.", "OIDC elimina o segredo que vaza.")], ["Crio outra chave e sigo igual", K("Resolve hoje, mas o problema volta.", "Trocar a chave não muda o risco.")]] }],
      ["Apago o log e sigo", B2("O log foi copiado por quem o viu, e a chave continua válida.", "Apagar o log não revoga a credencial.")],
      ["Espero a próxima rotação trimestral", B2("A chave segue válida por meses, exposta.", "Uma credencial vazada deve ser revogada na hora.")],
    ],
  }),
  ST("historia-harness-rollback", "História: o rollback do banco", "Um deploy que exige uma coluna nova.", "harness-estrategias-deploy", "Avançado", "A versão nova exige uma coluna renomeada. O canário de 5% mostra erros e o Continuous Verification dispara o rollback, mas a versão antiga não encontra a coluna antiga.", {
    t: "Qual a falha no desenho?", c: [
      ["A migração não foi compatível com as duas versões", { t: "Como evitar?", c: [["Expandir e contrair: adicionar a coluna nova, migrar e só depois remover a antiga", G("As duas versões funcionam com o mesmo banco, e o rollback é seguro.", "O esquema precisa ser compatível entre versões.")], ["Fazer o deploy no horário de menor tráfego", K("Reduz o impacto, mas não resolve a causa.", "A janela não corrige uma migração incompatível.")]] }],
      ["O canário deveria ser de 50%", B2("Expõe mais gente, e a causa continua.", "A fração não é o problema.")],
      ["Desligar o Continuous Verification", B2("Sem ele o erro só aparece pelos usuários.", "A verificação cumpriu o papel.")],
    ],
  }),
  W("term-oidc", "Termo: a identidade sem segredo", "github-actions-oidc-aws", "Avançado", "OIDC", ["Sigla de um protocolo de identidade", "Usado para o GitHub assumir papéis na AWS", "OpenID Connect"], "OIDC permite credenciais temporárias, sem chave guardada."),
  W("term-delegate", "Termo: o agente do Harness", "harness-pipelines", "Intermediário", "DELEGATE", ["Roda dentro da sua rede", "Abre conexões só de saída", "O agente que executa as tarefas do pipeline"], "O delegate executa as tarefas dentro da sua infraestrutura."),
  W("term-canario", "Termo: o pássaro da mina", "harness-estrategias-deploy", "Intermediário", "CANARIO", ["Recebe uma fração do tráfego primeiro", "Reduz o risco de uma versão nova", "Nome de um pássaro"], "O canário recebe uma pequena fração do tráfego.", "CANÁRIO"),
  W("term-spectral", "Termo: o lint do OpenAPI", "ci-contrato-openapi", "Intermediário", "SPECTRAL", ["Aplica regras ao seu contrato", "Usa um arquivo de regras versionado", "Uma ferramenta de lint de OpenAPI"], "O Spectral faz o lint do OpenAPI."),
  MEM("memoria-ci-contrato", "Memória: o CI do contrato", "ci-contrato-openapi", "Intermediário", [
    ["Spectral", "Lint com regras"], ["oasdiff", "Quebras de compatibilidade"], ["Prism", "Mock do contrato"], ["Schemathesis", "Testes gerados do schema"], ["Breaking change", "Remove campo ou muda tipo"], ["SDK", "Gerado do contrato"],
  ]),
  MEM("memoria-deploy-estrategias", "Memória: estratégias de deploy", "harness-estrategias-deploy", "Intermediário", [
    ["Rolling", "Lotes de instâncias"], ["Blue-green", "Troca de roteamento"], ["Canário", "Fração do tráfego"], ["Continuous Verification", "Compara métricas"], ["Feature flag", "Release sem deploy"], ["Rollback", "Volta à versão anterior"],
  ]),
  DET("detetive-gha-deploy", "Detetive: o deploy que parou de funcionar", "github-actions-oidc-aws", "Avançado", "Desde ontem, o deploy de produção falha ao assumir o papel, mas o de homologação funciona.", [
    ["Log do job", "Not authorized to perform sts:AssumeRoleWithWebIdentity, com sub: repo:org/api:ref:refs/heads/main.", true], ["Mudança recente", "Alguém removeu 'environment: producao' do job de deploy ontem.", true], ["Permissões do job", "id-token: write está presente.", false], ["Região", "us-east-1, igual à de homologação.", false], ["Versão da action", "A mesma de ontem.", false],
  ], "Qual a causa?", ["Sem o environment, o sub não casa com a trust policy de produção", "O OIDC foi desativado", "A região mudou", "A action foi atualizada"], "A trust policy exige o sub do environment, e o job passou a enviar o da branch."),
  DET("detetive-ci-lento", "Detetive: o CI que ficou lento", "github-actions-fundamentos", "Intermediário", "O CI passou de 8 para 35 minutos em uma semana, sem mudar o tamanho do código.", [
    ["Cache", "O passo de restauração do cache mostra 'Cache not found' em todas as execuções.", true], ["Chave do cache", "A chave inclui o github.sha, que muda a cada commit.", true], ["Runner", "A mesma imagem e o mesmo tamanho.", false], ["Testes", "O número de testes é o mesmo.", false], ["Rede", "Sem lentidão ao baixar.", false],
  ], "Qual a causa?", ["A chave do cache muda a cada commit, e ele nunca é reaproveitado", "Mais testes", "Um runner menor", "A rede"], "Use uma chave baseada no hash do arquivo de dependências."),
  QZ("quiz-cicd-geral", "Quiz: CI e CD", "Conceitos de entrega contínua.", "harness-pipelines", "Intermediário", [
    ["Qual a vantagem de promover o mesmo artefato em todos os ambientes?", ["O que foi testado é o que vai para produção", "É mais barato", "Dispensa a CI", "Evita a aprovação"], 0, "Reconstruir por ambiente introduz diferenças."],
    ["Por que o delegate abre só conexões de saída?", ["Para não exigir portas de entrada na sua rede", "Por ser mais rápido", "Para economizar", "Para esconder logs"], 0, "Reduz a superfície de ataque."],
    ["O que um template resolve?", ["O padrão do build e do deploy em um lugar só", "A velocidade", "O custo", "O DNS"], 0, "Muda uma vez e chega a todos."],
    ["O que o Test Intelligence faz?", ["Roda só os testes afetados pela mudança", "Escreve os testes", "Apaga testes lentos", "Roda em outro cluster"], 0, "Encurta a CI."],
    ["Quando o blue-green é preferível?", ["Quando precisa de um rollback quase instantâneo", "Quando não há orçamento", "Quando há um só servidor", "Nunca"], 0, "Voltar o roteamento é rápido."],
    ["Qual a função de uma feature flag?", ["Separar o deploy da release", "Acelerar o build", "Substituir o canário", "Cifrar o código"], 0, "Liga a funcionalidade sem novo deploy."],
  ]),
  QZ("quiz-cicd-seguranca", "Quiz: segurança do pipeline", "Segredos, OIDC e supply chain.", "github-actions-oidc-aws", "Avançado", [
    ["Qual o maior risco de uma chave de acesso em um secret?", ["Vale por muito tempo se vazar", "Ocupa espaço", "É lenta", "Nenhum"], 0, "Credencial sem expiração."],
    ["O que o sub da trust policy protege?", ["Quem pode assumir o papel", "A região", "O tamanho do log", "O tempo do job"], 0, "Repositório, branch ou environment."],
    ["Por que fixar a action pelo SHA?", ["A tag pode mudar para um código malicioso", "É mais bonito", "Roda mais rápido", "É obrigatório"], 0, "Garante o código revisado."],
    ["Qual o problema do pull_request_target?", ["Executa código de fork com acesso a segredos", "É lento", "Só funciona no Windows", "Nenhum"], 0, "Mistura contexto confiável e código não confiável."],
    ["O que fazer ao vazar um segredo?", ["Revogar na hora e checar o uso", "Esperar a rotação", "Apagar o log", "Ignorar"], 0, "Apagar o log não invalida."],
    ["Por que aprovações de produção precisam de contexto?", ["Sem ele viram um clique cego", "Por estética", "Por velocidade", "Para o Git"], 0, "Mostre o diff e os testes."],
  ]),
  WK("pf-pipeline-api", "Ache as falhas: o pipeline", "Onde este pipeline arrisca a produção?", "github-actions-oidc-aws", "Avançado", "Marque os pontos que precisam de correção.", [
    nd("pr", "doc", "Pull request", 90, 220), nd("ci", "bot", "Workflow", 330, 220, "AWS_SECRET_ACCESS_KEY em secret"), nd("act", "service", "Action de terceiros", 560, 100, "@main"), nd("prod", "gateway", "Produção", 690, 330, "sem aprovação"),
  ], [f("pr", "ci", "dispara"), f("ci", "act", "usa"), f("ci", "prod", "deploy")], ["ci", "act", "prod"], {
    ci: "A chave de longa duração em um secret deve ser substituída por OIDC com credenciais temporárias.",
    act: "A branch @main muda sem aviso: fixe pelo SHA e atualize por PR.",
    prod: "O deploy de produção sem aprovação nem política não tem um portão humano nem automático.",
  }),
  WK("pf-contrato-ci", "Ache as falhas: o CI do contrato", "O que deixa passar um contrato quebrado?", "ci-contrato-openapi", "Intermediário", "Marque os pontos fracos do pipeline.", [
    nd("pr", "doc", "PR com openapi.yaml", 90, 220), nd("lint", "shield", "Spectral", 330, 100, "só avisos, nunca erro"), nd("diff", "monitor", "oasdiff", 330, 340, "desligado"), nd("main", "gateway", "main", 690, 220),
  ], [f("pr", "lint", "valida"), f("pr", "diff", "compara"), f("pr", "main", "merge")], ["lint", "diff"], {
    lint: "Com as regras só em nível de aviso, nenhuma violação bloqueia o PR.",
    diff: "Sem o oasdiff, uma mudança incompatível não é detectada antes do merge.",
  }),
  INC("incidente-chave-no-log", "A chave no log público", "Um segredo apareceu em uma execução.", "github-actions-fundamentos", "Avançado", "Um script de depuração imprimiu uma chave de produção no log de uma execução de um repositório público.", [
    nd("log", "doc", "Log público", 110, 220, "chave visível", "bad"), nd("cloud", "gateway", "Conta da nuvem", 690, 220, "chave ativa", "bad"),
  ], [f("log", "cloud", "uso indevido possível", "bad", 2)], [m("Tempo exposta", "3 h", "bad"), m("Acessos suspeitos", "a verificar", "warn"), m("Chave", "ativa", "bad")], [
    ["Revogar a chave, revisar os logs de acesso e migrar para OIDC", "good", "A exposição para na hora, a investigação mostra se houve uso, e a causa raiz desaparece.", [m("Chave", "revogada", "ok"), m("Acessos suspeitos", "investigados", "info"), m("Risco futuro", "removido", "ok")]],
    ["Apagar o log", "bad", "Quem o copiou ainda tem a chave, que segue válida.", [m("Chave", "ativa", "bad"), m("Exposição", "continua", "bad"), m("Risco", "alto", "bad")]],
    ["Trocar a chave sem investigar", "ok", "Fecha a porta, mas você não sabe o que foi acessado.", [m("Chave", "nova", "ok"), m("Acessos passados", "desconhecidos", "warn"), m("Causa", "intacta", "warn")]],
    ["Esperar o fim do trimestre", "bad", "Exposta por meses.", [m("Chave", "ativa", "bad"), m("Exposição", "meses", "bad"), m("Risco", "alto", "bad")]],
  ]),
  INC("incidente-deploy-sexta", "O deploy da sexta à noite", "Uma mudança sem janela e sem verificação.", "harness-estrategias-deploy", "Avançado", "Às 19h de sexta, um deploy rolling de 100% da versão nova fez a taxa de erros subir para 9%. Ninguém foi avisado.", [
    nd("v2", "server", "Versão nova", 400, 220, "9% de erros", "bad"), nd("c", "client", "Clientes", 110, 220), nd("on", "user", "Plantão", 690, 220, "sem alerta"),
  ], [f("c", "v2", "tráfego", "bad", 3)], [m("Erros", "9%", "bad"), m("Alerta", "nenhum", "warn"), m("Usuários afetados", "100%", "bad")], [
    ["Rollback para a versão anterior e, depois, política de janela, canário e verificação contínua", "good", "O dano para rápido, e o processo passa a impedir a repetição.", [m("Erros", "0,2%", "ok"), m("Janela", "política", "info"), m("Estratégia", "canário", "ok")]],
    ["Corrigir o código em produção e fazer um novo deploy total", "ok", "Pode resolver, mas leva tempo e repete o risco de um deploy total.", [m("Erros", "9% por mais tempo", "warn"), m("Risco", "alto", "warn"), m("Processo", "igual", "warn")]],
    ["Esperar para ver se melhora", "bad", "Os erros seguem e a confiança cai.", [m("Erros", "9%", "bad"), m("Usuários afetados", "100%", "bad"), m("Confiança", "caindo", "bad")]],
    ["Culpar quem fez o deploy", "bad", "Não corrige o processo.", [m("Erros", "9%", "bad"), m("Cultura", "pior", "warn"), m("Processo", "igual", "bad")]],
  ]),
];
