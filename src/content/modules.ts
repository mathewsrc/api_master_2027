import type { Module } from "./types";

export const MODULES: Module[] = [
  { id: "fundamentos", icon: "server", number: "01", title: "Fundamentos", color: "#c98a3b" },
  { id: "escala", icon: "lb", number: "02", title: "Escala", color: "#4f7cff" },
  { id: "comunicacao", icon: "doc", number: "03", title: "Comunicação e contratos", color: "#d9672a" },
  { id: "confiabilidade", icon: "monitor", number: "04", title: "Confiabilidade", color: "#1b8f6e" },
  { id: "seguranca", icon: "auth", number: "05", title: "Segurança", color: "#c42f3c" },
  { id: "governanca", icon: "service", number: "06", title: "Governança e design systems", color: "#7a56d6" },
  { id: "segdesign", icon: "shield", number: "07", title: "Segurança por design", color: "#c2417f" },
  { id: "openapi", icon: "doc", number: "08", title: "OpenAPI e design-first", color: "#4a7f2b" },
  { id: "aws", icon: "cdn", number: "09", title: "APIs na AWS", color: "#e08a00" },
  { id: "kong", icon: "gateway", number: "10", title: "APIs com Kong", color: "#0a8f9c" },
  { id: "dominio", icon: "doc", number: "11", title: "Do domínio ao código", color: "#9a6b1f" },
  { id: "programa", icon: "shield", number: "12", title: "Programa de segurança e ameaças", color: "#2b6f8a" },
  { id: "cicd", icon: "bot", number: "13", title: "CI/CD com GitHub Actions e Harness", color: "#2f6fdb" },
  { id: "opa", icon: "key", number: "14", title: "Política como código com OPA", color: "#5b4bc4" },
];
