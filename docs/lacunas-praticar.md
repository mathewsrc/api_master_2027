# Lacunas da aba Praticar

Levantamento feito cruzando as lições do curso com os sumários dos dois PDFs (*Secure APIs*, de José Haro Peralta, e *Designing APIs with Swagger and OpenAPI*, de Ponelat e Rosenstock) e com os exercícios existentes.

## 1. Lições com pouca ou nenhuma prática

| Lição | Exercícios antes |
| --- | --- |
| Observabilidade e transformações no Kong | 0 |
| Como uma requisição viaja | 1 |
| JSON Schema, composição e validação | 1 |
| Design-first | 1 |
| Stages, throttling e usage plans (AWS) | 1 |
| Observabilidade e resiliência na AWS | 1 |
| Modelagem de ameaças e shift-left | 2 |
| Tokens vinculados, OIDC e RBAC | 2 |
| Load balancer, Filas e eventos, Coleções, Kong em produção | 2 |

## 2. Assuntos dos PDFs sem lição nem exercício

Do *Designing APIs with Swagger and OpenAPI*:
- Modelo de domínio e histórias de usuário virando schemas e operações (capítulos 9 e 10).
- Abordagem CRUD e as operações que não são CRUD.
- Mock server com Prism: exemplos múltiplos, `Prefer`, validação (capítulo 12).
- Geração de código (stubs de servidor, SDKs), validação de entrada e saída (capítulo 13).
- Fluxo de mudança no Git: fonte da verdade, pull request, diff entre versões (capítulo 11).
- Experiência de quem consome: consistência, erros, tempo até a primeira chamada (capítulo 15).

Do *Secure APIs*:
- Programa de segurança de APIs: avaliar a postura, alinhar com a organização, métricas DORA, auditorias (capítulo 2).
- Inventário: APIs zumbi, sombra e fantasma; catálogo de APIs (capítulos 3 e 5).
- Consumo inseguro de APIs de terceiros, OWASP API10 (capítulo 5).
- Perfil FAPI e open banking: modelo de atacante, PAR, assinatura de mensagens (capítulo 10).
- DDoS por camada, HTTP/2 Rapid Reset e denial of wallet em serverless (capítulos 5 e 9).

## 3. Formatos de aprendizagem ainda não explorados

- Histórias ramificadas, em que cada decisão leva a uma consequência.
- Corrigir o código, e não só achar o bug (escolher a correção certa).
- Investigação com orçamento de pistas (qual evidência abrir primeiro).
- Jogo de decifrar termos com dicas (estilo Wordle).
- Jogo da memória com pares escondidos.

## 4. Tipos de exercício abaixo de 10 itens

Ponto fraco (7) e Questionários (9).

---

O que foi feito a partir deste levantamento está descrito no PR: 8 lições novas (módulos 11 e 12), 5 novos tipos de exercício e dezenas de exercícios que cobrem cada lacuna acima.
