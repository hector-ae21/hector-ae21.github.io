export type NetworkPoint = readonly [x: number, y: number];

/** A plain point, a checkpoint where events stop for an instant, or the square end of a track. */
export type NetworkNodeKind = "dot" | "ring" | "pad";

/** A node in document coordinates, in CSS pixels. */
export interface NetworkNode {
  x: number;
  y: number;
  kind: NetworkNodeKind;
  /** Radius of a dot or ring, half the side of a pad. */
  size: number;
}

export interface NetworkEdge {
  a: NetworkNode;
  b: NetworkNode;
  /** The line it follows, from `a` to `b`. */
  points: readonly NetworkPoint[];
  length: number;
}

/**
 * One horizontal slice of the document. Its edges may start at a node of an earlier band, never of a
 * later one, so that adding or removing bands leaves the ones above as they are.
 */
export interface NetworkBand {
  nodes: readonly NetworkNode[];
  edges: readonly NetworkEdge[];
}

/** An area of the document, in CSS pixels, that nothing of the network enters. */
export interface NetworkZone {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface NetworkLayout {
  seed: number;
  width: number;
  zones: readonly NetworkZone[];
  bands: readonly NetworkBand[];
}

/** How strongly the network shows at each point of the document. */
export interface NetworkShade {
  width: number;
  /** Lower edge of the header of the page; 0 when it has none. */
  topHeight: number;
  /** Strength in the header, from 0 to 1. */
  top: number;
  /** Strength further down, from 0 to 1. */
  deep: number;
  /** Width of the central column of text. */
  column: number;
}

export interface NetworkPaint {
  line: string;
  accent: string;
  lineAlpha: number;
  nodeAlpha: number;
}

export interface NetworkViewport {
  width: number;
  height: number;
  scrollY: number;
}

/** Position of the pointer in document coordinates. */
export interface NetworkPointer {
  x: number;
  y: number;
}

/** One event on its way between two nodes. */
export interface Pulse {
  from: NetworkNode;
  to: NetworkNode;
  edge: NetworkEdge;
  /** Share of the edge already covered. */
  share: number;
  /** Milliseconds it still rests where it is. */
  wait: number;
  /** On its way to the side node where it waits to be sent again. */
  failed: boolean;
  /** Edge it has to be sent through again. */
  resend: NetworkEdge | undefined;
}
