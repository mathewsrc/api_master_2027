import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const inventarioEConsumoInseguro: Lesson = {
  slug: "inventario-e-consumo-inseguro",
  module: "programa",
  title: "Inventário de APIs e consumo inseguro de terceiros",
  summary: "APIs zumbi e sombra, catálogo e ciclo de vida, e o risco de confiar demais nas APIs de outras empresas.",
  level: "Intermediário",
  minutes: 11,
  keywords: ["inventário", "zumbi", "sombra", "shadow api", "catálogo", "api catalog", "consumo inseguro", "terceiros", "supply chain", "owasp api9", "owasp api10", "depreciação"],
  learn: [
    "APIs zumbi, sombra e esquecidas",
    "Como descobrir o que existe",
    "Catálogo e ciclo de vida",
    "Consumo inseguro de APIs de terceiros",
    "Como tratar respostas de terceiros",
  ],
  baseNodes: [
    { id: "zumbi", kind: "server", label: "API zumbi (v1)", x: 110, y: 120 },
    { id: "sombra", kind: "service", label: "API sombra", x: 400, y: 120 },
    { id: "cat", kind: "doc", label: "Catálogo", x: 690, y: 120 },
    { id: "app", kind: "server", label: "Sua API", x: 110, y: 320 },
    { id: "ext", kind: "service", label: "API de terceiros", x: 400, y: 320 },
    { id: "atk", kind: "attacker", label: "Atacante", x: 690, y: 320 },
  ],
  steps: [
    {
      title: "O que você não sabe que existe",
      short: "Zumbis e sombras",
      tag: "problema",
      body: [
        "<b>API zumbi</b> é a que deveria ter sido desligada (uma versão antiga, um serviço descontinuado), mas continua no ar, sem manutenção e sem as correções atuais. <b>API sombra</b> é a criada sem o conhecimento de quem cuida de segurança. Há ainda as esquecidas, que ninguém lembra que existem.",
        "O atacante não precisa quebrar a API nova se a antiga, sem autenticação moderna, responde no mesmo domínio.",
      ],
      scene: {
        nodes: { cat: null, app: null, ext: null, zumbi: { tone: "bad", badge: "sem manutenção" }, sombra: { tone: "warn", badge: "ninguém sabia" } },
        flows: [f("atk", "zumbi", "usa a v1 sem auth", "bad", 2)],
        metrics: [m("Correções atuais", "ausentes na v1", "bad"), m("Visibilidade", "nenhuma", "warn")],
      },
    },
    {
      title: "Descobrir o que existe",
      short: "Descoberta",
      tag: "solução",
      body: [
        "O inventário se alimenta de várias fontes: <b>logs do gateway e do balanceador</b> (o que recebe tráfego), a infraestrutura como código, repositórios, registros de DNS e ferramentas de descoberta. Compare com o que está documentado, e a diferença são as sombras.",
        "Um padrão em discussão no IETF, o <code>api-catalog</code>, propõe um endereço conhecido (<code>/.well-known/api-catalog</code>) onde uma organização publica a lista das suas APIs.",
      ],
      scene: {
        nodes: { ext: null, atk: null, app: null, cat: { x: 400, y: 320 } },
        flows: [f("zumbi", "cat", "tráfego revela", "ok", 1), f("sombra", "cat", "logs e IaC", "ok", 1)],
        metrics: [m("Fontes", "logs, IaC, DNS, repositórios", "info"), m("Diferença", "o que falta no catálogo", "warn")],
      },
    },
    {
      title: "Catálogo e ciclo de vida",
      short: "Ciclo de vida",
      tag: "ideia",
      body: [
        "Cada API no catálogo tem <b>dono</b>, <b>versão</b>, <b>estado</b> (ativa, depreciada, desligada) e o contrato. Quando uma versão for aposentada, anuncie com antecedência, use os headers <code>Deprecation</code> e <code>Sunset</code> e <b>desligue de verdade</b> na data combinada.",
        "Desligar é parte do ciclo. Uma API depreciada que nunca sai do ar vira zumbi.",
      ],
      scene: {
        nodes: { ext: null, atk: null, app: null, cat: { x: 400, y: 320 } },
        flows: [f("cat", "zumbi", "Sunset: 31/03", "req", 1), f("cat", "sombra", "dono e contrato", "ok", 1)],
        metrics: [m("Estado", "ativa, depreciada, desligada", "info"), m("Zumbi", "desligada na data", "ok")],
      },
    },
    {
      title: "Quando o risco vem de fora",
      short: "Terceiros",
      tag: "problema",
      body: [
        "Sua API também <b>consome</b> APIs de terceiros: pagamento, CEP, redes sociais. É comum tratar essas respostas como confiáveis, porque “vêm de um parceiro”. Esse é o <b>consumo inseguro de APIs</b>, um dos riscos da lista da OWASP.",
        "Se o parceiro for comprometido, ou se o dado que ele devolve vier de um usuário, a resposta pode carregar conteúdo malicioso, campos inesperados ou um redirecionamento para um endereço interno.",
      ],
      scene: {
        nodes: { zumbi: null, sombra: null, cat: null },
        flows: [f("app", "ext", "consulta", "req", 1), f("ext", "app", "resposta (confiável?)", "bad", 2), f("atk", "ext", "injeta dados", "bad", 1)],
        metrics: [m("Resposta do parceiro", "tratada como confiável", "bad"), m("Risco", "injeção, SSRF, dados falsos", "warn")],
      },
    },
    {
      title: "Trate como entrada não confiável",
      short: "Defesas",
      tag: "solução",
      body: [
        "Aplique à resposta do terceiro as mesmas defesas que aplica ao usuário: <b>valide contra o schema</b> (tipos, tamanhos, campos esperados), <b>use TLS</b> com validação de certificado, defina <b>timeouts</b> e <b>limite de tamanho</b>, e <b>não siga redirecionamentos</b> sem revalidar o destino.",
        "Escape o conteúdo antes de gravar ou exibir, guarde as credenciais de cada parceiro separadas e com o menor privilégio, e tenha um plano para o dia em que o parceiro cair ou for comprometido.",
      ],
      scene: {
        nodes: { zumbi: null, sombra: null, cat: null },
        flows: [f("ext", "app", "resposta validada", "ok", 2)],
        metrics: [m("Validação", "schema e tamanho", "ok"), m("Redirecionamentos", "revalidados", "ok"), m("Timeouts", "curtos", "ok")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Dentro de casa: <b>descubra, catalogue e desligue</b> o que não é mais usado. Fora de casa: <b>desconfie das respostas</b> de terceiros como desconfia de qualquer entrada.",
        "As duas práticas têm a mesma raiz: conhecer a sua superfície de ataque, a que você oferece e a que você consome.",
      ],
      idea: "Você é responsável pelas APIs que oferece e pelas que consome.",
      scene: {
        flows: [line("zumbi", "cat"), line("sombra", "cat"), line("app", "ext"), line("ext", "atk")],
        metrics: [m("Inventário", "completo e com dono", "ok"), m("Terceiros", "validados", "ok")],
      },
    },
  ],
};
