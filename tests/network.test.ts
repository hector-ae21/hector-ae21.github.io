import { describe, expect, it } from "vitest";
import { strength } from "../src/scripts/network/draw";
import { BAND_HEIGHT, createLayout, enters, grow, seedOf } from "../src/scripts/network/layout";
import type { NetworkLayout, NetworkNode, NetworkZone } from "../src/types/network";

const PAGES = ["/", "/es/", "/about/", "/packages/", "/security/", "/projects/"];
const HERO: Record<number, NetworkZone> = {
  1440: { left: 140, top: 130, right: 702, bottom: 600 },
  820: { left: 4, top: 95, right: 570, bottom: 530 },
  390: { left: 0, top: 95, right: 390, bottom: 675 },
};
const WIDTHS = Object.keys(HERO).map(Number);

const build = (path: string, width: number, height = 6000): NetworkLayout =>
  grow(createLayout(seedOf(path), width, [HERO[width]!]), height);

const nodesOf = (layout: NetworkLayout): NetworkNode[] => layout.bands.flatMap((band) => band.nodes);

/** Number of nodes reached from the first one by following the edges. */
function reached(layout: NetworkLayout): number {
  const links = new Map<NetworkNode, NetworkNode[]>(nodesOf(layout).map((node) => [node, []]));
  for (const { a, b } of layout.bands.flatMap((band) => band.edges)) {
    links.get(a)!.push(b);
    links.get(b)!.push(a);
  }
  const seen = new Set<NetworkNode>([nodesOf(layout)[0]!]);
  for (const node of seen) for (const other of links.get(node)!) seen.add(other);
  return seen.size;
}

describe.each(WIDTHS)("the network at %i px", (width) => {
  const layouts = PAGES.map((path) => build(path, width));

  it("is the same on every visit and differs between pages", () => {
    expect(build("/", width)).toEqual(build("/", width));
    expect(nodesOf(build("/", width))).not.toEqual(nodesOf(build("/es/", width)));
  });

  it("is one connected drawing", () => {
    for (const layout of layouts) {
      expect(reached(layout)).toBe(nodesOf(layout).length);
      expect(layout.bands.filter((band) => band.nodes.length === 0)).toEqual([]);
    }
  });

  it("never enters a clear zone", () => {
    for (const layout of layouts) {
      const inside = layout.bands
        .flatMap((band) => band.edges)
        .flatMap(({ points }) => points.slice(1).map((point, index) => [points[index]!, point]))
        .filter(([a, b]) => layout.zones.some((zone) => enters(a!, b!, zone)));
      expect(inside).toEqual([]);
    }
  });

  it("keeps its bands when the document grows or shrinks", () => {
    const short = build("/", width, 1500);
    const tall = grow(short, 4000);
    const trimmed = grow(tall, 1500);

    short.bands.forEach((band, index) => expect(tall.bands[index]).toBe(band));
    expect(tall).toEqual(build("/", width, 4000));
    expect(trimmed).toEqual(short);
    expect(grow(tall, 3900)).toBe(tall);
  });

  it("never repeats a band", () => {
    for (const layout of layouts) {
      const shapes = layout.bands.map((band, index) =>
        band.nodes.map((node) => `${node.x},${node.y - index * BAND_HEIGHT}`).join(" "),
      );
      expect(new Set(shapes).size).toBe(shapes.length);
    }
  });

  it("keeps a bounded number of nodes on a screen", () => {
    const limit = Math.ceil((width * 1800 * 7) / 1e5) + 30;
    for (const layout of layouts) {
      for (const [index, band] of layout.bands.entries()) {
        const near = layout.bands.slice(index, index + 3).flatMap((item) => item.nodes);
        expect(near.length).toBeLessThan(limit);
        expect(band.nodes.length).toBeGreaterThan(3);
      }
    }
  });
});

describe("the strength of the network", () => {
  const shade = { width: 1440, topHeight: 700, top: 1, deep: 0.5, column: 1120 };

  it("is faint behind the text of the header and clear towards its right", () => {
    expect(strength(200, 200, shade)).toBeCloseTo(0.16);
    expect(strength(1300, 200, shade)).toBeCloseTo(1);
  });

  it("is fainter further down, least behind the central column", () => {
    expect(strength(720, 3000, shade)).toBeCloseTo(0.42);
    expect(strength(40, 3000, shade)).toBeCloseTo(0.58);
  });

  it("changes without a step", () => {
    for (const x of [40, 720, 1300]) {
      for (let y = 0; y < 2000; y += 10) {
        expect(Math.abs(strength(x, y + 10, shade) - strength(x, y, shade))).toBeLessThan(0.08);
      }
    }
  });
});
