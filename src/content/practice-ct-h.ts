import type { Contract, ContractDecision, ContractWhere, Lesson } from "./types";

type Lv = Lesson["level"];

/** Tira a indentação comum e as quebras de linha das pontas, para escrever o YAML dentro de template literals. */
export const y = (s: string): string => {
  const lines = s.replace(/^\n/, "").replace(/\s+$/, "").split("\n");
  const min = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)![0].length));
  return lines.map((l) => l.slice(min)).join("\n");
};

/** Aplica uma mutação ao YAML certo. "re:" no início de `de` usa expressão regular (com $1 etc. em `para`). */
const mutar = (good: string, de: string, para: string): string => {
  if (de.startsWith("re:")) {
    const out = good.replace(new RegExp(de.slice(3), "s"), para);
    if (out === good) throw new Error(`mutação sem efeito: ${de}`);
    return out;
  }
  // "linha\n" -> "": apaga a linha inteira, qualquer que seja a indentação.
  if (para === "" && de.endsWith("\n")) {
    const alvo = de.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const out = good.replace(new RegExp("\\n *" + alvo + "(?=\\n|$)"), "");
    if (out === good) throw new Error(`mutação sem efeito: ${de}`);
    return out;
  }
  if (!good.includes(de)) throw new Error(`mutação sem efeito: ${de}`);
  return good.replace(de, para);
};

/**
 * Decisão: a opção certa vem primeiro. As erradas são [yaml, motivo] (texto completo)
 * ou [de, para, motivo] (a mesma opção certa com um erro sutil, para que todas tenham o mesmo tamanho).
 */
export const DC = (id: string, where: ContractWhere, question: string, good: [string, string], bad: ([string, string] | [string, string, string])[], replaces?: string): ContractDecision => {
  const g = y(good[0]);
  return {
    id, where, replaces, question,
    options: [{ yaml: g, why: good[1] }, ...bad.map((b) => (b.length === 3 ? { yaml: mutar(g, b[0], b[1]), why: b[2] } : { yaml: y(b[0]), why: b[1] }))],
  };
};

export type StageDef = [string, string[], ContractDecision[]];

export const CT = (id: string, title: string, blurb: string, lesson: string, level: Lv, context: string, apiTitle: string, stages: StageDef[], servers?: string): Contract => ({
  kind: "contract", id, title, blurb, lesson, level, minutes: 8, context,
  header: y(`
    openapi: 3.0.3
    info:
      title: ${apiTitle}
      version: 1.0.0
  `) + (servers ? `\nservers:\n  - url: ${servers}` : ""),
  stages: stages.map(([label, requirements, decisions]) => ({ label, requirements, decisions })),
});

/** Decisão padrão: formato de erro (problem details). `extra` são propriedades a mais, já indentadas como filhas de properties. */
export const PROBLEMA = (extra = "", nota = ""): ContractDecision => DC("problema", "schemas", "Como padronizar o corpo de erro?", [`
  Problema:
    type: object
    required: [type, title, status]
    properties:
      type:
        type: string
        format: uri
      title:
        type: string
      status:
        type: integer
      detail:
        type: string${extra ? "\n" + extra.split("\n").map((l) => "      " + l).join("\n") : ""}
`, `Segue o formato do RFC 9457 (problem details), servido como application/problem+json.${nota ? " " + nota : ""}`], [
  [`
  Erro:
    type: string
`, "Uma string solta não dá código nem detalhe que a máquina possa tratar."],
  [`
  Problema:
    type: object
    properties:
      erro:
        type: boolean
      msg:
        type: string
`, "Um formato próprio, sem status nem tipo, obriga cada cliente a adivinhar."],
  [`
  Problema:
    type: object
    required: [stackTrace]
    properties:
      stackTrace:
        type: string
`, "Expor o stack trace revela detalhes internos e não ajuda o cliente."],
]);

/** Decisão padrão: esquema de segurança OAuth 2.0. */
export const OAUTH = (host: string, flow: "authorizationCode" | "clientCredentials", scopes: [string, string][]): ContractDecision => {
  const sc = (w: number) => scopes.map(([k, v]) => `${k}: ${v}`).join("\n" + " ".repeat(w));
  if (flow === "authorizationCode") {
    return DC("oauth", "securitySchemes", "Como declarar a autenticação?", [`
      oauth2:
        type: oauth2
        flows:
          authorizationCode:
            authorizationUrl: https://${host}/authorize
            tokenUrl: https://${host}/token
            scopes:
              ${sc(14)}
    `, "Authorization code é o fluxo indicado para apps em que uma pessoa faz login, com os escopos declarados."], [
      ["authorizationCode:", "implicit:", "O fluxo implicit está em desuso: o token volta na URL. Prefira authorization code com PKCE."],
      [`
      chave:
        type: apiKey
        in: query
        name: api_key
    `, "Chave na URL vaza em logs e históricos, e não identifica a pessoa nem tem escopos."],
      [`
      basico:
        type: http
        scheme: basic
    `, "Usuário e senha em toda chamada expõem a credencial, e não há escopos."],
    ]);
  }
  return DC("oauth", "securitySchemes", "Como declarar a autenticação entre os sistemas?", [`
    oauth2:
      type: oauth2
      flows:
        clientCredentials:
          tokenUrl: https://${host}/token
          scopes:
            ${sc(12)}
  `, "Entre sistemas, sem pessoa envolvida, o fluxo client credentials é o adequado."], [
    ["clientCredentials:", "password:", "O fluxo password entrega a senha de uma pessoa ao cliente e está em desuso. Aqui nem há pessoa."],
    [`
    oauth2:
      type: oauth2
      flows:
        authorizationCode:
          authorizationUrl: https://${host}/authorize
          tokenUrl: https://${host}/token
          scopes:
            ${sc(12)}
  `, "Authorization code exige um usuário que faça login em um navegador. Entre sistemas não há ninguém para isso."],
    [`
    chave:
      type: apiKey
      in: header
      name: X-Api-Key
  `, "Uma chave estática não expira, não tem escopos e é difícil de rotacionar."],
  ]);
};

/** Decisão padrão: exigência de segurança global. */
export const SEC = (scopes: string[]): ContractDecision => DC("global", "top", "Como exigir essa autenticação em toda a API?", [`
  security:
    - oauth2: [${scopes.join(", ")}]
`, "O bloco security no topo vale para todas as operações, apontando para o esquema e os escopos."], [
  ["security:\n  - oauth2: [" + scopes.join(", ") + "]", "security: []", "Uma lista vazia significa que nenhuma autenticação é exigida."],
  ["oauth2:", "chave:", "Referencia um esquema que não existe no contrato."],
  ["re:security:\n  - oauth2: \\[.*\\]", "securityScheme: oauth2", "Não existe esse campo no OpenAPI. A exigência se declara com security."],
]);
