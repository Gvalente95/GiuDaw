import type { GlobalContextMerged } from "contexts/Global_Context";
import type { MidiRegion, AudioRegion, Region, MipKey } from "models/region/type";
import type { MidiEvent } from "models/MidiEvent/type";

import { regionTypeColors } from "models/region/type";
import { clamp } from "utils";
import { getRegionEndMs, getRegionStartMs } from "models/region/utils/get";
import { toLinearGain } from "models/region/player/update";

const RECORDING_DISPLAY_FPS = 24;
const RECORDING_MIN_WIDTH_DELTA_PX = 2;
const RECORDING_MIN_FRAME_MS = 1000 / RECORDING_DISPLAY_FPS;

type RecordingDisplaySnapshot = {
  at: number;
  width: number;
  height: number;
  signature: number;
};

type RegionDisplayCacheEntry = {
  signature: string;
  dataUrl: string | null | undefined;
};

const recordingDisplaySnapshots = new Map<number, RecordingDisplaySnapshot>();
const midiDisplayCache = new Map<number, RegionDisplayCacheEntry>();

function maybeTrimCache(cache: Map<number, RegionDisplayCacheEntry>, maxEntries = 1000) {
  if (cache.size <= maxEntries) return;
  cache.clear();
}

function getMidiEventsSignature(midiEvents: MidiEvent[]) {
  let checksum = 0;
  for (const me of midiEvents) {
    const noteNum = noteToMidi(me.note) ?? -1;
    checksum = (checksum * 31 + me.id * 3 + me.startMs * 5 + me.endMs * 7 + noteNum * 11 * me.velocity * 13) | 0;
  }
  return `${midiEvents.length}:${checksum}`;
}

function getMidiDisplaySignature(region: MidiRegion, midiEvents: MidiEvent[], pixelsPerMs: number, numOctaves: number, width: number, height: number) {
  return [width, height, pixelsPerMs, numOctaves, region.truncStart, region.truncEnd, region.color, getMidiEventsSignature(midiEvents)].join("|");
}

function noteToMidi(note: string) {
  const match = note.match(/^([A-Ga-g])([#b]?)(\d+)$/);
  if (!match) return null;
  let [, n, accidental, octaveStr] = match;
  n = n.toUpperCase();
  const octave = parseInt(octaveStr, 10);
  if (isNaN(octave)) return null;
  const noteBase = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[n];
  if (noteBase === undefined) return null;
  let midi = noteBase + (octave + 1) * 12;
  if (accidental === "#") midi += 1;
  if (accidental === "b") midi -= 1;
  return midi;
}

function generateMidiImage(midiEvents: MidiEvent[], region: MidiRegion, pixelsPerMs: number, numOctaves: number, width: number, height: number) {
  const bgColor = region.color;

  numOctaves += 3;
  const numRows = numOctaves * 12;
  const rowHeight = height / numRows;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.style.borderRadius = "50%";
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  const allNotesNum = midiEvents.map((r) => noteToMidi(r.note)).filter((n) => n !== null) as number[];
  if (allNotesNum.length === 0) return canvas.toDataURL();

  const strokeColor = "#ffffff";
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.fillStyle = "white";

  const minNote = 0;
  const maxNote = minNote + (numRows + 1) - 1;

  for (const me of midiEvents) {
    const distanceToStart = me.startMs - region.truncStart;
    const noteWidth = (me.endMs - me.startMs) * pixelsPerMs;
    const left = distanceToStart * pixelsPerMs;
    const noteNum = noteToMidi(me.note);
    if (typeof noteNum !== "number") continue;
    if (noteNum < minNote || noteNum > maxNote) continue;
    const row = maxNote - noteNum;
    const top = row * rowHeight;
    // const color = calculateVelocityColor(me.velocity);
    // ctx.fillStyle = color;
    ctx.fillRect(left, top, noteWidth, rowHeight);
  }
  return canvas.toDataURL();
}

function generateWaveformImage(buffer: AudioBuffer, gain: number, playbackRate: number = 1, truncStart = 0, truncEnd = 0, width: number, height: number) {
  if (!buffer) return null;
  if (width <= 0 || height <= 0) return null;

  const bgColor = regionTypeColors["audio"];
  const strokeColor = "#70bea9";

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2;
  ctx.beginPath();

  const clamping = height * 0.04;
  const linearGain = gain;
  const channelData = buffer.getChannelData(0);
  const totalSamples = channelData.length;
  const sampleRate = buffer.sampleRate;
  const safeRate = playbackRate > 0 ? playbackRate : 1;
  const rawStart = Math.floor(((truncStart / 1000) * sampleRate) / safeRate);
  // Correct rawEnd so the last pixel reaches the last sample after truncEnd
  const rawEnd = totalSamples - Math.floor(((truncEnd / 1000) * sampleRate) / safeRate);
  const startSample = Math.max(0, Math.min(rawStart, totalSamples));
  const endSample = Math.max(0, Math.min(rawEnd, totalSamples));
  const visibleSamples = endSample - startSample;
  if (visibleSamples <= 0) return canvas.toDataURL();
  const step = visibleSamples / width;
  for (let i = 0; i < width; i++) {
    const start = Math.floor(startSample + i * step);
    const end = Math.floor(startSample + (i + 1) * step);
    if (start >= end || start >= totalSamples) continue;
    let min = Infinity,
      max = -Infinity;
    for (let j = start; j < end; j++) {
      const val = channelData[j];
      if (val < min) min = val;
      if (val > max) max = val;
    }
    if (!Number.isFinite(min) || !Number.isFinite(max)) continue;
    const minPoint = height / 2 - min * linearGain * (height / 2);
    const maxPoint = height / 2 - max * linearGain * (height / 2);
    let y1 = clamp(minPoint, clamping, height - clamping);
    let y2 = clamp(maxPoint, clamping, height - clamping);

    if (Math.abs(y1 - height / 2) < 1) y1 = height / 2 - 1;
    if (Math.abs(y2 - height / 2) < 1) y2 = height / 2 + 1;

    ctx.moveTo(i, y1);
    ctx.lineTo(i, y2);
  }
  ctx.stroke();
  return canvas.toDataURL();
}

function getDisplayMetrics(region: AudioRegion | MidiRegion, ctx: GlobalContextMerged) {
  const totalMs = region.endMs - region.truncEnd - (region.startMs + region.truncStart);
  return {
    width: Math.max(1, Math.floor(totalMs * ctx.pixelsPerMs)),
    height: Math.max(1, ctx.rowHeights[region.trackIndex] ?? 1),
  };
}

function getMidiEventCount(region: MidiRegion, ctx: GlobalContextMerged) {
  let count = 0;
  for (const ev of ctx.midiEvents) {
    if (ev.RegionDataId === region.id) count++;
  }
  return count;
}

function shouldSkipRecordingDisplay(region: AudioRegion | MidiRegion, ctx: GlobalContextMerged) {
  const now = performance.now();
  const prev = recordingDisplaySnapshots.get(region.id);
  const { width, height } = getDisplayMetrics(region, ctx);
  const signature = region.type === "midi" ? getMidiEventCount(region, ctx) : 0;

  if (!prev) {
    recordingDisplaySnapshots.set(region.id, { at: now, width, height, signature });
    return false;
  }

  const hasFrameBudget = now - prev.at >= RECORDING_MIN_FRAME_MS;
  const hasVisibleWidthDelta = Math.abs(width - prev.width) >= RECORDING_MIN_WIDTH_DELTA_PX;
  const hasHeightDelta = height !== prev.height;
  const hasSignatureDelta = signature !== prev.signature;

  if (!hasFrameBudget && !hasVisibleWidthDelta && !hasHeightDelta && !hasSignatureDelta) {
    return true;
  }

  recordingDisplaySnapshots.set(region.id, { at: now, width, height, signature });
  return false;
}

export function updateMidiRegionDisplay(region: MidiRegion, ctx: GlobalContextMerged, newMidiEvent: MidiEvent[] = []) {
  const { midiEvents, pixelsPerMs, rowHeights, octavesAmount } = ctx;
  var myMidiEvents = midiEvents.filter((r) => r.RegionDataId === region.id);
  const totalMs = region.endMs - region.truncEnd - (region.startMs + region.truncStart);
  var w = Math.max(1, Math.floor(totalMs * pixelsPerMs));
  var h = Math.max(1, rowHeights[region.trackIndex] ?? 1);
  const allEvents = [...newMidiEvent, ...myMidiEvents];
  const signature = getMidiDisplaySignature(region, allEvents, pixelsPerMs, octavesAmount, w, h);
  const cached = midiDisplayCache.get(region.id);
  if (cached && cached.signature === signature) {
    // console.warn("Cached midi region image was choosen as no differences were found");
    region.displayImg = cached.dataUrl;
    return;
  }
  region.displayImg = generateMidiImage(allEvents, region, pixelsPerMs, octavesAmount, w, h);
  midiDisplayCache.set(region.id, { signature, dataUrl: region.displayImg });
  maybeTrimCache(midiDisplayCache);
}

export function updateAudioRegionDisplay(region: AudioRegion, ctx: GlobalContextMerged) {
  const { type } = getRegionImage(region, ctx);
  buildAudioRegionImages(region, ctx, type);
}

export function updateRegionDisplay(region: AudioRegion | MidiRegion, ctx: GlobalContextMerged) {
  if (region.isRecording && shouldSkipRecordingDisplay(region, ctx)) return;
  if (region.type === "audio") updateAudioRegionDisplay(region, ctx);
  else if (region.type === "midi") updateMidiRegionDisplay(region, ctx);
}

export function buildAudioRegionImages(r: AudioRegion, ctx: GlobalContextMerged, type: "all" | "low" | "medium" | "high" | "ultra" = "all", gain: number = r.gain) {
  var buffer = r.audioBuffer;
  if (!buffer) {
    console.warn("Can't display Image: NO Content");
    return;
  }

  const totalMs = getRegionEndMs(r) - getRegionStartMs(r);
  const w = clamp(Math.floor(totalMs * ctx.maxPxPerMs * 0.1), 1, 5000);
  const h = Math.max(1, ctx.maxRowHeight);
  const contentDurationSec = Math.max(0, buffer.duration - r.truncStart / 1000 - r.truncEnd / 1000);
  const timelineDurationSec = Math.max(0, (r.endMs - r.startMs - r.truncStart - r.truncEnd) / 1000);
  const playbackRate = contentDurationSec > 0 && timelineDurationSec > 0 ? contentDurationSec / timelineDurationSec : 1;

  const linearGain = toLinearGain(gain);
  r.images = {
    low: type === "all" || type === "low" ? generateWaveformImage(buffer, linearGain, playbackRate, r.truncStart, r.truncEnd, w, h) : r.images ? r.images.low : null,
    medium: type === "all" || type === "medium" ? generateWaveformImage(buffer, linearGain, playbackRate, r.truncStart, r.truncEnd, w * 2, h) : r.images ? r.images.medium : null,
    high: type === "all" || type === "high" ? generateWaveformImage(buffer, linearGain, playbackRate, r.truncStart, r.truncEnd, w * 5, h) : r.images ? r.images.high : null,
    ultra: type === "all" || type === "ultra" ? generateWaveformImage(buffer, linearGain, playbackRate, r.truncStart, r.truncEnd, w * 10, h) : r.images ? r.images.ultra : null,
  };
}

export function getRegionImage(region: Region, ctx: GlobalContextMerged): { img: any; type: MipKey } {
  if (region.type === "midi") return { img: region.displayImg, type: "low" };
  const images = region.images;
  if (!images) return { img: null, type: "low" };
  const norm = (ctx.pixelsPerMs - ctx.minPxPerMs) / (ctx.maxPxPerMs - ctx.minPxPerMs);
  let imageType: MipKey = norm > 0.4 ? "ultra" : norm > 0.1 ? "high" : norm > 0.01 ? "medium" : "low";
  return { img: images[imageType as MipKey], type: imageType };
}
