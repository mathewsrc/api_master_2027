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

/** A ordem aqui é a ordem da trilha. */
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
];

export const lessonBySlug = (slug: string) => LESSONS.find((l) => l.slug === slug);
