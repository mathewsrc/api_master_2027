import type { NodeKind } from "@/content/types";

/**
 * Ícones desenhados numa grade de 24 x 24. Cada tipo tem uma animação própria
 * (ver `.ic-*` em globals.css). As animações respeitam prefers-reduced-motion.
 */
export function Icon({ kind }: { kind: NodeKind }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  switch (kind) {
    case "user":
      return (
        <g {...common} className="ic ic-user">
          <circle className="a-head" cx="12" cy="8" r="3.5" />
          <path d="M5 20c0-4 3-6 7-6s7 2 7 6" />
        </g>
      );
    case "client":
    case "browser":
      return (
        <g {...common} className="ic ic-client">
          <rect x="3" y="4" width="18" height="15" rx="2" />
          <path d="M3 9h18" />
          <circle className="a-dot" cx="6" cy="6.5" r=".7" />
          <path className="a-cursor" d="M8 14h5" />
        </g>
      );
    case "server":
      return (
        <g {...common} className="ic ic-server">
          <rect x="3" y="4" width="18" height="6" rx="1.5" />
          <rect x="3" y="14" width="18" height="6" rx="1.5" />
          <circle className="a-led a-led1" cx="7" cy="7" r=".8" />
          <circle className="a-led a-led2" cx="7" cy="17" r=".8" />
        </g>
      );
    case "service":
      return (
        <g {...common} className="ic ic-service">
          <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
          <circle className="a-core" cx="12" cy="12" r="2.5" />
        </g>
      );
    case "db":
      return (
        <g {...common} className="ic ic-db">
          <ellipse cx="12" cy="6" rx="8" ry="3" />
          <path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6" />
          <path className="a-band" d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
        </g>
      );
    case "cache":
      return (
        <g {...common} className="ic ic-cache">
          <path className="a-bolt" d="M13 3L5 13h6l-1 8 8-10h-6z" />
        </g>
      );
    case "lb":
      return (
        <g {...common} className="ic ic-lb">
          <circle cx="12" cy="5" r="2" />
          <path d="M12 7v4M12 11L5 17M12 11l7 6M12 11v6" />
          <circle className="a-leaf a-l1" cx="5" cy="19" r="2" />
          <circle className="a-leaf a-l2" cx="12" cy="19" r="2" />
          <circle className="a-leaf a-l3" cx="19" cy="19" r="2" />
        </g>
      );
    case "gateway":
      return (
        <g {...common} className="ic ic-gateway">
          <path d="M4 21V10a8 8 0 0116 0v11" />
          <path className="a-door" d="M9 21v-6a3 3 0 016 0v6" />
        </g>
      );
    case "queue":
      return (
        <g {...common} className="ic ic-queue">
          <rect className="a-q a-q1" x="2.5" y="8" width="5" height="8" rx="1" />
          <rect className="a-q a-q2" x="9.5" y="8" width="5" height="8" rx="1" />
          <rect className="a-q a-q3" x="16.5" y="8" width="5" height="8" rx="1" />
        </g>
      );
    case "auth":
      return (
        <g {...common} className="ic ic-auth">
          <rect x="5" y="11" width="14" height="9" rx="2" />
          <path className="a-shackle" d="M8 11V8a4 4 0 018 0v3" />
          <path d="M12 15v2" />
        </g>
      );
    case "cdn":
      return (
        <g {...common} className="ic ic-cdn">
          <circle cx="12" cy="12" r="9" />
          <path className="a-mer" d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
        </g>
      );
    case "attacker":
      return (
        <g {...common} className="ic ic-attacker">
          <path d="M12 3l9 16H3z" />
          <path d="M12 10v4M12 17h.01" />
        </g>
      );
    case "monitor":
      return (
        <g {...common} className="ic ic-monitor">
          <rect x="3" y="4" width="18" height="14" rx="2" />
          <path className="a-beat" d="M6 14l3-4 3 3 3-5 3 4" />
          <path d="M9 21h6" />
        </g>
      );
    case "doc":
      return (
        <g {...common} className="ic ic-doc">
          <path d="M6 3h8l4 4v14H6z" />
          <path d="M14 3v4h4" />
          <path className="a-line a-line1" d="M9 12h6" />
          <path className="a-line a-line2" d="M9 16h6" />
        </g>
      );
    case "shield":
      return (
        <g {...common} className="ic ic-shield">
          <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
          <path className="a-check" d="M8.5 12l2.5 2.5 4.5-5" />
        </g>
      );
    case "key":
      return (
        <g {...common} className="ic ic-key">
          <g className="a-keyturn">
            <circle cx="8" cy="12" r="4" />
            <path d="M12 12h9M18 12v3M15 12v2" />
          </g>
        </g>
      );
    case "bot":
      return (
        <g {...common} className="ic ic-bot">
          <rect x="4" y="8" width="16" height="11" rx="3" />
          <path d="M12 8V4M9 4h6" />
          <circle className="a-eye" cx="9" cy="13" r="1.2" />
          <circle className="a-eye" cx="15" cy="13" r="1.2" />
        </g>
      );
  }
}

/** Ícone isolado, para usar fora dos diagramas (módulos, cartões). */
export function Glyph({ kind, size = 22, animated = false }: { kind: NodeKind; size?: number; animated?: boolean }) {
  return (
    <svg className={`glyph${animated ? " glyph-live" : ""}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <Icon kind={kind} />
    </svg>
  );
}
