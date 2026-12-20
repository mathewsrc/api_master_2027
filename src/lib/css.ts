import type { CSSProperties } from "react";

/** Define custom properties CSS (variáveis) em `style` com tipagem correta. */
export const cssVars = (vars: Record<string, string>) => vars as unknown as CSSProperties;
