import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const jsonSchemaEComposicao: Lesson = {
  slug: "json-schema-e-composicao",
  module: "openapi",
  title: "JSON Schema, composição e validação",
  summary: "Descreva dados com tipos e restrições, combine schemas com allOf, oneOf e anyOf e use discriminator para escolher o tipo certo.",
  level: "Intermediário",
  minutes: 13,
  keywords: ["json schema", "allOf", "oneOf", "anyOf", "discriminator", "enum", "required", "readOnly", "writeOnly", "format", "pattern", "default", "polimorfismo", "validação"],
  learn: [
    "Tipos, intervalos e formatos de campos",
    "required, enum, default e arrays",
    "readOnly e writeOnly",
    "allOf, oneOf, anyOf e not",
    "Discriminator para polimorfismo",
  ],
  baseNodes: [
    { id: "req", kind: "client", label: "Requisição", x: 100, y: 220 },
    { id: "val", kind: "shield", label: "Validador", x: 390, y: 220 },
    { id: "sch", kind: "doc", label: "Schema", x: 390, y: 60 },
    { id: "api", kind: "server", label: "API", x: 680, y: 220 },
  ],
  steps: [
    {
      title: "Dados sem forma",
      short: "Problema",
      tag: "problema",
      body: [
        "Se a documentação diz &quot;o corpo é um JSON com a avaliação&quot;, o consumidor manda a nota como texto, a API quebra, e todo mundo culpa o outro.",
        "O <b>JSON Schema</b> descreve a forma dos dados com precisão: tipos, limites, campos obrigatórios. O OpenAPI o usa para parâmetros, corpos e respostas, e o mesmo schema serve para <b>documentar</b> e <b>validar</b>.",
      ],
      scene: {
        nodes: { sch: null, val: { badge: "sem regras" } },
        flows: [f("req", "val", "{rating: \"cinco\"}", "bad", 2), f("val", "api", "aceita", "bad", 1)],
        metrics: [m("Contrato", "vago", "bad"), m("Resultado", "erro em produção", "bad")],
      },
    },
    {
      title: "Tipos e restrições",
      short: "Tipos",
      tag: "ideia",
      body: [
        "O campo <code>type</code> define <code>string</code>, <code>number</code>, <code>integer</code>, <code>boolean</code>, <code>array</code> ou <code>object</code> (note a diferença entre <code>number</code> e <code>integer</code>). Números têm <code>minimum</code> e <code>maximum</code>; textos, <code>minLength</code>, <code>maxLength</code>, <code>pattern</code> e <code>format</code> (<code>uuid</code>, <code>date-time</code>, <code>email</code>); listas, <code>minItems</code> e <code>maxItems</code>.",
        "Use <code>enum</code> para valores fixos e <code>default</code> para o valor usado quando o campo é omitido. Liste os campos obrigatórios em <code>required</code>; todos os demais são opcionais.",
      ],
      scene: {
        nodes: { api: null, sch: { badge: "rating: integer 1–5" }, val: { badge: "valida" } },
        flows: [f("req", "val", "{rating: 7}", "bad", 2), f("val", "req", "422 máximo é 5", "bad", 1), line("sch", "val")],
        metrics: [m("type", "integer", "info"), m("minimum / maximum", "1 e 5", "info"), m("Resultado", "rejeitado", "warn")],
      },
    },
    {
      title: "readOnly e writeOnly",
      short: "readOnly",
      tag: "ideia",
      body: [
        "<code>readOnly: true</code> marca um campo que o cliente <b>lê mas não escreve</b>, como o <code>id</code>, que o servidor gera. <code>writeOnly: true</code> marca um campo que o cliente <b>envia mas nunca recebe</b>, como a <code>password</code>: o servidor guarda só um hash e não consegue devolvê-la.",
        "Assim, um único schema serve para a criação e para a leitura, e o contrato deixa claro que o cliente não pode definir o <code>id</code>. Para a segurança, isso fecha parte do mass assignment.",
      ],
      idea: "Um schema, dois sentidos: o que entra e o que sai.",
      scene: {
        nodes: { api: null, sch: { badge: "id readOnly · senha writeOnly" }, val: null },
        flows: [f("req", "sch", "POST: senha, e-mail", "req", 1), f("sch", "req", "201: id, e-mail", "res", 1)],
        metrics: [m("id", "só no retorno", "info"), m("password", "só na ida", "info")],
      },
    },
    {
      title: "allOf, oneOf, anyOf",
      short: "Composição",
      tag: "ideia",
      body: [
        "Para combinar schemas: <b>allOf</b> exige <i>todos</i> (E lógico, como herança: Cachorro = Pet + campos de cachorro). <b>oneOf</b> exige <i>exatamente um</i> (OU exclusivo). <b>anyOf</b> exige <i>pelo menos um</i>. <b>not</b> inverte.",
        "Use <code>allOf</code> para reaproveitar um schema base sem copiar campos e <code>oneOf</code> quando o campo pode ser de tipos diferentes (um <code>Pet</code> é um <code>Cat</code> ou um <code>Dog</code>).",
      ],
      scene: {
        nodes: { api: null, val: null, sch: { badge: "Pet = base + Dog" } },
        flows: [f("req", "sch", "allOf: Pet + Dog", "req", 2)],
        metrics: [m("allOf", "todos (E)", "info"), m("oneOf", "exatamente um", "info"), m("anyOf", "pelo menos um", "info")],
      },
    },
    {
      title: "Discriminator",
      short: "Discriminator",
      tag: "solução",
      body: [
        "Com <code>oneOf</code>, como saber se um JSON é gato ou cachorro? Sem ajuda, a ferramenta testa todos os schemas. Adicione uma propriedade como <code>species</code> e declare <code>discriminator</code> com <code>propertyName: species</code> e, se preciso, um <code>mapping</code> de valor para schema.",
        "Agora o validador, os geradores de código e quem lê o JSON olham um campo e sabem qual schema aplicar. É a diferença entre desserialização trivial e adivinhação.",
      ],
      idea: "Um campo explícito de tipo evita testar schema por schema.",
      scene: {
        nodes: { val: { badge: "lê species" }, sch: { badge: "discriminator: species" } },
        flows: [f("req", "val", "{species: \"dog\", size: 50}", "req", 2), f("val", "api", "schema Dog", "ok", 1), line("sch", "val")],
        metrics: [m("propertyName", "species", "info"), m("mapping", "dog → Dog, cat → Cat", "info"), m("Resultado", "sem adivinhar", "ok")],
      },
    },
    {
      title: "Resumo",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Escreva schemas <b>específicos</b>: tipos corretos, limites, formatos, <code>required</code>, <code>enum</code>. Marque <code>readOnly</code> e <code>writeOnly</code>. Reaproveite com <code>allOf</code> e use <code>oneOf</code> com <code>discriminator</code> para tipos alternativos.",
        "Lembre que o suporte a JSON Schema difere entre o OpenAPI 3.0 e o 3.1 (o 3.1 se alinha à especificação completa); confira o que as suas ferramentas aceitam. E lembre da segurança: <code>additionalProperties: false</code> e limites em tudo.",
      ],
      scene: {
        nodes: { sch: { badge: "contrato forte" }, val: { tone: "ok" } },
        flows: [line("req", "val"), line("val", "api"), line("sch", "val")],
        metrics: [m("Validação", "automática", "ok"), m("Documentação", "precisa", "ok"), m("Segurança", "schemas fechados", "ok")],
      },
    },
  ],
};
