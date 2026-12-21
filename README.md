# API Master

Curso interativo em português sobre **APIs, segurança, confiabilidade, governança, APIs na AWS e APIs com Kong**. Cada lição é um diagrama animado que você percorre passo a passo. Há exercícios (incidentes, ponto fraco, verificações rápidas e dinâmicas gamificadas: cartas, pareamento, ordenar, triagem, rodada relâmpago, caça ao bug, lacunas, monte a requisição, atacante x defensor, monte a arquitetura e debug de log, com XP, níveis, sequência diária, desafio do dia e conquistas), cheatsheets e busca (`Ctrl K`). O progresso fica salvo no navegador.

Termos de uso comum no mercado ficam em inglês: API, load balancer, rate limiting, OAuth, JWT, token, endpoint, gateway, retry, timeout, cache.

Para quem está começando: cada lição abre com "Em palavras simples" (explicação curta com uma comparação do dia a dia), os termos técnicos dos passos são sublinhados e mostram a definição ao toque, e há um glossário com 180 termos em `/glossario`.

## Trilha

| Módulo | Lições |
| --- | --- |
| 01 a 06 | Fundamentos, escala, contratos, confiabilidade, segurança e governança (13 lições) |
| 07 Segurança por design | Modelagem de ameaças, zero trust, BOPLA e BFLA, design seguro de schemas, abuso de fluxos e SSRF, tokens vinculados e OIDC, detecção e testes |
| 08 OpenAPI e design-first | Anatomia do OpenAPI, JSON Schema e composição, design-first, coleções (filtros, paginação, ordenação), erros com problem+json, versionamento e checklist de lançamento |
| 09 APIs na AWS | Mapa das APIs, stages e usage plans, authorizers, borda, observabilidade e resiliência, a extensão `x-amazon-apigateway-integration` (aws_proxy, aws, http_proxy, mock, VPC link, templates), as demais extensões (authorizer, validators, gateway responses, CORS, import), Lambda proxy, integração direta com SQS e DynamoDB, deployments, canário e domínio, e APIs como código (SAM, CDK, Terraform) |
| 10 APIs com Kong | Services, routes e plugins, autenticação, rate limiting, produção e observabilidade |
| 11 Do domínio ao código | Modelagem de domínio, mocks e geração de código, mudanças no contrato com Git, experiência do desenvolvedor |
| 12 Programa de segurança e ameaças | Programa de segurança, inventário e consumo inseguro, FAPI e open banking, DDoS e denial of wallet |
| 13 CI/CD com GitHub Actions e Harness | Workflows e segurança, OIDC com a AWS, CI do contrato (Spectral, oasdiff, testes de contrato), pipelines do Harness, estratégias de deploy, verificação e rollback |
| 14 Política como código com OPA | Rego, OPA na autorização de APIs (PEP, PDP, Envoy, bundles) e políticas no pipeline (Conftest, Terraform, Harness, Gatekeeper) |

A aba Praticar tem, além dos jogos anteriores, aventuras (histórias com ramificações), conserte o código, detetive, termo (estilo Wordle), memória e monte o contrato (escreva um OpenAPI que evolui a cada etapa, em 13 cenários de negócio, três deles com as extensões do API Gateway). A lista de pontos que ainda faltam explorar está em `docs/lacunas-praticar.md`.

Os módulos 07 e 08 foram revisados com base nos livros *Secure APIs* (José Haro Peralta) e *Designing APIs with Swagger and OpenAPI* (Ponelat e Rosenstock). O texto é original; os livros são a referência para aprofundar.

## Rodar localmente

```bash
npm install
npm run dev          # http://localhost:3000
npm run check:content  # valida lições, exercícios e cheatsheets
npm run typecheck
npm run build
```

Requer Node 20 ou superior.

## Publicar na Vercel

O projeto é Next.js (App Router) sem variáveis de ambiente nem banco de dados. Com o repositório conectado, cada push na branch principal publica sozinho, e cada branch ganha uma URL de preview. As páginas são geradas estaticamente.

O plano Hobby da Vercel é só para uso pessoal e não comercial. Para uso oficial da empresa, verifique com o time qual plano se aplica.

## Estrutura

```
src/
  app/                    rotas: / · /aprender/[slug] · /praticar · /praticar/[id] · /cheatsheets
  components/
    Scene.tsx             diagrama SVG animado (nós, fluxos, pacotes)
    Glyph.tsx             ícones animados (um por tipo de nó; animações em globals.css, .ic-*)
    LessonPlayer.tsx      passos, teclado (← → R Espaço), progresso
    PracticeRunner.tsx    incidente, ponto fraco e quiz
    Shell.tsx             barra lateral, abas, tema, busca
  content/
    modules.ts            módulos da trilha
    lessons/*.ts          uma lição por arquivo
    practice.ts           exercícios clássicos
    practice-games.ts     exercícios gamificados (cards, match, order, sort, speed)
    practice-games2.ts    primeiras dinâmicas de bug, cloze, request, duel, arch e log
    practice-games3..5.ts mais exercícios de cada dinâmica (20 ou mais por tipo)
    practice-ct*.ts       contratos evolutivos (monte o contrato), com helpers em practice-ct-h.ts
    practice-h.ts         helpers compartilhados dos exercícios
    practice-adv1..7.ts   exercícios avançados (GraphQL, webhooks, saga e outbox, mTLS, DPoP, cache HTTP, rate limiting, multi-tenancy, SLO)
    cheatsheets.ts        folhas de consulta
    types.ts              modelo de dados
  lib/                    progresso (localStorage) e resolução de cena
scripts/check-content.ts  validador de conteúdo
```

## Como escrever uma lição

Crie `src/content/lessons/minha-licao.ts`, exporte um objeto `Lesson` e adicione-o em `src/content/lessons/index.ts` (a ordem do array é a ordem da trilha).

Uma lição define os **nós base** do diagrama e uma lista de **passos**. Cada passo traz o texto e um `scene` que ajusta a cena: muda nós (`nodes`), esconde um nó com `null`, liga fluxos animados (`flows`) e mostra métricas (`metrics`). Use os atalhos de `lessons/helpers.ts`:

```ts
import { f, line, m } from "./helpers";

scene: {
  nodes: { db: { tone: "bad", load: 95 } },            // atualiza o nó "db"
  flows: [f("api", "db", "SELECT", "bad", 3)],         // from, to, rótulo, tom, pacotes
  metrics: [m("Latência p95", "480 ms", "warn")],
}
```

Regras práticas:

- Coordenadas no espaço 800 x 440. Mantenha os nós a pelo menos ~200 px de distância no eixo X.
- Rótulos de fluxo curtos (até ~20 caracteres). Textos longos quebram em linhas.
- `npm run check:content` avisa de fluxos para nós ocultos, nós fora da área e respostas de quiz inválidas.

## Trilha atual

| Módulo | Lições |
| --- | --- |
| 01 Fundamentos | Como uma requisição viaja |
| 02 Escala | Load balancer · Cache |
| 03 Comunicação e contratos | REST e contratos com OpenAPI · Filas e eventos |
| 04 Confiabilidade | Rate limiting · Timeouts, retries e idempotência · Observabilidade |
| 05 Segurança | OAuth2 e OIDC com PKCE · JWT · Autorização e BOLA · OWASP API Security Top 10 |
| 06 Governança e design systems | Governança de APIs e design systems |

Licença: veja `LICENSE`.
