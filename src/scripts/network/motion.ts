import type {
  NetworkEdge,
  NetworkLayout,
  NetworkNode,
  NetworkPointer,
  NetworkViewport,
  Pulse,
} from "../../types/network";
import { visibleBands } from "./draw";

const SPEED = 80;
const REACH = 150;
/** How far beyond the viewport an event is still followed. */
const AROUND = 150;

/**
 * What moves on the network: events travel along its edges, stop at checkpoints and, now and then,
 * fail, wait at a side node and are sent again; nodes light up near the pointer. Only what is in or
 * near the viewport is simulated.
 */
export function createMotion(random: () => number) {
  let layout: NetworkLayout | undefined;
  const links = new Map<NetworkNode, NetworkEdge[]>();
  const glow = new Map<NetworkNode, number>();
  let pulses: Pulse[] = [];

  const other = (edge: NetworkEdge, node: NetworkNode): NetworkNode =>
    edge.a === node ? edge.b : edge.a;

  const pick = (node: NetworkNode, except?: NetworkEdge): NetworkEdge => {
    const all = links.get(node)!;
    const options = all.filter((edge) => edge !== except);
    const from = options.length ? options : all;
    return from[Math.floor(random() * from.length)]!;
  };

  const send = (pulse: Pulse, edge: NetworkEdge): void => {
    pulse.edge = edge;
    pulse.to = other(edge, pulse.from);
  };

  const arrive = (pulse: Pulse): void => {
    const { edge, to } = pulse;
    pulse.share = 0;
    pulse.from = to;
    if (pulse.failed) {
      pulse.wait = 900;
      pulse.failed = false;
      send(pulse, edge);
    } else if (pulse.resend) {
      send(pulse, pulse.resend);
      pulse.resend = undefined;
    } else if (random() < 0.07 && links.get(to)!.length > 2) {
      pulse.resend = pick(to, edge);
      send(pulse, pick(to, pulse.resend));
      pulse.failed = true;
    } else {
      send(pulse, pick(to, edge));
      if (to.kind === "ring") pulse.wait = 550;
    }
  };

  const near = (node: NetworkNode, view: NetworkViewport): boolean =>
    node.y > view.scrollY - AROUND && node.y < view.scrollY + view.height + AROUND;

  return {
    get pulses(): readonly Pulse[] {
      return pulses;
    },
    glow: glow as ReadonlyMap<NetworkNode, number>,
    /** Takes a new or grown network, keeping the events on edges that are still in it. */
    load(next: NetworkLayout): void {
      layout = next;
      links.clear();
      const edges = new Set<NetworkEdge>();
      for (const band of next.bands) {
        for (const edge of band.edges) {
          edges.add(edge);
          for (const node of [edge.a, edge.b]) {
            const list = links.get(node);
            if (list) list.push(edge);
            else links.set(node, [edge]);
          }
        }
      }
      pulses = pulses.filter(
        (pulse) => edges.has(pulse.edge) && (!pulse.resend || edges.has(pulse.resend)),
      );
      glow.clear();
    },
    step(elapsed: number, view: NetworkViewport, pointer: NetworkPointer, wanted: number): void {
      if (!layout) return;
      const nodes = visibleBands(layout, view).flatMap((band) => band.nodes);
      pulses = pulses.filter((pulse) => near(pulse.from, view) || near(pulse.to, view));
      if (pulses.length < wanted) {
        const starts = nodes.filter((node) => links.has(node) && near(node, view));
        while (starts.length && pulses.length < wanted) {
          const from = starts[Math.floor(random() * starts.length)]!;
          const edge = pick(from);
          const to = other(edge, from);
          pulses.push({ from, to, edge, share: random(), wait: 0, failed: false, resend: undefined });
        }
      }
      pulses.length = Math.min(pulses.length, wanted);
      for (const pulse of pulses) {
        if (pulse.wait > 0) {
          pulse.wait -= elapsed;
          continue;
        }
        pulse.share += (SPEED * elapsed) / 1000 / (pulse.edge.length || 1);
        if (pulse.share >= 1) arrive(pulse);
      }
      for (const node of nodes) {
        const target = Math.max(0, 1 - Math.hypot(node.x - pointer.x, node.y - pointer.y) / REACH);
        const value = glow.get(node) ?? 0;
        const next = value + (target - value) * 0.15;
        if (next > 0.01) glow.set(node, next);
        else glow.delete(node);
      }
    },
  };
}
