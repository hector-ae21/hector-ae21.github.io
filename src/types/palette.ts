export type PaletteToken =
  | "page"
  | "surface"
  | "inset"
  | "border"
  | "borderHover"
  | "text"
  | "muted"
  | "accent"
  | "action"
  | "warn";

export type Palette = Record<PaletteToken, string>;
