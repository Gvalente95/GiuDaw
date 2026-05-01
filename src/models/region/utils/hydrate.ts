import type { Region } from "models/region/type";
import { createMidiRegion, createAudioRegion, ensureNextRegionIdAtLeast } from "models/region/factory";
import * as Tone from "tone";

function isAudioBufferLike(value: any): value is AudioBuffer {
  return !!value && typeof value.getChannelData === "function" && typeof value.sampleRate === "number" && typeof value.length === "number";
}

function createFallbackAudioBuffer(): AudioBuffer {
  const ctx = Tone.getContext().rawContext;
  return ctx.createBuffer(1, 1, 44100);
}

function applyCommonRegionFields<T extends Region>(target: T, src: any): T {
  if (typeof src.id === "number") {
    target.id = src.id;
    ensureNextRegionIdAtLeast(src.id + 1);
  }
  // copyId/originalId are transient drag-copy markers and should not be restored from persisted data.
  target.copyId = undefined;
  target.originalId = undefined;
  if (typeof src.isRecording === "boolean") target.isRecording = src.isRecording;
  if (typeof src.color === "string") target.color = src.color;
  if (typeof src.displayImg === "string" || src.displayImg === null) target.displayImg = src.displayImg;
  if (typeof src.endMs === "number") target.endMs = src.endMs;
  return target;
}

export function hydrateRegion(r: any, previousRegionsById: Map<number, Region>): Region | null {
  if (!r || (r.type !== "midi" && r.type !== "audio")) return null;
  if (r.type === "midi") {
    const region = createMidiRegion(r.trackIndex, r.startMs, r.endMs, r.label, r.displayImg ?? null, r.truncStart, r.truncEnd);
    return applyCommonRegionFields(region, r);
  }
  const previousRegion = typeof r.id === "number" ? previousRegionsById.get(r.id) : undefined;
  const previousBuffer = previousRegion?.type === "audio" ? previousRegion.audioBuffer : undefined;
  const sourceAudioBuffer = isAudioBufferLike(r.audioBuffer) ? r.audioBuffer : isAudioBufferLike(previousBuffer) ? previousBuffer : createFallbackAudioBuffer();
  const region = createAudioRegion(r.trackIndex, r.startMs, r.label, sourceAudioBuffer, r.truncStart, r.truncEnd, r.deformWithBpm);
  return applyCommonRegionFields(region, r);
}
