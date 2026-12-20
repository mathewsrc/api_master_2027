import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const zeroTrustEValidacao: Lesson = {
  slug: "zero-trust-e-validacao",
  module: "segdesign",
  title: "Zero trust, validação e nenhuma API é interna",
  summary: "Não confie em ninguém por padrão: valide tudo que entra, trate a rede interna como hostil e conheça cada API que você tem.",
  level: "Intermediário",
  minutes: 12,
  keywords: ["zero trust", "validação", "sanitização", "api interna", "segmentação", "inventário", "shadow api", "nist 800-207", "least privilege"],
  learn: [
    "O modelo zero trust: negar por padrão, validar sempre",
    "Validar e sanitizar tudo que chega, inclusive de parceiros",
    "Por que o cliente não é um filtro de segurança",
    "Por que não existe API interna",
    "Inventário: você não protege o que não conhece",
  ],
  baseNodes: [
    { id: "spa", kind: "browser", label: "App web (SPA)", x: 100, y: 110 },
    { id: "cli", kind: "client", label: "curl / script", x: 100, y: 330 },
    { id: "api", kind: "server", label: "API de pagamentos", x: 390, y: 220 },
    { id: "ext", kind: "service", label: "API de terceiro", x: 680, y: 110 },
    { id: "int", kind: "service", label: "API interna", x: 680, y: 330 },
  ],
  steps: [
    {
      title: "Em quem confiar?",
      short: "Confiança",
      tag: "problema",
      body: [
        "Uma só operação pode receber dados do usuário, buscar dados de uma API de terceiro, consultar serviços internos e publicar eventos numa fila. A pergunta de todo arquiteto de segurança: <b>o que, nesses fluxos, merece confiança?</b>",
        "O usuário? O terceiro? O serviço interno? O próprio banco? A resposta intuitiva é &quot;os de dentro&quot;, e é justamente essa confiança que atacantes exploram.",
      ],
      scene: {
        nodes: {},
        flows: [f("spa", "api", "dados do usuário", "req", 1), f("api", "ext", "dados de terceiro", "req", 1), f("api", "int", "dados internos", "req", 1)],
        metrics: [m("Fontes de dados", "3", "info"), m("Confiáveis?", "nenhuma garantida", "warn")],
      },
    },
    {
      title: "Zero trust",
      short: "Zero trust",
      tag: "ideia",
      body: [
        "O modelo <b>zero trust</b> trata a confiança como vulnerabilidade: <b>negue por padrão, independentemente da origem</b>. A síntese é &quot;não confie em nada, valide sempre&quot;. A norma NIST 800-207 resume em princípios: toda fonte de dados é um recurso a proteger, todo tráfego é validado, o acesso segue o menor privilégio e as políticas são dinâmicas.",
        "Na prática para APIs: autentique e autorize <b>cada requisição</b>, inclusive entre serviços, e registre tudo para detectar comportamento suspeito.",
      ],
      idea: "Confiança não vem do endereço de rede. Vem da verificação a cada requisição.",
      scene: {
        nodes: {},
        flows: [f("spa", "api", "token + validação", "ok", 1), f("api", "ext", "valida a resposta", "ok", 1), f("api", "int", "autentica o serviço", "ok", 1)],
        metrics: [m("Padrão", "negar", "ok"), m("Privilégio", "mínimo", "ok"), m("Registro", "de tudo", "info")],
      },
    },
    {
      title: "Valide tudo que entra",
      short: "Validar",
      tag: "ideia",
      body: [
        "<b>Validar</b> é conferir se o dado segue o schema (tipos, tamanho, formato). <b>Sanitizar</b> é remover o que é malicioso. Uma avaliação de produto limitada a 1.000 caracteres é validação; impedir que o texto carregue script é sanitização.",
        "A regra vale também para <b>respostas de terceiros</b> e dados do próprio banco: se algo for comprometido, você não quer propagar o problema para os seus usuários.",
      ],
      watch: "Validar na entrada não dispensa parametrizar consultas SQL e escapar a saída.",
      scene: {
        nodes: { int: null },
        flows: [f("spa", "api", "POST /pagamentos", "req", 1), f("ext", "api", "resposta suspeita", "bad", 1)],
        metrics: [m("Entrada do usuário", "validar", "ok"), m("Resposta do terceiro", "validar", "ok"), m("Schema", "fonte da verdade", "info")],
      },
    },
    {
      title: "O cliente não é filtro",
      short: "Cliente",
      tag: "ideia",
      body: [
        "Um app web limita os campos e esconde botões, mas nada impede um usuário (ou atacante) de chamar a API direto, com <code>curl</code> ou um script, enviando qualquer coisa. APIs são feitas para serem chamadas por qualquer tipo de cliente.",
        "A validação da interface melhora a experiência. A validação que protege está no <b>servidor</b>.",
      ],
      idea: "&quot;Nunca confie no cliente&quot;: tudo que a interface impõe, o servidor precisa impor de novo.",
      scene: {
        nodes: { ext: null, int: null, api: { badge: "valida no servidor" } },
        flows: [f("spa", "api", "dados válidos", "ok", 1), f("cli", "api", "status: \"settled\"", "bad", 2), f("api", "cli", "422", "bad", 1)],
        metrics: [m("Pela interface", "só o que a tela permite", "info"), m("Pelo curl", "qualquer coisa", "bad"), m("Defesa", "validar no servidor", "ok")],
      },
    },
    {
      title: "Nenhuma API é interna",
      short: "Interna?",
      tag: "ideia",
      body: [
        "APIs de back-office (folha, previsões de vendas, gestão de clientes) guardam dados muito sensíveis, e costumam ser consideradas internas por ficarem numa rede privada. A <b>segmentação de rede</b> é uma prática poderosa, mas não pode ser a única estratégia.",
        "Basta um serviço comprometido, uma falha de SSRF ou um funcionário com credencial roubada para o atacante estar dentro. APIs internas precisam de autenticação, autorização, validação e logs como as públicas.",
      ],
      watch: "&quot;Está na rede interna&quot; não é um controle de acesso.",
      scene: {
        nodes: { ext: null, cli: { kind: "attacker", label: "Atacante dentro da rede", badge: "credencial roubada" }, spa: null, int: { badge: "sem autenticação", tone: "bad" } },
        flows: [f("cli", "api", "pivô", "bad", 2), f("api", "int", "GET /folha", "bad", 2)],
        metrics: [m("Rede", "segmentada", "ok"), m("Autenticação interna", "nenhuma", "bad"), m("Dados expostos", "folha de pagamento", "bad")],
      },
    },
    {
      title: "Resumo: conheça o que tem",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Você não protege o que não conhece. APIs <b>não documentadas</b> (shadow) e <b>esquecidas</b> (zumbis) ficam sem dono, sem monitoramento e sem rate limit. Mantenha um <b>inventário</b> das APIs, versões, ambientes e donos, e compare-o com o que realmente está exposto.",
        "Resumo da lição: zero trust, validação em todo lugar, nada de &quot;interno é seguro&quot; e inventário vivo. Um gateway ajuda a aplicar esses padrões em um ponto só.",
      ],
      idea: "Inventário, autenticação, validação e logs, em toda API, sempre.",
      scene: {
        nodes: { spa: { badge: "documentada" }, cli: { kind: "doc", label: "Inventário", badge: "donos e versões" } },
        flows: [line("spa", "api"), line("api", "ext"), line("api", "int"), line("cli", "api", "low")],
        metrics: [m("APIs inventariadas", "todas", "ok"), m("Shadow APIs", "detectadas", "ok"), m("Donos", "definidos", "ok")],
      },
    },
  ],
};
