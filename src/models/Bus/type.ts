import type { GlobalContextMerged } from "contexts/_index";
import type { Track, TrackType } from "models/track/type";
import { tryDisconnectFromTrack } from "models/track/player/connect";
import { UUID } from "node:crypto";

export type BusId = UUID;
export type TrackId = number;

export type ChannelPair = { l: number; r: number };

export type busKind = "track" | "hardware-in" | "hardware-out";
export type BusEndpoint = { kind: "track"; trackId: TrackId; tap?: "pre" | "post" } | { kind: "hardware-in"; pair: ChannelPair } | { kind: "hardware-out"; pair: ChannelPair };

export const allowedTrackTypeToBusInputKind: Record<TrackType, busKind[]> = {
  audio: ["hardware-in", "track"],
  midi: ["hardware-in", "track"],
  master: ["track"],
  aux: ["track", "hardware-in"],
  stack: ["track"],
};

export const allowedTrackTypeToBusOutputKind: Record<TrackType, busKind[]> = {
  audio: ["hardware-out", "track"],
  midi: ["hardware-out", "track"],
  master: ["hardware-out"],
  aux: ["hardware-out", "track"],
  stack: ["hardware-out", "track"],
};

export function canLinkToBus(t: Track, isInput: boolean, bus: Bus) {
  const allowedKinds = isInput ? allowedTrackTypeToBusInputKind[t.type] : allowedTrackTypeToBusOutputKind[t.type];
  return allowedKinds && allowedKinds.includes(bus.kind);
}

export type BusConfig = {
  id: BusId;
  name: string;
  channels: 1 | 2;
  gain: number;
  mute: boolean;
  kind: busKind;
};

export class Bus {
  public readonly id: BusId;
  public name: string;
  public channels: 1 | 2;
  public gain: number;
  public mute: boolean;
  public kind: busKind;

  private _inputs: BusEndpoint[] = [];
  private _outputs: BusEndpoint[] = [];

  constructor(config: Partial<BusConfig> & Pick<BusConfig, "id" | "name" | "kind">) {
    this.id = config.id;
    this.name = config.name;
    this.channels = config.channels ?? 2;
    this.gain = config.gain ?? 1;
    this.mute = config.mute ?? false;
    this.kind = config.kind ?? "master";
  }

  get inputs(): readonly BusEndpoint[] {
    return this._inputs;
  }

  get outputs(): readonly BusEndpoint[] {
    return this._outputs;
  }

  addInput(endpoint: BusEndpoint) {
    if (!this.contains(this._inputs, endpoint)) this._inputs.push(endpoint);
  }

  addOutput(endpoint: BusEndpoint) {
    if (!this.contains(this._outputs, endpoint)) this._outputs.push(endpoint);
  }

  removeInput(endpoint: BusEndpoint) {
    this._inputs = this._inputs.filter((e) => !this.isSameEndpoint(e, endpoint));
  }

  removeOutput(endpoint: BusEndpoint) {
    this._outputs = this._outputs.filter((e) => !this.isSameEndpoint(e, endpoint));
  }

  removeTrackInput(track: Track, ctx: GlobalContextMerged) {
    for (const input of this._inputs) {
      if (input.kind === "track") {
        const id = input.trackId;
        tryDisconnectFromTrack(id, track.id, ctx);
      }
    }
    this._inputs = this._inputs.filter((e) => !(e.kind === "track" && e.trackId === track.id));
  }
  removeTrackOutput(track: Track, ctx: GlobalContextMerged) {
    for (const out of this._outputs) {
      if (out.kind === "track") {
        const id = out.trackId;
        tryDisconnectFromTrack(track.id, id, ctx);
      }
    }
    this._outputs = this._outputs.filter((e) => !(e.kind === "track" && e.trackId === track.id));
  }

  clear() {
    this._inputs = [];
    this._outputs = [];
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      channels: this.channels,
      gain: this.gain,
      mute: this.mute,
      inputs: this._inputs,
      outputs: this._outputs,
    };
  }

  private contains(arr: BusEndpoint[], endpoint: BusEndpoint) {
    return arr.some((e) => this.isSameEndpoint(e, endpoint));
  }

  private isSameEndpoint(a: BusEndpoint, b: BusEndpoint) {
    if (a.kind !== b.kind) return false;
    if (a.kind === "track" && b.kind === "track") return a.trackId === b.trackId && (a.tap ?? "post") === (b.tap ?? "post");
    if ((a.kind === "hardware-in" && b.kind === "hardware-in") || (a.kind === "hardware-out" && b.kind === "hardware-out")) {
      return a.pair.l === b.pair.l && a.pair.r === b.pair.r;
    }
    return false;
  }
}
