import type { GlobalContextMerged } from "contexts/_index";
import type { RegionBase, RegionType, Region, MidiRegion, AudioRegion, RegionFadeType, RegionMipMappings } from "models/region/type";

import { regionTypeColors } from "models/region/type";
import { insertInStateArray } from "utils";
import { placeRegion } from "models/region/utils";

let nextRegionId = 0;

export const getNextRegionId = () => nextRegionId++;

export function ensureNextRegionIdAtLeast(minNextId: number) {
  if (nextRegionId < minNextId) nextRegionId = minNextId;
}

function makeRegionBase(params: {
  trackIndex: number;
  startMs?: number;
  endMs?: number;
  label?: string;
  displayImg?: string | null;
  images?: RegionMipMappings | null;
  truncStart?: number;
  truncEnd?: number;
  type: RegionType;
  deformWithBpm?: boolean;
  depitchSemitones?: number;
  leftFade?: RegionFadeType;
  gain?: number;
}): RegionBase {
  return {
    id: getNextRegionId(),
    copyId: undefined,
    originalId: undefined,
    isRecording: false,
    color: regionTypeColors[params.type],
    trackIndex: params.trackIndex,
    startMs: params.startMs ?? 0,
    endMs: params.endMs ?? 50,
    label: params.label ?? "region",
    displayImg: params.displayImg ?? null,
    images: params.images ?? null,
    truncStart: params.truncStart ?? 0,
    truncEnd: params.truncEnd ?? 0,
    type: params.type,
    gain: params.gain ?? 0,
    depitchSemitones: params.depitchSemitones ?? 0,
    deformWithBpm: params.deformWithBpm ?? false,
    leftFade: params.leftFade ?? { amountMs: 0, curveFactor: 0.5 },
    rightFade: params.leftFade ?? { amountMs: 0, curveFactor: 0.5 },
  };
}

export function createAudioRegion(trackIndex: number, startMs = 0, label = "region", audioBuffer: AudioBuffer | null, truncStart = 0, truncEnd = 0, deformWithBpm = false): AudioRegion {
  const duration = (audioBuffer?.duration ?? 0) * 1000;
  const endMs = startMs + duration;
  if (!audioBuffer) console.warn("AudioRegion " + label + " has no buffer");

  return {
    ...makeRegionBase({
      trackIndex,
      startMs,
      endMs,
      label,
      displayImg: null,
      truncStart,
      truncEnd,
      type: "audio",
      deformWithBpm,
    }),
    type: "audio",
    audioBuffer,
  };
}

export function createMidiRegion(trackIndex: number, startMs = 0, endMs = 50, label = "region", displayImg: string | null = null, truncStart = 0, truncEnd = 0): MidiRegion {
  return {
    ...makeRegionBase({
      trackIndex,
      startMs,
      endMs,
      label,
      displayImg,
      truncStart,
      truncEnd,
      type: "midi",
    }),
    type: "midi",
  };
}

export function addMidiRegion(trackIndex: number, position: number, ctx: GlobalContextMerged) {
  const reg = createMidiRegion(trackIndex, position, position + 3000);
  //   insertInStateArray(ctx.setRegions, reg);
  ctx.setRegions(placeRegion(reg, ctx.regions));
  return reg;
}

export function addAudioRegion(trackIndex: number, position: number, label = "audio_region", audioBuffer: AudioBuffer, ctx: GlobalContextMerged) {
  const reg = createAudioRegion(trackIndex, position, label, audioBuffer);
  insertInStateArray(ctx.setRegions, reg);
  return reg;
}

export function patchRegion<T extends Region>(region: T, patch: Partial<Omit<T, "id" | "type">>): T {
  return { ...region, ...patch };
}
