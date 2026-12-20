import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const modelagemDeAmeacas: Lesson = {
  slug: "modelagem-de-ameacas",
  module: "segdesign",
  title: "Modelagem de ameaças e shift-left",
  summary: "Desenhe o fluxo de dados, pense como o atacante com STRIDE e decida o que fazer com cada ameaça, antes de escrever código.",
  level: "Intermediário",
  minutes: 12,
  keywords: ["threat modeling", "stride", "dfd", "shift-left", "ameaça", "mitigar", "eliminar", "transferir", "aceitar", "segurança por design"],
  learn: [
    "Por que segurança encaixada no fim sai cara e cega",
    "As quatro perguntas da modelagem de ameaças",
    "Diagrama de fluxo de dados (DFD) com todas as chamadas",
    "STRIDE: seis formas de atacar o sistema",
    "Mitigar, eliminar, transferir ou aceitar",
  ],
  baseNodes: [
    { id: "user", kind: "user", label: "Usuário", x: 100, y: 220 },
    { id: "api", kind: "server", label: "API pública", x: 390, y: 220 },
    { id: "int", kind: "service", label: "API interna", x: 680, y: 110 },
    { id: "db", kind: "db", label: "Banco", x: 680, y: 330 },
    { id: "atk", kind: "attacker", label: "Atacante", x: 100, y: 60 },
  ],
  steps: [
    {
      title: "Segurança colada no fim",
      short: "Tarde demais",
      tag: "problema",
      body: [
        "No modelo tradicional, a API é desenhada, implementada e implantada, e só então passa por um teste de segurança. Se o teste acha um problema de projeto, o time precisa redesenhar, reimplementar, reimplantar e testar de novo.",
        "Scanners genéricos procuram falhas de configuração, mas a maioria dos vazamentos de API vem de falhas na <b>lógica de negócio e de controle de acesso</b>, que só quem conhece o sistema enxerga.",
      ],
      watch: "Quanto mais tarde a falha de projeto aparece, mais cara ela fica.",
      scene: {
        nodes: { atk: null, int: null, db: null, api: { badge: "já em produção", tone: "warn" } },
        flows: [f("user", "api", "teste de segurança", "req", 1), f("api", "user", "falha de projeto!", "bad", 1)],
        metrics: [m("Quando acha", "no fim", "bad"), m("Custo da correção", "alto", "bad"), m("Retrabalho", "redesenhar tudo", "warn")],
      },
    },
    {
      title: "Quatro perguntas",
      short: "4 perguntas",
      tag: "ideia",
      body: [
        "A modelagem de ameaças analisa as características de segurança do sistema para ver como um atacante poderia explorá-las. Ela se resume a quatro perguntas: <b>O que estamos construindo?</b> <b>O que pode dar errado?</b> <b>O que vamos fazer a respeito?</b> <b>Fizemos um bom trabalho?</b>",
        "É um esporte de equipe: cada parte do sistema costuma ter um dono diferente, e um bom modelo reúne engenharia, produto, QA e negócio. Faça cedo, na fase de design, e repita a cada trimestre ou antes de mudanças grandes.",
      ],
      idea: "Contínuo, coletivo e cedo. Não é um documento que se escreve uma vez.",
      scene: {
        nodes: { atk: null, int: null, db: null },
        flows: [f("user", "api", "1. o que construímos?", "req", 1)],
        metrics: [m("1", "o que construímos?", "info"), m("2", "o que pode dar errado?", "info"), m("3", "o que faremos?", "info"), m("4", "fizemos bem?", "info")],
      },
    },
    {
      title: "Desenhe o fluxo de dados",
      short: "DFD",
      tag: "ideia",
      body: [
        "O primeiro passo é decompor a aplicação num <b>diagrama de fluxo de dados</b>: por onde os dados passam e quais componentes os processam. Cada componente envolvido é um possível vetor de ataque.",
        "O erro comum é esquecer as chamadas internas e externas. Se a API pública busca uma imagem por uma URL do usuário e chama a API interna, o fluxo público → interno precisa estar no desenho. Sem ele, ninguém percebe que uma falha de SSRF vaza dados internos.",
      ],
      watch: "Só o que está no diagrama entra na análise. Chamada esquecida é ameaça esquecida.",
      scene: {
        nodes: { atk: null },
        flows: [f("user", "api", "POST /me/avatar {url}", "req", 1), f("api", "int", "chama", "req", 2), f("api", "db", "grava", "req", 1)],
        metrics: [m("Componentes", "4", "info"), m("Fluxo público → interno", "no diagrama", "ok")],
      },
    },
    {
      title: "STRIDE: o que pode dar errado",
      short: "STRIDE",
      tag: "ideia",
      body: [
        "O <b>STRIDE</b> dá seis lentes para o ataque: <b>S</b>poofing (roubar identidade), <b>T</b>ampering (alterar dados), <b>R</b>epudiation (negar que fez), <b>I</b>nformation disclosure (vazar dados), <b>D</b>enial of service (derrubar) e <b>E</b>levation of privilege (ganhar mais poder).",
        "Passe cada lente por cada componente do DFD e anote as ameaças. Depois ranqueie por impacto e probabilidade para decidir por onde começar.",
      ],
      scene: {
        nodes: { atk: { badge: "S T R I D E" }, db: null },
        flows: [f("atk", "api", "falsifica identidade", "bad", 2), f("atk", "int", "SSRF: lê dados internos", "bad", 2), f("user", "api", undefined, "req", 1)],
        metrics: [m("Spoofing", "roubo de conta", "warn"), m("Information disclosure", "vazamento via SSRF", "bad"), m("Elevation", "virar admin", "warn")],
      },
    },
    {
      title: "Mitigar, eliminar, transferir, aceitar",
      short: "Respostas",
      tag: "solução",
      body: [
        "Para cada ameaça há quatro respostas. <b>Mitigar</b>: endurecer o sistema, como aplicar rate limiting contra força bruta. <b>Eliminar</b>: remover a funcionalidade, como tirar a busca por URL se ela não é essencial. <b>Transferir</b>: passar a responsabilidade, como deixar o usuário cuidar de um link compartilhável. <b>Aceitar</b>: assumir o risco, como tolerar contas falsas numa fase inicial de crescimento.",
        "Cada resposta tem efeito no negócio (mais trabalho, menos funcionalidade ou outro modelo de responsabilidade), por isso os interessados precisam estar na sala.",
      ],
      idea: "A melhor correção, às vezes, é remover o recurso.",
      scene: {
        nodes: { atk: null, user: null, api: { badge: "SSRF → eliminar a busca por URL" }, int: { tone: "ok" } },
        flows: [f("api", "int", "bloqueado", "bad", 1)],
        metrics: [m("Mitigar", "reduz a chance", "info"), m("Eliminar", "tira o recurso", "ok"), m("Transferir", "muda a responsabilidade", "warn"), m("Aceitar", "risco consciente", "dim")],
      },
    },
    {
      title: "Resumo: shift-left",
      short: "Resumo",
      tag: "resumo",
      body: [
        "<b>Shift-left</b> significa levar a segurança para o início do ciclo: modelar ameaças no design, testar a especificação, testar a implementação e só então a infraestrutura. Em vez de esperar um teste no fim, cada etapa tem a própria verificação.",
        "O resultado são menos falhas de projeto em produção e uma equipe que fala a mesma língua de risco. Comece pequeno: um DFD de uma API, uma sessão de STRIDE de uma hora e uma lista de ameaças priorizada.",
      ],
      idea: "Segurança embutida, não colada.",
      scene: {
        nodes: { atk: { badge: "pensado antes" }, api: { badge: "design + testes" } },
        flows: [line("user", "api"), line("api", "int"), line("api", "db"), line("atk", "api", "low")],
        metrics: [m("Design", "modelar ameaças", "ok"), m("Código", "testar o contrato", "ok"), m("Deploy", "infra segura", "ok")],
      },
    },
  ],
};
