import type { Palette, PaletteToken } from "../types/palette";

/**
 * Color tokens of both themes. Red is the one accent: `accent` colors text and strokes, `action`
 * fills buttons under white text. `warn` only marks sensitive changes in the terminal.
 */
export const palette: Record<"light" | "dark", Palette> = {
  light: {
    page: "#faf7f6",
    surface: "#ffffff",
    inset: "#f5f0ef",
    border: "rgba(60,20,22,0.1)",
    borderHover: "rgba(207,21,38,0.34)",
    text: "#191314",
    muted: "#655b5d",
    accent: "#c41224",
    action: "#cf1526",
    warn: "#805300",
  },
  dark: {
    page: "#0b090a",
    surface: "#141112",
    inset: "#100d0e",
    border: "rgba(255,240,240,0.08)",
    borderHover: "rgba(255,92,104,0.34)",
    text: "#f3eeee",
    muted: "#aaa1a3",
    accent: "#ff4f5c",
    action: "#d91e30",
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
