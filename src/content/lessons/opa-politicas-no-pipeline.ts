import type { Lesson } from "../types";
import { f, line, m } from "./helpers";

export const opaPoliticasNoPipeline: Lesson = {
  slug: "opa-politicas-no-pipeline",
  module: "opa",
  title: "Políticas no pipeline: Conftest, Terraform e Harness",
  summary: "Usar o OPA como portão de governança: validar OpenAPI, planos de Terraform e pipelines do Harness antes de qualquer mudança chegar ao ar.",
  level: "Avançado",
  minutes: 12,
  keywords: ["conftest", "opa", "policy as code", "terraform plan", "openapi", "harness policy as code", "policy set", "gatekeeper", "kubernetes", "shift left", "governança", "deny", "pipeline"],
  learn: [
    "Shift left: reprovar a mudança ruim antes do apply",
    "Conftest: políticas Rego sobre YAML, JSON e HCL",
    "Regras úteis para OpenAPI e para o plano do Terraform",
    "Harness Policy as Code: policies, policy sets e on save / on run",
    "Kubernetes: admission control com OPA Gatekeeper",
  ],
  baseNodes: [
    { id: "pr", kind: "doc", label: "Mudança (PR)", x: 100, y: 120 },
    { id: "ct", kind: "shield", label: "Conftest + Rego", x: 390, y: 120 },
    { id: "hn", kind: "bot", label: "Harness Policy", x: 690, y: 120 },
    { id: "pol", kind: "doc", label: "Repositório de políticas", x: 390, y: 340 },
    { id: "prod", kind: "gateway", label: "Produção", x: 690, y: 340 },
    { id: "rev", kind: "user", label: "Revisão manual", x: 100, y: 340 },
  ],
  steps: [
    {
      title: "A regra que só existe na wiki",
      short: "Problema",
      tag: "problema",
      body: [
        "“Toda rota precisa de segurança declarada”, “nenhum bucket público”, “produção só com imagem escaneada”. As regras estão na wiki, e a revisão manual as aplica quando lembra. Em uma semana corrida, uma passa.",
        "Regras escritas para pessoas são aplicadas de forma desigual. Para a máquina impedir, a regra precisa estar em um formato executável.",
      ],
      watch: "Regra que depende de memória da revisão falha com a pressa.",
      scene: {
        nodes: { ct: null, hn: null, pol: null, rev: { tone: "warn", badge: "lê a wiki, às vezes" }, prod: { tone: "warn", badge: "rota sem security" } },
        flows: [f("pr", "rev", "revisão", "req", 1), f("rev", "prod", "passou", "bad", 1)],
        metrics: [m("Regras", "na wiki", "warn"), m("Aplicação", "desigual", "bad"), m("Detecção", "depois do incidente", "bad")],
      },
    },
    {
      title: "Conftest: Rego sobre arquivos",
      short: "Conftest",
      tag: "solução",
      body: [
        "O <b>Conftest</b> roda políticas em Rego sobre arquivos de configuração (YAML, JSON, HCL, Dockerfile). Por convenção, as regras <code>deny contains msg if { ... }</code> de <code>package main</code> geram as mensagens de violação, e o comando falha se houver alguma. Roda no CI do repositório, em segundos.",
        "Exemplo para o OpenAPI: negar toda operação em <code>input.paths</code> sem <code>security</code> (nem a global), ou sem <code>operationId</code>. Cada violação diz qual operação infringe a regra.",
      ],
      idea: "Uma regra deny em Rego e o Conftest transformam a wiki em um check obrigatório.",
      scene: {
        nodes: { hn: null, rev: null, prod: null, pol: { badge: "regras em Rego" }, ct: { badge: "deny contains msg" } },
        flows: [f("pr", "ct", "openapi.yaml", "req", 2), f("pol", "ct", "políticas", "res", 1), f("ct", "pr", "falha: GET /relatorios sem security", "bad", 1)],
        metrics: [m("Formatos", "YAML, JSON, HCL", "info"), m("Saída", "mensagens de violação", "ok"), m("Onde", "CI do repositório", "ok")],
      },
    },
    {
      title: "O plano do Terraform",
      short: "Terraform",
      tag: "ideia",
      body: [
        "Com <code>terraform plan -out=plan.tfplan</code> e <code>terraform show -json plan.tfplan</code>, o plano vira JSON, e o Conftest ou o OPA avalia o que <b>vai</b> acontecer: <code>input.resource_changes</code> lista os recursos com <code>change.actions</code> e <code>change.after</code>.",
        "Regras típicas: nenhum <code>aws_s3_bucket_public_access_block</code> desligado, o stage da API com logs de acesso ligados, a trust policy do papel de deploy sem curinga no <code>sub</code>, e nenhuma remoção de um banco em produção sem a aprovação. Reprovar antes do <code>apply</code> evita o dano.",
      ],
      idea: "Avalie o plano, não o código: é a mudança real que importa.",
      scene: {
        nodes: { hn: null, rev: null, pol: null, prod: null, ct: { badge: "resource_changes" }, pr: { badge: "terraform plan (JSON)" } },
        flows: [f("pr", "ct", "plano em JSON", "req", 2), f("ct", "pr", "nega: sub com curinga", "bad", 1)],
        metrics: [m("Avalia", "o que vai mudar", "ok"), m("Antes do apply", "sim", "ok"), m("Exemplo", "trust policy com *", "info")],
      },
    },
    {
      title: "Harness Policy as Code",
      short: "Harness",
      tag: "ideia",
      body: [
        "O <b>Harness</b> tem o OPA embutido: você cria <b>policies</b> em Rego, agrupa em <b>policy sets</b> e as vincula a eventos: <b>on save</b> (ao salvar um pipeline) e <b>on run</b> (ao executá-lo). O <code>input</code> é o próprio pipeline em JSON.",
        "Exemplos: exigir um step de varredura de segurança antes de qualquer stage de deploy, exigir aprovação manual no environment de produção, proibir o deploy na sexta à noite, ou exigir o uso do template padrão. A violação bloqueia a execução, e a decisão fica registrada.",
      ],
      watch: "Uma política só vale se estiver vinculada: policy sem policy set ativo não é aplicada.",
      scene: {
        nodes: { ct: null, rev: null, pr: null, pol: { badge: "policy set" }, hn: { badge: "on save / on run" }, prod: { badge: "só passa com scan e aprovação" } },
        flows: [f("pol", "hn", "políticas", "res", 1), f("hn", "prod", "libera se cumprir", "ok", 1)],
        metrics: [m("Input", "pipeline em JSON", "info"), m("Eventos", "on save, on run", "info"), m("Violação", "bloqueia", "ok")],
      },
    },
    {
      title: "Kubernetes: Gatekeeper",
      short: "Gatekeeper",
      tag: "ideia",
      body: [
        "No cluster, o <b>OPA Gatekeeper</b> é um <i>admission controller</i>: cada objeto enviado ao Kubernetes passa por <b>constraint templates</b> (Rego) e <b>constraints</b>. Reprova pods sem limites de recursos, imagens de registries não aprovados, contêineres privilegiados e serviços sem as labels do time.",
        "É a última barreira: mesmo que alguém contorne o pipeline com um <code>kubectl apply</code>, o cluster recusa. Prefira o modo <i>audit</i> primeiro para ver o que seria bloqueado, e só depois o <i>enforce</i>.",
      ],
      idea: "O pipeline barra cedo, e o admission control barra no fim, para quem passar por fora.",
      scene: {
        nodes: { rev: null, pr: null, pol: null, ct: { badge: "no CI" }, hn: { badge: "no pipeline" }, prod: { badge: "Gatekeeper no cluster" } },
        flows: [line("ct", "hn"), line("hn", "prod")],
        metrics: [m("Pipeline", "barra cedo", "ok"), m("Gatekeeper", "barra no cluster", "ok"), m("Rollout", "audit antes de enforce", "info")],
      },
    },
    {
      title: "Resumo: governança em camadas",
      short: "Resumo",
      tag: "resumo",
      body: [
        "Uma mesma política em Rego pode proteger várias camadas: o contrato (Conftest + Spectral), a infraestrutura (plano do Terraform), o pipeline (Harness Policy as Code) e o cluster (Gatekeeper). A governança deixa de ser um documento e vira um conjunto de checks.",
        "Cuide das exceções: devem ser explícitas, com dono e prazo, em um arquivo revisado. Uma política muito rígida sem um caminho de exceção faz as equipes a contornarem.",
      ],
      idea: "Políticas em camadas, com exceções explícitas, datadas e revisadas.",
      scene: {
        nodes: { rev: null, pr: { badge: "contrato" }, ct: { badge: "infra" }, hn: { badge: "pipeline" }, pol: { badge: "Rego no Git" }, prod: { badge: "cluster" } },
        flows: [line("pol", "pr"), line("pol", "ct"), line("pol", "hn"), line("pol", "prod")],
        metrics: [m("Camadas", "4", "ok"), m("Exceções", "com dono e prazo", "ok"), m("Governança", "executável", "ok")],
      },
    },
  ],
};
