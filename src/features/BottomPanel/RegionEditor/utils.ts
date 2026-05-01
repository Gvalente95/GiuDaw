import { GlobalContextMerged } from "contexts/Global_Context";
import { AudioRegion, Region } from "models/region/type";
import { ctxSimpleOption } from "shared/ui/Containers/ContextMenu";
import { clamp, placePlayheadAtMs, togglePanelVisibility } from "utils";
import { selZoneType } from "./hooks";
import { buildAudioRegionImages, updateRegionDisplay } from "models/region/utils";
import * as Tone from "tone";

export function editorXToMs(x: number, region: Region, zoom: number, containerRef: React.RefObject<HTMLDivElement | null>) {
  const scroll = containerRef.current?.scrollLeft || 0;
  const containerWidth = containerRef.current?.getBoundingClientRect().width || window.innerWidth;
  const widthInMs = region.endMs - region.startMs;
  const normX = (x + scroll) / (containerWidth * zoom);
  return region.startMs + normX * widthInMs;
}

export function editorMsTox(ms: number, region: Region, zoom: number, containerRef: React.RefObject<HTMLDivElement | null>) {
  const containerWidth = containerRef.current?.getBoundingClientRect().width || window.innerWidth;
  const w = region.endMs - region.startMs;
  const normMs = ((ms - region.startMs) / w) * zoom;
  return normMs * containerWidth;
}

export function editorMsToWidth(ms: number, region: Region, zoom: number, containerRef: React.RefObject<HTMLDivElement | null>) {
  const containerWidth = containerRef.current?.getBoundingClientRect().width || window.innerWidth;
  const w = region.endMs - region.startMs;
  return (ms / w) * containerWidth * zoom;
}

export function placePlayheadAtEditorX(x: number, region: Region, zoom: number, containerRef: React.RefObject<HTMLDivElement | null>, ctx: GlobalContextMerged) {
  const ms = editorXToMs(x, region, zoom, containerRef);
  placePlayheadAtMs(ctx, ms);
}

export function getRegionEditorCtxOptions(ctx: GlobalContextMerged, region: Region) {
  const options = [];

  options.push(ctxSimpleOption("Close", () => togglePanelVisibility(ctx.BottomPanelRef, false)));
  return options;
}

export function getRegionEditorSelZoneCtxOptions(selZoneMs: selZoneType, region: Region, ctx: GlobalContextMerged) {
  const { setLoopData } = ctx;
  const options = [];

  if (region.type === "audio" && region.audioBuffer) options.push(ctxSimpleOption("Trim", () => applyPredicateToRegionSection(selZoneMs, region, ctx, (n) => n * 1.1)));
  options.push(ctxSimpleOption("Place loop at section", () => setLoopData(selZoneMs)));
  return [...options, ...getRegionEditorCtxOptions(ctx, region)];
}

export function applyPredicateToRegionSection(selZoneMs: selZoneType, region: AudioRegion, ctx: GlobalContextMerged, predicate: (n: number) => number) {
  if (!region.audioBuffer) return;
  const relativeZoneMs = { startS: (selZoneMs.start - region.startMs) / 1000, endS: (selZoneMs.end - region.startMs) / 1000 };
  const newBuffer = applyPredicateToBufferSection(relativeZoneMs.startS, relativeZoneMs.endS, region.audioBuffer, predicate);
  region.audioBuffer = newBuffer;
  updateRegionDisplay(region, ctx);
  ctx.setRegions((prev) => prev.map((r) => (r.id === region.id ? region : r)));
}

export function applyGainToBufferSection(start: number, end: number, buffer: AudioBuffer, gain: number = 1.1) {
  return applyPredicateToBufferSection(start, end, buffer, (n) => n * gain);
}

export function normalizeBufferSection(start: number, end: number, buffer: AudioBuffer) {
  return applyPredicateToBufferSection(start, end, buffer, (n) => clamp(n, -1, 1));
}

export function applyPredicateToBufferSection(start: number, end: number, buffer: AudioBuffer, predicate: (sample: number) => number) {
  if (start < 0 || end > buffer.duration) return buffer;

  const ctx = Tone.getContext().rawContext;
  const newBuffer = ctx.createBuffer(buffer.numberOfChannels, buffer.length, buffer.sampleRate);

  const startSample = Math.floor(start * buffer.sampleRate);
  const endSample = Math.min(Math.floor(end * buffer.sampleRate), buffer.length);

  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const input = buffer.getChannelData(channel);
    const output = newBuffer.getChannelData(channel);
    for (let i = 0; i < buffer.length; i++) {
      if (i >= startSample && i < endSample) output[i] = predicate(input[i]);
      else output[i] = input[i];
    }
  }
  return newBuffer;
}
