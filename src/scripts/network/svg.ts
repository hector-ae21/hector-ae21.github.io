import type { NetworkLayout } from "../../types/network";

/**
 * The network as SVG markup in `currentColor`, for where no canvas can draw it. `marked` paints
 * every n-th node in the accent color.
 */
export function toSvg(layout: NetworkLayout, marked = 0): string {
  const edges = layout.bands.flatMap((band) => band.edges);
  const nodes = layout.bands.flatMap((band) => band.nodes);
  const lines = edges.map((edge) => `M${edge.points.map(([x, y]) => `${x} ${y}`).join("L")}`);
  const shapes = nodes.map(({ x, y, kind, size }, index) => {
    const radius = size.toFixed(1);
    if (marked && index % marked === marked - 1) {
      return `<circle cx="${x}" cy="${y}" r="5" fill="var(--accent)"/>`;
    }
    if (kind === "pad") {
      return `<path d="M${x - size} ${y - size}h${size * 2}v${size * 2}h${-size * 2}z"/>`;
    }
    return kind === "ring"
      ? `<circle cx="${x}" cy="${y}" r="${radius}" fill="none" stroke="currentColor"/><circle cx="${x}" cy="${y}" r="2"/>`
      : `<circle cx="${x}" cy="${y}" r="${radius}"/>`;
  });
  return (
    `<path d="${lines.join("")}" fill="none" stroke="currentColor" stroke-opacity=".38"/>` +
    `<g fill="currentColor" fill-opacity=".7">${shapes.join("")}</g>`
  );
}
