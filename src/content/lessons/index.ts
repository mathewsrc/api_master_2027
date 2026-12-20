import type { Lesson } from "../types";
import { requestLifecycle } from "./request-lifecycle";
import { loadBalancer } from "./load-balancer";
import { cache } from "./cache";
import { restEContratos } from "./rest-e-contratos";
import { filasEEventos } from "./filas-e-eventos";
import { rateLimiting } from "./rate-limiting";
import { timeoutsRetries } from "./timeouts-retries-idempotencia";
import { observabilidade } from "./observabilidade";
import { oauth2Pkce } from "./oauth2-pkce";
import { jwt } from "./jwt";
import { autorizacaoBola } from "./autorizacao-bola";
import { owaspApiTop10 } from "./owasp-api-top-10";
import { governancaDeApis } from "./governanca-de-apis";
import { modelagemDeAmeacas } from "./modelagem-de-ameacas";
import { zeroTrustEValidacao } from "./zero-trust-e-validacao";
import { boplaEBfla } from "./bopla-e-bfla";
import { designSeguroDeSchemas } from "./design-seguro-de-schemas";
import { abusoDeFluxosESsrf } from "./abuso-de-fluxos-e-ssrf";
import { tokensVinculadosEOidc } from "./tokens-vinculados-e-oidc";
import { deteccaoETestesDeSeguranca } from "./deteccao-e-testes-de-seguranca";
import { openapiAnatomia } from "./openapi-anatomia";
import { jsonSchemaEComposicao } from "./json-schema-e-composicao";
import { designFirst } from "./design-first";
import { colecoesFiltrosPaginacao } from "./colecoes-filtros-paginacao";
import { errosProblemJson } from "./erros-problem-json";
import { versionamentoEChecklist } from "./versionamento-e-checklist";
import { awsMapaDeApis } from "./aws-mapa-de-apis";
import { awsThrottlingEPlanos } from "./aws-throttling-e-planos";
import { awsAutenticacao } from "./aws-autenticacao";
import { awsBorda } from "./aws-borda";
import { awsResiliencia } from "./aws-resiliencia";
import { kongConceitos } from "./kong-conceitos";
import { kongAutenticacao } from "./kong-autenticacao";
import { kongRateLimiting } from "./kong-rate-limiting";
import { kongEmProducao } from "./kong-em-producao";
import { kongObservabilidade } from "./kong-observabilidade";
import { modelagemDeDominio } from "./modelagem-de-dominio";
import { mocksEGeracaoDeCodigo } from "./mocks-e-geracao-de-codigo";
import { mudancasNoContratoComGit } from "./mudancas-no-contrato-com-git";
import { experienciaDoDesenvolvedor } from "./experiencia-do-desenvolvedor";
import { programaDeSeguranca } from "./programa-de-seguranca";
import { inventarioEConsumoInseguro } from "./inventario-e-consumo-inseguro";
import { fapiEOpenBanking } from "./fapi-e-open-banking";
import { ddosEDenialOfWallet } from "./ddos-e-denial-of-wallet";

/** A ordem aqui é a ordem da trilha. */
import { awsXIntegration } from "./aws-x-integration";
import { awsXExtensoes } from "./aws-x-extensoes";
import { awsLambdaProxy } from "./aws-lambda-proxy";
import { awsIntegracaoServicos } from "./aws-integracao-servicos";
import { awsEstagiosCanarioDominio } from "./aws-estagios-canario-dominio";
import { awsIacEOpenapi } from "./aws-iac-e-openapi";
import { githubActionsFundamentos } from "./github-actions-fundamentos";
import { githubActionsOidcAws } from "./github-actions-oidc-aws";
import { ciContratoOpenapi } from "./ci-contrato-openapi";
import { harnessPipelines } from "./harness-pipelines";
import { harnessEstrategiasDeploy } from "./harness-estrategias-deploy";
import { opaRegoFundamentos } from "./opa-rego-fundamentos";
import { opaAutorizacaoApi } from "./opa-autorizacao-api";
import { opaPoliticasNoPipeline } from "./opa-politicas-no-pipeline";

export const LESSONS: Lesson[] = [
  requestLifecycle,
  loadBalancer,
  cache,
  restEContratos,
  filasEEventos,
  rateLimiting,
  timeoutsRetries,
  observabilidade,
  oauth2Pkce,
  jwt,
  autorizacaoBola,
  owaspApiTop10,
  governancaDeApis,
  modelagemDeAmeacas,
  zeroTrustEValidacao,
  boplaEBfla,
  designSeguroDeSchemas,
  abusoDeFluxosESsrf,
  tokensVinculadosEOidc,
  deteccaoETestesDeSeguranca,
  openapiAnatomia,
  jsonSchemaEComposicao,
  designFirst,
  colecoesFiltrosPaginacao,
  errosProblemJson,
  versionamentoEChecklist,
  awsMapaDeApis,
  awsThrottlingEPlanos,
  awsAutenticacao,
  awsBorda,
  awsResiliencia,
  kongConceitos,
  kongAutenticacao,
  kongRateLimiting,
  kongEmProducao,
  kongObservabilidade,
  modelagemDeDominio,
  mocksEGeracaoDeCodigo,
  mudancasNoContratoComGit,
  experienciaDoDesenvolvedor,
  programaDeSeguranca,
  inventarioEConsumoInseguro,
  fapiEOpenBanking,
  ddosEDenialOfWallet,
  awsXIntegration,
  awsXExtensoes,
  awsLambdaProxy,
  awsIntegracaoServicos,
  awsEstagiosCanarioDominio,
  awsIacEOpenapi,
  githubActionsFundamentos,
  githubActionsOidcAws,
  ciContratoOpenapi,
  harnessPipelines,
  harnessEstrategiasDeploy,
  opaRegoFundamentos,
  opaAutorizacaoApi,
  opaPoliticasNoPipeline,
];

export const lessonBySlug = (slug: string) => LESSONS.find((l) => l.slug === slug);
