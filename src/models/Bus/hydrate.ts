import { Bus } from "./type";

export function hydrateBus(raw: any): Bus {
  const bus = new Bus({
    id: raw?.id ?? crypto.randomUUID(),
    name: typeof raw?.name === "string" ? raw.name : "bus",
    channels: raw?.channels === 1 ? 1 : 2,
    gain: typeof raw?.gain === "number" ? raw.gain : 0,
    mute: typeof raw?.mute === "boolean" ? raw.mute : false,
    kind: typeof raw?.kind === "string" ? raw.kind : "track",
  });

  if (Array.isArray(raw?.inputs)) {
    for (const endpoint of raw.inputs) {
      if (!endpoint || typeof endpoint !== "object") continue;
      if (endpoint.kind === "track" && typeof endpoint.trackId === "number") {
        bus.addInput({ kind: "track", trackId: endpoint.trackId, tap: endpoint.tap === "pre" ? "pre" : "post" });
      }
      if (endpoint.kind === "hardware-in" && endpoint.pair && typeof endpoint.pair.l === "number" && typeof endpoint.pair.r === "number") {
        bus.addInput({ kind: "hardware-in", pair: { l: endpoint.pair.l, r: endpoint.pair.r } });
      }
      if (endpoint.kind === "hardware-out" && endpoint.pair && typeof endpoint.pair.l === "number" && typeof endpoint.pair.r === "number") {
        bus.addInput({ kind: "hardware-out", pair: { l: endpoint.pair.l, r: endpoint.pair.r } });
      }
    }
  }

  if (Array.isArray(raw?.outputs)) {
    for (const endpoint of raw.outputs) {
      if (!endpoint || typeof endpoint !== "object") continue;
      if (endpoint.kind === "track" && typeof endpoint.trackId === "number") {
        bus.addOutput({ kind: "track", trackId: endpoint.trackId, tap: endpoint.tap === "pre" ? "pre" : "post" });
      }
      if (endpoint.kind === "hardware-in" && endpoint.pair && typeof endpoint.pair.l === "number" && typeof endpoint.pair.r === "number") {
        bus.addOutput({ kind: "hardware-in", pair: { l: endpoint.pair.l, r: endpoint.pair.r } });
      }
      if (endpoint.kind === "hardware-out" && endpoint.pair && typeof endpoint.pair.l === "number" && typeof endpoint.pair.r === "number") {
        bus.addOutput({ kind: "hardware-out", pair: { l: endpoint.pair.l, r: endpoint.pair.r } });
      }
    }
  }

  return bus;
}
