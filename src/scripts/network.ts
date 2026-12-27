import type { NetworkNode, NetworkZone, Pulse } from "../types/network";

const CELL = 24;
const SPEED = 80;
const REACH = 150;
const CLEARANCE = 20;
const FRAME_MS = 1000 / 40;

/** A repeatable random sequence, so that the network is drawn the same way on every visit. */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/**
 * Corners of an edge: a 45 degree run from its leftmost end, then straight. Both directions of
 * travel follow the same line.
 */
function route(a: NetworkNode, b: NetworkNode): [number, number][] {
  if (b.x < a.x || (b.x === a.x && b.y < a.y)) return route(b, a).reverse();
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const run = Math.min(Math.abs(dx), Math.abs(dy));
  const corner: [number, number] = [a.x + Math.sign(dx) * run, a.y + Math.sign(dy) * run];
  return [[a.x, a.y], corner, [b.x, b.y]];
}

/** Whether the straight segment between two points enters a zone. */
function enters([ax, ay]: [number, number], [bx, by]: [number, number], zone: NetworkZone): boolean {
  let first = 0;
  let end = 1;
  for (const [delta, room] of [
    [ax - bx, ax - zone.left],
    [bx - ax, zone.right - ax],
    [ay - by, ay - zone.top],
    [by - ay, zone.bottom - ay],
  ] as const) {
    if (delta === 0) {
      if (room < 0) return false;
    } else if (delta < 0) {
      first = Math.max(first, room / delta);
    } else {
      end = Math.min(end, room / delta);
    }
  }
  return first <= end;
}

function crosses(a: NetworkNode, b: NetworkNode, zones: NetworkZone[]): boolean {
  const points = route(a, b);
  return zones.some((zone) =>
    points.slice(1).some((point, index) => enters(points[index]!, point, zone)),
  );
}

function build(
  width: number,
  height: number,
  count: number,
  zones: NetworkZone[],
  random: () => number,
): NetworkNode[] {
  const columns = Math.max(1, Math.round(Math.sqrt((count * width) / height)));
  const rows = Math.max(1, Math.ceil(count / columns));
  const snap = (value: number): number => Math.round(value / CELL) * CELL;
  const nodes: NetworkNode[] = [];
  const place = (x: number, y: number): void => {
    const node = { x: snap(x), y: snap(y), links: [], checkpoint: random() < 0.2, glow: 0 };
    const clear = zones.every((zone) => !enters([node.x, node.y], [node.x, node.y], zone));
    if (clear) nodes.push(node);
  };
  for (let index = 0; index < columns * rows && nodes.length < count; index++) {
    place(
      (((index % columns) + 0.15 + random() * 0.7) * width) / columns,
      ((Math.floor(index / columns) + 0.15 + random() * 0.7) * height) / rows,
    );
  }
  for (let attempt = 0; attempt < count * 8 && nodes.length < count; attempt++) {
    place(random() * width, random() * height);
  }
  for (const node of nodes) {
    const nearest = nodes
      .filter((other) => other !== node && !crosses(node, other, zones))
      .sort((a, b) => Math.hypot(a.x - node.x, a.y - node.y) - Math.hypot(b.x - node.x, b.y - node.y))
      .slice(0, random() < 0.45 ? 3 : 2);
    for (const other of nearest) {
      if (node.links.includes(other)) continue;
      node.links.push(other);
      other.links.push(node);
    }
  }
  return nodes.filter((node) => node.links.length > 0);
}

/** Point at a share of the length of an edge. */
function along(points: [number, number][], share: number): [number, number] {
  const lengths = points
    .slice(1)
    .map((point, index) => Math.hypot(point[0] - points[index]![0], point[1] - points[index]![1]));
  let left = share * lengths.reduce((sum, length) => sum + length, 0);
  for (const [index, length] of lengths.entries()) {
    if (left <= length || index === lengths.length - 1) {
      const t = length ? Math.min(1, left / length) : 1;
      const [ax, ay] = points[index]!;
      const [bx, by] = points[index + 1]!;
      return [ax + (bx - ax) * t, ay + (by - ay) * t];
    }
    left -= length;
  }
  return points.at(-1)!;
}

/**
 * Draws a network on a canvas: events travel along its edges, stop at checkpoints and, now and
 * then, fail, wait at a side node and are sent again.
 */
function network(canvas: HTMLCanvasElement): void {
  const context = canvas.getContext("2d")!;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const hero = canvas.dataset["network"] === "hero";
  const random = seeded(hero ? 29 : 71);
  const pointer = { x: -1e4, y: -1e4 };
  let nodes: NetworkNode[] = [];
  let pulses: Pulse[] = [];
  let width = 0;
  let height = 0;
  let zones: NetworkZone[] = [];
  let line = "";
  let accent = "";
  let visible = false;
  let frame = 0;
  let last = 0;

  const colors = (): void => {
    const style = getComputedStyle(canvas);
    line = style.borderTopColor;
    accent = style.color;
  };

  /** Faint behind the text on the left, clearer towards the right and lower edges. */
  const strength = (x: number, y: number): number => {
    if (width < 700) return 0.4;
    const reach = Math.max((x / width - 0.3) / 0.45, (y / height - 0.65) / 0.3);
    return (0.16 + 0.84 * Math.min(1, Math.max(0, reach))) * (hero ? 1 : 0.65);
  };

  const pick = (node: NetworkNode, except?: NetworkNode): NetworkNode => {
    const options = node.links.filter((other) => other !== except);
    const from = options.length ? options : node.links;
    return from[Math.floor(random() * from.length)]!;
  };

  const spawn = (): Pulse => {
    const from = nodes[Math.floor(random() * nodes.length)]!;
    return { from, to: pick(from), share: random(), wait: 0, failed: false, resend: undefined };
  };

  const arrive = (pulse: Pulse): void => {
    const { from, to } = pulse;
    pulse.share = 0;
    pulse.from = to;
    if (pulse.failed) {
      pulse.wait = 900;
      pulse.failed = false;
      pulse.to = from;
    } else if (pulse.resend) {
      pulse.to = pulse.resend;
      pulse.resend = undefined;
    } else if (random() < 0.07 && to.links.length > 1) {
      pulse.resend = pick(to, from);
      pulse.to = pick(to, pulse.resend);
      pulse.failed = true;
    } else {
      pulse.to = pick(to, from);
      if (to.checkpoint) pulse.wait = 550;
    }
  };

  const step = (elapsed: number): void => {
    for (const pulse of pulses) {
      if (pulse.wait > 0) {
        pulse.wait -= elapsed;
        continue;
      }
      const length = Math.hypot(pulse.to.x - pulse.from.x, pulse.to.y - pulse.from.y) || 1;
      pulse.share += (SPEED * elapsed) / 1000 / length;
      if (pulse.share >= 1) arrive(pulse);
    }
    for (const node of nodes) {
      const near = Math.max(0, 1 - Math.hypot(node.x - pointer.x, node.y - pointer.y) / REACH);
      node.glow += (near - node.glow) * 0.15;
    }
  };

  const draw = (): void => {
    context.clearRect(0, 0, width, height);
    context.lineWidth = 1;
    for (const node of nodes) {
      for (const other of node.links) {
        if (other.x < node.x || (other.x === node.x && other.y < node.y)) continue;
        context.globalAlpha = 0.34 * strength((node.x + other.x) / 2, (node.y + other.y) / 2);
        context.strokeStyle = line;
        context.beginPath();
        for (const [x, y] of route(node, other)) context.lineTo(x, y);
        context.stroke();
      }
    }
    for (const node of nodes) {
      const base = strength(node.x, node.y);
      context.globalAlpha = 0.7 * base + node.glow * 0.3;
      context.fillStyle = node.glow > 0.2 ? accent : line;
      context.beginPath();
      context.arc(node.x, node.y, 2 + node.glow * 1.5, 0, Math.PI * 2);
      context.fill();
      if (node.checkpoint) {
        context.strokeStyle = line;
        context.beginPath();
        context.arc(node.x, node.y, 6, 0, Math.PI * 2);
        context.stroke();
      }
      const near: [number, number] = [pointer.x, pointer.y];
      if (node.glow > 0.05 && !zones.some((zone) => enters([node.x, node.y], near, zone))) {
        context.globalAlpha = node.glow * 0.5;
        context.strokeStyle = accent;
        context.beginPath();
        context.moveTo(node.x, node.y);
        context.lineTo(pointer.x, pointer.y);
        context.stroke();
      }
    }
    context.fillStyle = accent;
    context.strokeStyle = accent;
    for (const pulse of pulses) {
      const points = route(pulse.from, pulse.to);
      const [x, y] = along(points, pulse.share);
      const alpha = strength(x, y) * (pulse.failed || pulse.resend ? 0.45 : 1);
      if (pulse.wait > 0 && pulse.from.checkpoint) {
        context.globalAlpha = alpha;
        context.lineWidth = 1.5;
        context.beginPath();
        context.arc(x, y, 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - pulse.wait / 550));
        context.stroke();
        context.lineWidth = 1;
      } else if (pulse.share > 0) {
        for (let tail = 1; tail <= 5; tail++) {
          const [tx, ty] = along(points, Math.max(0, pulse.share - tail * 0.035));
          context.globalAlpha = alpha * (0.35 - tail * 0.06);
          context.beginPath();
          context.arc(tx, ty, 2.2, 0, Math.PI * 2);
          context.fill();
        }
      }
      context.globalAlpha = alpha * 0.18;
      context.beginPath();
      context.arc(x, y, 7, 0, Math.PI * 2);
      context.fill();
      context.globalAlpha = alpha;
      context.beginPath();
      context.arc(x, y, 2.6, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  };

  const tick = (now: number): void => {
    frame = requestAnimationFrame(tick);
    if (now - last < FRAME_MS - 2) return;
    step(Math.min(64, now - last));
    last = now;
    draw();
  };

  const update = (): void => {
    const running = visible && !document.hidden && !still.matches;
    if (running && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!running && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };

  const covered = canvas.closest(".network")!.parentElement!.querySelectorAll("[data-network-clear]");

  /** The marked content next to the canvas, with some room around it. */
  const measure = (box: DOMRect): NetworkZone[] =>
    Array.from(covered, (element) => {
      const area = element.getBoundingClientRect();
      return {
        left: Math.round(area.left - box.left) - CLEARANCE,
        top: Math.round(area.top - box.top) - CLEARANCE,
        right: Math.round(area.right - box.left) + CLEARANCE,
        bottom: Math.round(area.bottom - box.top) + CLEARANCE,
      };
    });

  const resize = (): void => {
    const box = canvas.getBoundingClientRect();
    const next = measure(box);
    const same = JSON.stringify(next) === JSON.stringify(zones);
    if (same && Math.round(box.width) === width && Math.abs(box.height - height) < 80) return;
    zones = next;
    width = Math.round(box.width);
    height = Math.round(box.height);
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const phone = width < 700;
    const count = hero ? (phone ? 24 : 52) : phone ? 12 : 30;
    nodes = build(width, height, count, zones, random);
    const events = hero ? (phone ? 6 : 11) : phone ? 3 : 6;
    pulses = Array.from({ length: nodes.length ? events : 0 }, spawn);
    draw();
  };

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  covered.forEach((element) => sizes.observe(element));
  void document.fonts.ready.then(resize);
  new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    update();
  }).observe(canvas);
  new MutationObserver(() => {
    colors();
    draw();
  }).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  document.addEventListener("visibilitychange", update);
  still.addEventListener("change", update);
  window.addEventListener(
    "pointermove",
    (event) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
    },
    { passive: true },
  );
  colors();
  resize();
}

document.querySelectorAll<HTMLCanvasElement>("[data-network]").forEach(network);
