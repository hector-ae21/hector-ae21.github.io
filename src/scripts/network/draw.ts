import type {
  NetworkLayout,
  NetworkNode,
  NetworkPaint,
  NetworkPoint,
  NetworkPointer,
  NetworkShade,
  NetworkViewport,
  Pulse,
} from "../../types/network";
import { BAND_HEIGHT, enters } from "./layout";

const NARROW = 700;

const unit = (value: number): number => Math.min(1, Math.max(0, value));

/**
 * Strength at a point of the document: in the header faint behind the text on the left and clearer
 * towards the right; further down fainter, least behind the central column. The two blend smoothly.
 */
export function strength(x: number, y: number, shade: NetworkShade): number {
  const { width, topHeight, column } = shade;
  const narrow = width < NARROW;
  const margin = unit((Math.abs(x - width / 2) - column * 0.25) / (column * 0.25));
  const deep = narrow ? shade.deep * 0.46 : shade.deep * (0.84 + 0.32 * margin);
  if (!topHeight) return deep;
  const reach = unit(Math.max((x / width - 0.3) / 0.45, (y / topHeight - 0.65) / 0.3));
  const top = shade.top * (narrow ? 0.4 : 0.16 + 0.84 * reach);
  const blend = unit((y - topHeight * 0.6) / (topHeight * 0.7));
  return top + (deep - top) * blend * blend * (3 - 2 * blend);
}

/** Point at a share of the length of a line, counted from its start. */
export function along(points: readonly NetworkPoint[], length: number, share: number): NetworkPoint {
  let left = share * length;
  for (let index = 1; index < points.length; index++) {
    const [ax, ay] = points[index - 1]!;
    const [bx, by] = points[index]!;
    const run = Math.hypot(bx - ax, by - ay);
    if (left <= run) {
      const t = run ? left / run : 1;
      return [ax + (bx - ax) * t, ay + (by - ay) * t];
    }
    left -= run;
  }
  return points.at(-1)!;
}

/** The bands whose nodes or edges can show in a viewport. */
export function visibleBands(layout: NetworkLayout, view: NetworkViewport): NetworkLayout["bands"] {
  const first = Math.max(0, Math.floor(view.scrollY / BAND_HEIGHT) - 1);
  const last = Math.floor((view.scrollY + view.height) / BAND_HEIGHT) + 2;
  return layout.bands.slice(first, last);
}

interface Scene {
  layout: NetworkLayout;
  view: NetworkViewport;
  paint: NetworkPaint;
  shade: NetworkShade;
  pointer: NetworkPointer;
  pulses: readonly Pulse[];
  glow: ReadonlyMap<NetworkNode, number>;
}

/** Draws the part of the document network that is in the viewport. */
export function draw(context: CanvasRenderingContext2D, scene: Scene): void {
  const { view, paint, shade, pointer } = scene;
  const bands = visibleBands(scene.layout, view);
  const top = view.scrollY - 40;
  const bottom = view.scrollY + view.height + 40;
  context.clearRect(0, 0, view.width, view.height);
  context.save();
  context.translate(0, -view.scrollY);
  context.lineWidth = 1;

  const strokes = new Map<number, Path2D>();
  for (const band of bands) {
    for (const { points } of band.edges) {
      for (let index = 1; index < points.length; index++) {
        const [ax, ay] = points[index - 1]!;
        const [bx, by] = points[index]!;
        if (Math.max(ay, by) < top || Math.min(ay, by) > bottom) continue;
        const level = Math.round(strength((ax + bx) / 2, (ay + by) / 2, shade) * 40);
        let path = strokes.get(level);
        if (!path) strokes.set(level, (path = new Path2D()));
        path.moveTo(ax, ay);
        path.lineTo(bx, by);
      }
    }
  }
  context.strokeStyle = paint.line;
  for (const [level, path] of strokes) {
    context.globalAlpha = (paint.lineAlpha * level) / 40;
    context.stroke(path);
  }

  for (const band of bands) {
    for (const node of band.nodes) {
      const { x, y, kind, size } = node;
      if (y < top || y > bottom) continue;
      const glow = scene.glow.get(node) ?? 0;
      const color = glow > 0.2 ? paint.accent : paint.line;
      context.globalAlpha = unit(paint.nodeAlpha * strength(x, y, shade) + glow * 0.3);
      context.fillStyle = color;
      context.strokeStyle = color;
      context.beginPath();
      if (kind === "pad") {
        context.rect(x - size, y - size, size * 2, size * 2);
        context.fill();
      } else {
        context.arc(x, y, (kind === "ring" ? 2 : size) + glow * 1.5, 0, Math.PI * 2);
        context.fill();
        if (kind === "ring") {
          context.beginPath();
          context.arc(x, y, size, 0, Math.PI * 2);
          context.stroke();
        }
      }
      const reaches = (): boolean =>
        scene.layout.zones.every((zone) => !enters([x, y], [pointer.x, pointer.y], zone));
      if (glow > 0.05 && reaches()) {
        context.globalAlpha = glow * 0.5;
        context.strokeStyle = paint.accent;
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(pointer.x, pointer.y);
        context.stroke();
      }
    }
  }

  context.fillStyle = paint.accent;
  context.strokeStyle = paint.accent;
  for (const pulse of scene.pulses) {
    const { points, length, a } = pulse.edge;
    const at = (share: number): NetworkPoint =>
      along(points, length, pulse.from === a ? share : 1 - share);
    const [x, y] = at(pulse.share);
    const alpha = strength(x, y, shade) * (pulse.failed || pulse.resend ? 0.45 : 1);
    const dot = (cx: number, cy: number, radius: number, opacity: number): void => {
      context.globalAlpha = opacity;
      context.beginPath();
      context.arc(cx, cy, radius, 0, Math.PI * 2);
      context.fill();
    };
    if (pulse.wait > 0 && pulse.from.kind === "ring") {
      context.globalAlpha = alpha;
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(x, y, 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - pulse.wait / 550));
      context.stroke();
      context.lineWidth = 1;
    } else if (pulse.share > 0) {
      for (let tail = 1; tail <= 5; tail++) {
        const [tx, ty] = at(Math.max(0, pulse.share - (tail * 6) / length));
        dot(tx, ty, 2.2, alpha * (0.35 - tail * 0.06));
      }
    }
    dot(x, y, 7, alpha * 0.18);
    dot(x, y, 2.6, alpha);
  }
  context.restore();
}
