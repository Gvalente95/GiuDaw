import { Track } from "../track/type";
import type { Automation } from "./type";

export function createAutomations(track: Track): Track {
  const defaults = [
    { param: "volume", min: -48, max: 6, start: track.volume, color: "rgb(83, 155, 197)", isBool: false },
    { param: "gain", min: 0, max: 32, start: track.gain, color: "rgb(190, 131, 88)", isBool: false },
    { param: "isMute", min: 0, max: 1, start: Number(track.isMute), color: "rgb(186, 182, 98)", isBool: true },
    { param: "isSolo", min: 0, max: 1, start: Number(track.isSolo), color: "rgb(97, 171, 86)", isBool: true },
    { param: "isMon", min: 0, max: 1, start: Number(track.isMon), color: "rgb(154, 86, 181)", isBool: true },
    { param: "pan", min: -1, max: 1, start: track.pan, color: "rgb(89, 200, 139)", isBool: false },
  ];
  const next = [...track.automations];
  for (const d of defaults) {
    if (!next.find((a) => a.param === d.param)) {
      next.push(createAutomation(d.param, d.start, d.min, d.max, d.isBool, false, d.color));
    }
  }
  return { ...track, automations: next };
}

export function createAutomation(label: string, startValue: number = 0, min: number = -1, max: number = 1, isBool: boolean = false, active: boolean = false, color: string = ""): Automation {
  const range = max - min;
  const startValueNormalized = range === 0 ? 0 : (startValue - min) / range;
  const clamped = Math.max(0, Math.min(1, startValueNormalized));

  return {
    param: label,
    anchors: [
      { id: 1, xNorm: 0, value: clamped },
      { id: 2, xNorm: 1, value: clamped },
    ],
    min: min,
    max: max,
    isBool: isBool,
    active: active,
    color: color,
  };
}
