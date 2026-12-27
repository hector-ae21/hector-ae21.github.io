export interface NetworkNode {
  x: number;
  y: number;
  links: NetworkNode[];
  /** Events stop here for an instant. */
  checkpoint: boolean;
  /** How close the pointer is, from 0 to 1. */
  glow: number;
}

/** One event on its way between two nodes. */
export interface Pulse {
  from: NetworkNode;
  to: NetworkNode;
  /** Share of the edge already covered. */
  share: number;
  /** Milliseconds it still rests where it is. */
  wait: number;
  /** On its way to the side node where it waits to be sent again. */
  failed: boolean;
  /** Node it has to be sent to again. */
  resend: NetworkNode | undefined;
}

/** An area of the canvas, in CSS pixels, that nothing of the network enters. */
export interface NetworkZone {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
