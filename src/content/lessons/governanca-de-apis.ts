import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const governancaDeApis: Lesson = {
  slug: "governanca-de-apis",
  module: "governanca",
  title: "Governança de APIs e design systems",
  summary: "Padronize APIs entre times com guia de estilo, lint, catálogo e um design system que une interface e contrato.",
  level: "Intermediário",
  minutes: 12,
  keywords: ["governança", "design system", "design tokens", "spectral", "lint", "catálogo", "backstage", "deprecation", "sunset", "ciclo de vida", "guia de estilo"],
  learn: [
    "Por que cada time inventar o seu padrão custa caro",
    "Guia de estilo executável com lint de contrato",
    "Detecção de mudança incompatível no CI",
    "Catálogo de APIs e donos",
    "Design system: tokens e componentes reutilizáveis",
    "Ciclo de vida: depreciar sem quebrar ninguém",
  ],
  baseNodes: [
    { id: "teams", kind: "user", label: "Times", x: 90, y: 220 },
    { id: "repo", kind: "doc", label: "openapi.yaml", x: 400, y: 70 },
    { id: "ci", kind: "monitor", label: "CI: lint + diff", x: 665, y: 70 },
    { id: "cat", kind: "doc", label: "Catálogo de APIs", x: 665, y: 360 },
    { id: "ds", kind: "service", label: "Design system", x: 400, y: 360 },
  ],
  steps: [
    {
      title: "Cada time, um estilo",
      short: "O problema",
      tag: "problema",
      body: [
        "Três times, três formas de paginar, quatro formatos de erro, nomes de campo em português, inglês e misturados. Quem consome as APIs precisa aprender cada uma do zero.",
        "O custo aparece como integrações lentas, bugs de interpretação e retrabalho. Nenhuma regra é pecado isolada. O problema é a falta de consistência.",
      ],
      scene: {
        nodes: { ci: null, cat: null, ds: null, repo: { tone: "warn", badge: "3 estilos" } },
        flows: [f("teams", "repo", "paginação: page, offset, cursor", "low", 1)],
        metrics: [m("Formatos de erro", "4", "bad"), m("Paginação", "3 jeitos", "bad"), m("Integração nova", "semanas", "warn")],
      },
    },
    {
      title: "Guia de estilo que roda sozinho",
      short: "Lint",
      tag: "solução",
      body: [
        "Escreva o guia de estilo como <b>regras executáveis</b> com uma ferramenta como o Spectral: nomes no plural, erros no formato Problem Details, paginação por cursor, <code>operationId</code> obrigatório, descrições em todos os campos.",
        "As regras rodam no CI de cada API. O revisor humano deixa de ser o fiscal do estilo e foca no design.",
      ],
      idea: "Regra que não é automatizada vira sugestão.",
      scene: {
        nodes: { cat: null, ds: null },
        flows: [f("teams", "repo", "PR com contrato", "req", 1), f("repo", "ci", "lint", "req", 2), f("ci", "teams", "5 violações no PR", "low", 1)],
        metrics: [m("Regras", "executáveis", "ok"), m("Feedback", "no PR", "ok"), m("Violações em produção", "↓", "ok")],
      },
    },
    {
      title: "Barrar a mudança que quebra",
      short: "Breaking no CI",
      tag: "solução",
      body: [
        "Além do estilo, o CI compara o contrato novo com o publicado e <b>falha o build</b> se houver mudança incompatível: campo removido, tipo alterado, parâmetro opcional que virou obrigatório.",
        "Se a quebra for realmente necessária, o caminho é uma nova versão com período de convivência, e não um deploy silencioso.",
      ],
      watch: "Sem esse portão, a primeira pessoa a descobrir a quebra é o cliente em produção.",
      scene: {
        nodes: { cat: null, ds: null, ci: { tone: "bad", badge: "breaking: campo removido" } },
        flows: [f("repo", "ci", "diff contra v1.4", "bad", 2), f("ci", "teams", "merge bloqueado", "bad", 1)],
        metrics: [m("Mudança", "remove \"total\"", "bad"), m("Resultado", "build falha", "ok")],
      },
    },
    {
      title: "Catálogo: quem tem o quê",
      short: "Catálogo",
      tag: "solução",
      body: [
        "Um <b>catálogo de APIs</b> (por exemplo, no Backstage) lista cada API com dono, ambiente, versão, contrato, SLO e documentação. É a fonte para responder \"existe uma API que faz isso?\" e \"quem acordo quando quebra?\".",
        "Ele também combate o risco de inventário do OWASP (API9): o que não está no catálogo é achado e corrigido.",
      ],
      scene: {
        nodes: { ds: null, cat: { badge: "42 APIs · donos definidos" } },
        flows: [f("repo", "cat", "registra", "ok", 1), f("teams", "cat", "descobre e reutiliza", "res", 1)],
        metrics: [m("APIs catalogadas", "42", "ok"), m("Sem dono", "0", "ok"), m("Descoberta", "1 busca", "ok")],
      },
    },
    {
      title: "Design system: tokens e componentes",
      short: "Design system",
      tag: "ideia",
      body: [
        "Num design system de interface, <b>design tokens</b> (cor, espaçamento, tipografia) são valores nomeados que várias plataformas consomem. Mude <code>cor.acao.primaria</code> uma vez e web, mobile e documentação atualizam.",
        "A mesma ideia vale para APIs: <b>componentes de contrato reutilizáveis</b> no OpenAPI (<code>Problem</code>, <code>Paginacao</code>, <code>Dinheiro</code>, <code>Endereco</code>) referenciados por <code>$ref</code>. Uma definição, todas as APIs alinhadas, e a interface lê os mesmos nomes.",
      ],
      idea: "Tokens e schemas compartilhados são a fonte única de decisões repetidas.",
      scene: {
        nodes: { cat: { tone: "dim" }, ds: { badge: "tokens + schemas" } },
        flows: [f("ds", "repo", "$ref: Problem, Paginacao", "ok", 2), f("ds", "teams", "componentes", "res", 2)],
        metrics: [m("Schema de erro", "1, compartilhado", "ok"), m("Tokens de design", "cor, espaço, tipo", "info"), m("Reuso", "alto", "ok")],
      },
    },
    {
      title: "Ciclo de vida: depreciar sem quebrar",
      short: "Depreciação",
      tag: "ideia",
      body: [
        "Toda API envelhece. O processo responsável: anunciar, medir quem ainda usa, dar <b>prazo</b> e <b>caminho de migração</b>, desligar. Avise nas respostas com os headers <code>Deprecation</code> e <code>Sunset</code>, no changelog e diretamente aos maiores consumidores.",
        "Só desligue quando o uso cair a zero ou quando o prazo combinado vencer. Monitore quem ainda chama a versão antiga.",
      ],
      watch: "Desligar \"porque já avisamos no README\" não é um processo de depreciação.",
      scene: {
        nodes: { ds: null, cat: { badge: "v1: deprecada" } },
        flows: [f("cat", "teams", "Deprecation · Sunset: 2027-06-30", "low", 2)],
        metrics: [m("Aviso", "180 dias", "info"), m("Clientes ainda na v1", "7", "warn"), m("Guia de migração", "publicado", "ok")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Governança boa não é burocracia: é <b>automação que torna o caminho certo o mais fácil</b>. Lint de contrato, detecção de breaking change, catálogo com donos, componentes compartilhados e um processo claro de depreciação.",
        "O resultado são APIs previsíveis, integrações mais rápidas e menos incidentes causados por surpresa.",
      ],
      idea: "Padrões automáticos, visibilidade e mudança com aviso.",
      scene: {
        flows: [line("teams", "repo"), line("repo", "ci"), line("repo", "cat"), line("ds", "repo")],
        metrics: [m("Estilo", "automático", "ok"), m("Mudanças", "com aviso", "ok"), m("Inventário", "completo", "ok")],
      },
    },
  ],
};
