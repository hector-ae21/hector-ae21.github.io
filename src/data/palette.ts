import type { Palette, PaletteToken } from "../types/palette";

/**
 * Color tokens of both themes. Red is the one accent: `accent` colors text and strokes, `action`
 * fills buttons under white text. `warn` only marks sensitive changes in the terminal.
 */
export const palette: Record<"light" | "dark", Palette> = {
  light: {
    page: "#ece6e4",
    surface: "#f7f3f1",
    inset: "#e4ddda",
    border: "rgba(60,20,22,0.14)",
    borderHover: "rgba(168,18,34,0.34)",
    text: "#2b2425",
    muted: "#5b5153",
    accent: "#a81222",
    action: "#bd1a2a",
    warn: "#6f4800",
  },
  dark: {
    page: "#242022",
    surface: "#312b2e",
    inset: "#2a2528",
    border: "rgba(255,235,235,0.13)",
    borderHover: "rgba(255,117,128,0.34)",
    text: "#e8e1e1",
    muted: "#b5abad",
    accent: "#ff7580",
    action: "#d02a3a",
    warn: "#d6b272",
  },
};

/** CSS custom properties of both themes, such as `--page: light-dark(...)`. */
export function paletteCss(): string {
  const declarations = (Object.keys(palette.light) as PaletteToken[]).map((token) => {
    const name = token.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
    return `--${name}:light-dark(${palette.light[token]},${palette.dark[token]})`;
  });
  return `:root{${declarations.join(";")}}`;
}
