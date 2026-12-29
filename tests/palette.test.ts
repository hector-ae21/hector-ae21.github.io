import { describe, expect, it } from "vitest";
import { palette, paletteCss } from "../src/data/palette";
import type { PaletteToken } from "../src/types/palette";

const foregrounds: readonly PaletteToken[] = ["text", "muted", "accent", "warn"];
const backgrounds: readonly PaletteToken[] = ["page", "surface", "inset"];

/** Relative luminance of a `#rrggbb` color, as WCAG defines it. */
function luminance(color: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(color.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(first: string, second: string): number {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light! + 0.05) / (dark! + 0.05);
}

describe.each(["light", "dark"] as const)("%s palette", (theme) => {
  it("keeps every text color readable on every background", () => {
    const failing = foregrounds.flatMap((foreground) =>
      backgrounds
        .filter((back) => contrast(palette[theme][foreground], palette[theme][back]) < 4.5)
        .map((back) => `${foreground} on ${back}`),
    );

    expect(failing).toEqual([]);
  });

  it("stays soft: no near black or near white, and no harsh body text", () => {
    const { page, text } = palette[theme];

    expect(contrast(text, page)).toBeLessThanOrEqual(14);
    expect(luminance(page)).toBeGreaterThanOrEqual(luminance("#161314"));
    expect(luminance(page)).toBeLessThanOrEqual(luminance("#f2eeec"));
  });

  it("keeps white text readable on the action color", () => {
    expect(contrast("#ffffff", palette[theme].action)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("paletteCss", () => {
  it("declares each token once with both values", () => {
    expect(paletteCss()).toContain("--border-hover:light-dark(");
    expect(paletteCss()).toContain(`--page:light-dark(${palette.light.page},${palette.dark.page})`);
  });
});
