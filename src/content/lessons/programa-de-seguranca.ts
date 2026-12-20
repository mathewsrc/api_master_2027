import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const programaDeSeguranca: Lesson = {
  slug: "programa-de-seguranca",
  module: "programa",
  title: "Programa de segurança de APIs: do diagnóstico às auditorias",
  summary: "Avalie onde você está, faça o que dá para fazer agora, monte um programa alinhado à organização e esteja pronto para auditorias.",
  level: "Intermediário",
  minutes: 12,
  keywords: ["programa de segurança", "postura", "maturidade", "auditoria", "dora", "métricas", "quick wins", "alinhamento", "políticas", "champions", "inventário"],
  learn: [
    "Avaliar a postura de segurança das APIs",
    "Modelagem de ameaças como trabalho de equipe",
    "Ações que dá para fazer agora",
    "Estruturar um programa e alinhar com a organização",
    "Métricas e auditorias",
  ],
  baseNodes: [
    { id: "pos", kind: "monitor", label: "Postura atual", x: 110, y: 120 },
    { id: "team", kind: "user", label: "Times", x: 400, y: 120 },
    { id: "quick", kind: "shield", label: "Ações imediatas", x: 690, y: 120 },
    { id: "prog", kind: "doc", label: "Programa", x: 110, y: 320 },
    { id: "metr", kind: "monitor", label: "Métricas", x: 400, y: 320 },
    { id: "aud", kind: "auth", label: "Auditoria", x: 690, y: 320 },
  ],
  steps: [
    {
      title: "Onde estamos?",
      short: "Diagnóstico",
      tag: "problema",
      body: [
        "Segurança sem diagnóstico é palpite. O primeiro passo é saber <b>quantas APIs existem</b>, quais estão expostas, quem é o dono de cada uma, como autenticam e o que já as protege.",
        "Quase toda organização descobre, nessa etapa, APIs que ninguém lembrava. Não dá para proteger o que não se conhece.",
      ],
      scene: {
        nodes: { team: null, quick: null, prog: null, metr: null, aud: null, pos: { tone: "warn", badge: "quantas APIs?" } },
        metrics: [m("APIs conhecidas", "?", "warn"), m("Donos definidos", "?", "warn")],
      },
    },
    {
      title: "Ameaças, em equipe",
      short: "Ameaças",
      tag: "ideia",
      body: [
        "A modelagem de ameaças é um esporte coletivo: desenvolvimento, segurança, produto e operação participam. O processo tem quatro movimentos: <b>decompor</b> a aplicação, <b>identificar e priorizar</b> as ameaças, definir <b>respostas e mitigações</b> e <b>revisar e validar</b>.",
        "Cada pessoa vê um pedaço do risco. Quem mantém o sistema conhece os atalhos, e quem cuida do produto sabe o que realmente dói.",
      ],
      scene: {
        nodes: { quick: null, prog: null, metr: null, aud: null },
        flows: [f("pos", "team", "o que existe", "ok", 1), f("team", "pos", "o que pode dar errado", "req", 1)],
        metrics: [m("Passos", "decompor, priorizar, mitigar, revisar", "info")],
      },
    },
    {
      title: "Aja agora",
      short: "Ações rápidas",
      tag: "solução",
      body: [
        "Não espere o programa perfeito para começar. Quatro ações dão retorno rápido: <b>documentar as APIs</b> (um contrato por API), <b>reforçar autenticação e autorização</b> (onde está a maior parte dos incidentes), <b>usar bibliotecas e frameworks adequados</b> em vez de código caseiro e <b>ligar as proteções da nuvem</b> (WAF, limites, alertas).",
        "Cada uma é pequena, e juntas reduzem muito a superfície de ataque antes de qualquer programa formal.",
      ],
      scene: {
        nodes: { team: null, prog: null, metr: null, aud: null },
        flows: [f("pos", "quick", "primeiro o que dói", "ok", 2)],
        metrics: [m("Documentar", "contrato por API", "ok"), m("Autenticação e autorização", "revisar", "ok"), m("Proteções da nuvem", "ligar", "ok")],
      },
    },
    {
      title: "Montar o programa",
      short: "Programa",
      tag: "solução",
      body: [
        "Um programa de segurança de APIs reúne <b>políticas e padrões</b> (o que toda API deve cumprir), <b>responsáveis</b> por cada API, <b>treinamento</b> e uma rede de pessoas de referência nos times (os <i>security champions</i>).",
        "Para ganhar apoio, fale em <b>risco de negócio</b>: custo de um vazamento, multas, perda de clientes. Alinhe o programa às prioridades da organização, em vez de apresentá-lo como mais uma burocracia.",
      ],
      scene: {
        nodes: { pos: null, metr: null, aud: null },
        flows: [f("quick", "prog", "vira rotina", "ok", 1), f("team", "prog", "padrões e treino", "ok", 2)],
        metrics: [m("Políticas", "o que toda API cumpre", "info"), m("Champions", "um por time", "info")],
      },
    },
    {
      title: "Meça para melhorar",
      short: "Métricas",
      tag: "ideia",
      body: [
        "O DORA (pesquisa sobre desempenho de entrega de software) usa quatro métricas: <b>frequência de deploy</b>, <b>tempo de entrega</b>, <b>tempo de recuperação</b> e <b>taxa de falha em mudanças</b>. Entregar rápido e com segurança andam juntos.",
        "Para segurança, acompanhe também: % de APIs inventariadas e com dono, tempo para corrigir uma falha, cobertura de testes de segurança no CI e achados repetidos em auditorias.",
      ],
      scene: {
        nodes: { pos: null, team: null, quick: null, aud: null },
        flows: [f("prog", "metr", "medir", "ok", 1)],
        metrics: [m("DORA", "deploy, lead time, MTTR, falhas", "info"), m("Segurança", "inventário, correção, testes", "info")],
      },
    },
    {
      title: "Auditorias",
      short: "Auditorias",
      tag: "resumo",
      body: [
        "Auditorias são menos assustadoras quando as <b>evidências</b> já existem: inventário atualizado, contratos revisados, logs e registros de acesso, resultados de testes e políticas escritas. Quem tem rotina tem resposta.",
        "Trate o relatório como um mapa de melhoria. <b>Diagnóstico → ações rápidas → programa → métricas → auditoria</b> formam um ciclo, e cada volta deixa a postura melhor.",
      ],
      idea: "Segurança de APIs é um programa contínuo, e não um projeto com data de fim.",
      scene: {
        flows: [line("pos", "quick"), line("quick", "prog"), line("prog", "metr"), line("metr", "aud"), line("team", "prog")],
        metrics: [m("Evidências", "sempre prontas", "ok"), m("Ciclo", "melhora a cada volta", "ok")],
      },
    },
  ],
};
