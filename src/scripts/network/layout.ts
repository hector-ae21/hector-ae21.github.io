import type {
  NetworkBand,
  NetworkEdge,
  NetworkLayout,
  NetworkNode,
  NetworkNodeKind,
  NetworkPoint,
  NetworkZone,
} from "../../types/network";

/** Height of the slice of the document generated in one go. */
export const BAND_HEIGHT = 600;
/** Nodes per 100 000 square pixels in a band of average density. */
const DENSITY = 3.6;
/** Free strip at both sides that no zone covers, so that a track can always get past. */
const GUTTER = 12;
const MARGIN = 8;
const GRID = 6;
const HEADINGS: readonly NetworkPoint[] = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
];

type Segment = readonly [NetworkPoint, NetworkPoint];

/** A repeatable random sequence between 0 and 1. */
export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/** A seed out of a text, such as the address of a page. */
export function seedOf(text: string): number {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index++) {
    hash = Math.imul(hash ^ text.charCodeAt(index), 16777619);
  }
  return hash >>> 0;
}

/** Whether the straight segment between two points enters a zone. */
export function enters([ax, ay]: NetworkPoint, [bx, by]: NetworkPoint, zone: NetworkZone): boolean {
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

const segmentsOf = (points: readonly NetworkPoint[]): Segment[] =>
  points.slice(1).map((point, index) => [points[index]!, point]);

const side = ([ax, ay]: NetworkPoint, [bx, by]: NetworkPoint, [x, y]: NetworkPoint): number =>
  Math.sign((bx - ax) * (y - ay) - (by - ay) * (x - ax));

/** Whether two segments cross, or run side by side close enough to read as a double line. */
function clashes([a, b]: Segment, [c, d]: Segment): boolean {
  if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return true;
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const other = Math.hypot(d[0] - c[0], d[1] - c[1]);
  if (!length || !other) return false;
  const ux = (b[0] - a[0]) / length;
  const uy = (b[1] - a[1]) / length;
  if (Math.abs(ux * (d[1] - c[1]) - uy * (d[0] - c[0])) > other * 0.08) return false;
  const apart = Math.abs(ux * (c[1] - a[1]) - uy * (c[0] - a[0]));
  if (apart > 18) return false;
  const from = (c[0] - a[0]) * ux + (c[1] - a[1]) * uy;
  const to = (d[0] - a[0]) * ux + (d[1] - a[1]) * uy;
  return Math.min(length, Math.max(from, to)) - Math.max(0, Math.min(from, to)) > 24;
}

/** A 45 degree run and a straight one, in either order. */
function elbow(a: NetworkNode, b: NetworkNode, diagonalFirst: boolean): NetworkPoint[] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const run = Math.min(Math.abs(dx), Math.abs(dy));
  const x = Math.sign(dx) * run;
  const y = Math.sign(dy) * run;
  const corner: NetworkPoint = diagonalFirst ? [a.x + x, a.y + y] : [b.x - x, b.y - y];
  return [[a.x, a.y], corner, [b.x, b.y]];
}

/**
 * Down one of the free strips at the sides, with a jog half way, to get past a zone as wide as the
 * screen. `inward` is the direction of the jog.
 */
function detour(a: NetworkNode, b: NetworkNode, x: number, inward: number): NetworkPoint[] {
  const half = Math.round((a.y + b.y) / 2);
  const jog = Math.sign(b.y - a.y) * GRID;
  return [
    [a.x, a.y],
    [x, a.y],
    [x, half],
    [x + inward * GRID, half + jog],
    [x + inward * GRID, b.y],
    [b.x, b.y],
  ];
}

function edge(a: NetworkNode, b: NetworkNode, points: readonly NetworkPoint[]): NetworkEdge {
  const length = segmentsOf(points).reduce(
    (sum, [[ax, ay], [bx, by]]) => sum + Math.hypot(bx - ax, by - ay),
    0,
  );
  return { a, b, points, length };
}

interface Draft {
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  /** Segments already drawn near this band. */
  taken: Segment[];
}

/** Generates one band and joins it to the nodes of the one before. */
function band(
  layout: Pick<NetworkLayout, "seed" | "width" | "zones">,
  index: number,
  previous: readonly NetworkNode[],
  before: readonly NetworkEdge[],
): NetworkBand {
  const { width, zones } = layout;
  const random = seeded(layout.seed ^ Math.imul(index + 1, 0x9e3779b1));
  const between = (from: number, to: number): number => from + random() * (to - from);
  const snap = (value: number): number => Math.round(value / GRID) * GRID;
  const top = index * BAND_HEIGHT;
  const draft: Draft = {
    nodes: [],
    edges: [],
    taken: before.flatMap((item) => segmentsOf(item.points)),
  };

  const inside = ([x, y]: NetworkPoint): boolean =>
    x >= MARGIN && x <= width - MARGIN && y >= top + 4 && y <= top + BAND_HEIGHT - 4;
  const free = (points: readonly NetworkPoint[]): boolean =>
    segmentsOf(points).every(([a, b]) => zones.every((zone) => !enters(a, b, zone)));
  const tidy = (points: readonly NetworkPoint[]): boolean =>
    segmentsOf(points).every((segment) => !draft.taken.some((other) => clashes(segment, other)));
  const apart = ([x, y]: NetworkPoint, spacing: number): boolean =>
    draft.nodes.every((node) => Math.hypot(node.x - x, node.y - y) >= spacing);
  const node = ([x, y]: NetworkPoint, kind: NetworkNodeKind): NetworkNode => {
    const size =
      kind === "dot" ? 1.4 + random() ** 2 * 2.2 : kind === "ring" ? between(4, 6.5) : between(2.4, 3.6);
    const created = { x, y, kind, size };
    draft.nodes.push(created);
    return created;
  };
  const link = (created: NetworkEdge): void => {
    draft.edges.push(created);
    draft.taken.push(...segmentsOf(created.points));
  };

  const busy = index === 0 ? between(1.35, 1.65) : between(0.55, 1.45);
  const count = Math.max(6, Math.round(((width * BAND_HEIGHT) / 1e5) * DENSITY * busy));
  const clusters = Array.from({ length: 2 + Math.floor(random() * 2) }, () => ({
    x: between(0, width),
    y: top + between(0, BAND_HEIGHT),
    radius: between(80, 210),
  }));
  for (let attempt = 0; attempt < count * 10 && draft.nodes.length < count; attempt++) {
    const cluster = random() < 0.6 ? clusters[Math.floor(random() * clusters.length)]! : undefined;
    const angle = random() * Math.PI * 2;
    const reach = cluster ? cluster.radius * random() : 0;
    const point: NetworkPoint = [
      snap(cluster ? cluster.x + Math.cos(angle) * reach : between(0, width)),
      snap(cluster ? cluster.y + Math.sin(angle) * reach : top + between(0, BAND_HEIGHT)),
    ];
    if (!inside(point) || !free([point, point]) || !apart(point, cluster ? 34 : 70)) continue;
    node(point, random() < 0.17 ? "ring" : "dot");
  }

  const runs = width < 700 ? 1 : 3;
  for (let attempt = 0, made = 0; attempt < 40 && made < runs && draft.nodes.length; attempt++) {
    const start = draft.nodes[Math.floor(random() * draft.nodes.length)]!;
    let heading = Math.floor(random() * HEADINGS.length);
    let turn = random() < 0.5 ? 1 : -1;
    const points: NetworkPoint[] = [[start.x, start.y]];
    const bends = 2 + Math.floor(random() * 3);
    for (let step = 0; step <= bends; step++) {
      const [x, y] = points.at(-1)!;
      const [dx, dy] = HEADINGS[heading]!;
      const run = snap(dx && dy ? between(30, 110) : between(50, 190));
      points.push([x + dx * run, y + dy * run]);
      heading = (heading + turn + HEADINGS.length) % HEADINGS.length;
      turn = random() < 0.7 ? -turn : turn;
    }
    const end = points.at(-1)!;
    if (!points.every(inside) || !free(points) || !tidy(points) || !apart(end, 30)) continue;
    link(edge(start, node(end, random() < 0.7 ? "pad" : "ring"), points));
    made++;
  }

  for (const from of draft.nodes.filter((item) => item.kind !== "pad")) {
    const chance = random();
    let wanted = chance < 0.4 ? 1 : chance < 0.85 ? 2 : 3;
    const near = draft.nodes
      .filter((other) => other !== from && other.kind !== "pad")
      .map((other) => ({ other, distance: Math.hypot(other.x - from.x, other.y - from.y) }))
      .filter((item) => item.distance < 230)
      .sort((a, b) => a.distance - b.distance);
    for (const { other } of near) {
      if (wanted === 0) break;
      const linked = draft.edges.some(
        (item) => (item.a === other && item.b === from) || (item.a === from && item.b === other),
      );
      if (linked) {
        wanted--;
        continue;
      }
      const points = elbow(from, other, random() < 0.5);
      if (!free(points) || !tidy(points)) continue;
      link(edge(from, other, points));
      wanted--;
    }
  }

  const stubs = Math.round(draft.nodes.length * 0.2);
  for (let attempt = 0, made = 0; attempt < stubs * 5 && made < stubs; attempt++) {
    const start = draft.nodes[Math.floor(random() * draft.nodes.length)];
    if (!start || start.kind === "pad") continue;
    const [dx, dy] = HEADINGS[Math.floor(random() * HEADINGS.length)]!;
    const run = snap(between(18, 54));
    const end: NetworkPoint = [start.x + dx * run, start.y + dy * run];
    const points: NetworkPoint[] = [[start.x, start.y], end];
    if (!inside(end) || !free(points) || !tidy(points) || !apart(end, 18)) continue;
    link(edge(start, node(end, "pad"), points));
    made++;
  }

  return join(draft, previous, width, free, tidy, link);
}

/**
 * Joins the separate parts of a band, and the band to the previous one, by their closest pairs:
 * first without crossing anything, then by any way that stays out of the zones. A part that no way
 * reaches is left out.
 */
function join(
  draft: Draft,
  previous: readonly NetworkNode[],
  width: number,
  free: (points: readonly NetworkPoint[]) => boolean,
  tidy: (points: readonly NetworkPoint[]) => boolean,
  link: (created: NetworkEdge) => void,
): NetworkBand {
  const all = [...previous, ...draft.nodes];
  const parents = new Map<NetworkNode, NetworkNode>(all.map((node) => [node, node]));
  const root = (node: NetworkNode): NetworkNode => {
    let current = node;
    while (parents.get(current) !== current) current = parents.get(current)!;
    parents.set(node, current);
    return current;
  };
  const unite = (a: NetworkNode, b: NetworkNode): void => void parents.set(root(a), root(b));
  previous.forEach((node) => unite(node, previous[0]!));
  draft.edges.forEach((item) => unite(item.a, item.b));

  const pairs = draft.nodes
    .flatMap((b, index) =>
      [...previous, ...draft.nodes.slice(0, index)].map((a) => ({
        a,
        b,
        distance: Math.hypot(a.x - b.x, a.y - b.y),
      })),
    )
    .sort((first, second) => first.distance - second.distance);
  for (const strict of [true, false]) {
    for (const { a, b } of pairs) {
      if (root(a) === root(b)) continue;
      const ways = [elbow(a, b, true), elbow(a, b, false)];
      if (!strict) ways.push(detour(a, b, 3, 1), detour(a, b, width - 3, -1));
      const points = ways.find((way) => free(way) && (!strict || tidy(way)));
      if (!points) continue;
      link(edge(a, b, points));
      unite(a, b);
    }
  }

  const sizes = new Map<NetworkNode, number>();
  for (const node of draft.nodes) sizes.set(root(node), (sizes.get(root(node)) ?? 0) + 1);
  const main = previous[0]
    ? root(previous[0])
    : [...sizes].sort((a, b) => b[1] - a[1])[0]?.[0];
  return {
    nodes: draft.nodes.filter((node) => root(node) === main),
    edges: draft.edges.filter((item) => root(item.a) === main),
  };
}

/** A network with no bands yet; zones are narrowed to leave the sides of the screen free. */
export function createLayout(
  seed: number,
  width: number,
  zones: readonly NetworkZone[],
): NetworkLayout {
  const narrowed = zones.map((zone) => ({
    ...zone,
    left: Math.max(zone.left, GUTTER),
    right: Math.min(zone.right, width - GUTTER),
  }));
  return { seed, width, zones: narrowed, bands: [] };
}

/** The same network with just enough bands to cover a height. Bands already there are kept. */
export function grow(layout: NetworkLayout, height: number): NetworkLayout {
  const wanted = Math.max(1, Math.ceil(height / BAND_HEIGHT));
  if (wanted === layout.bands.length) return layout;
  const bands = layout.bands.slice(0, wanted);
  while (bands.length < wanted) {
    const last = bands.findLast((item) => item.nodes.length > 0);
    bands.push(band(layout, bands.length, last?.nodes ?? [], last?.edges ?? []));
  }
  return { ...layout, bands };
}
